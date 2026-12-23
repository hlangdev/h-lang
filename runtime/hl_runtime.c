#include "hl_runtime.h"

#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if !defined(__GNUC__) && !defined(__clang__) && defined(_WIN32)
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#endif

static int32_t g_hl_argc = 0;
static char **g_hl_argv = NULL;

/* Fallback TLAB symbols referenced by LLVM-emitted inline fast paths (g_hl_gc_mt=1 forces runtime path). */
int32_t g_hl_gc_mt = 1;
size_t g_hl_gc_st_counts_buf[16];
void *g_hl_gc_st_slots_buf[4096];
size_t g_hl_gc_st_bump_cur_buf[16];
size_t g_hl_gc_st_bump_end_buf[16];

static int32_t g_mem_prof_enabled = 0;
static int32_t g_mem_prof_trace = 0;
static int32_t g_mem_atexit_reg = 0;
static int32_t g_mem_env_checked = 0;

static uint64_t g_c_gc_alloc_bytes = 0;
static uint64_t g_c_gc_alloc_count = 0;
static uint64_t g_c_gc_live_bytes = 0;
static uint64_t g_c_gc_total_colls = 0;
static uint64_t g_c_gc_prof_colls = 0;
static uint64_t g_c_gc_pause_ns_total = 0;
static uint64_t g_c_gc_pause_ns_max = 0;
static uint64_t g_c_gc_pause_ns_last = 0;

static uint64_t g_mem_arena_rec_bytes = 0;
static uint64_t g_mem_arena_rec_count = 0;
static uint64_t g_mem_arena_unmatched_rec = 0;
static uint64_t g_mem_arena_unrec_bytes = 0;
static uint64_t g_mem_arena_unrec_count = 0;
static uint64_t g_mem_arena_blocks = 0;

static uint64_t g_mem_heap_bytes = 0;
static uint64_t g_mem_heap_count = 0;
static uint64_t g_mem_heap_frees = 0;

static inline int32_t hl_c_atomic_load32(int32_t *p) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_load_n(p, __ATOMIC_ACQUIRE);
#elif defined(_WIN32)
    return (int32_t)InterlockedCompareExchange((volatile LONG *)p, 0, 0);
#else
    return *p;
#endif
}

static inline void hl_c_atomic_store32(int32_t *p, int32_t v) {
#if defined(__GNUC__) || defined(__clang__)
    __atomic_store_n(p, v, __ATOMIC_RELEASE);
#elif defined(_WIN32)
    (void)InterlockedExchange((volatile LONG *)p, (LONG)v);
#else
    *p = v;
#endif
}

static inline int hl_c_atomic_cas32(int32_t *p, int32_t exp_v, int32_t des_v) {
#if defined(__GNUC__) || defined(__clang__)
    int32_t e = exp_v;
    return __atomic_compare_exchange_n(p, &e, des_v, 0, __ATOMIC_SEQ_CST, __ATOMIC_SEQ_CST) ? 1 : 0;
#elif defined(_WIN32)
    return InterlockedCompareExchange((volatile LONG *)p, (LONG)des_v, (LONG)exp_v) == (LONG)exp_v ? 1 : 0;
#else
    if (*p == exp_v) {
        *p = des_v;
        return 1;
    }
    return 0;
#endif
}

static inline uint64_t hl_c_atomic_load64(uint64_t *p) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_load_n(p, __ATOMIC_RELAXED);
#elif defined(_WIN32)
    return (uint64_t)InterlockedCompareExchange64((volatile LONG64 *)p, 0, 0);
#else
    return *p;
#endif
}

static inline void hl_c_atomic_store64(uint64_t *p, uint64_t v) {
#if defined(__GNUC__) || defined(__clang__)
    __atomic_store_n(p, v, __ATOMIC_RELEASE);
#elif defined(_WIN32)
    (void)InterlockedExchange64((volatile LONG64 *)p, (LONG64)v);
#else
    *p = v;
#endif
}

static inline uint64_t hl_c_atomic_add64(uint64_t *p, uint64_t delta) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_fetch_add(p, delta, __ATOMIC_RELAXED);
#elif defined(_WIN32)
    return (uint64_t)InterlockedExchangeAdd64((volatile LONG64 *)p, (LONG64)delta);
#else
    uint64_t old = *p;
    *p = old + delta;
    return old;
#endif
}

static inline int hl_c_atomic_cas64(uint64_t *p, uint64_t exp_v, uint64_t des_v) {
#if defined(__GNUC__) || defined(__clang__)
    uint64_t e = exp_v;
    return __atomic_compare_exchange_n(p, &e, des_v, 0, __ATOMIC_SEQ_CST, __ATOMIC_SEQ_CST) ? 1 : 0;
#elif defined(_WIN32)
    return (uint64_t)InterlockedCompareExchange64((volatile LONG64 *)p, (LONG64)des_v, (LONG64)exp_v) == exp_v ? 1 : 0;
#else
    if (*p == exp_v) {
        *p = des_v;
        return 1;
    }
    return 0;
#endif
}

static void hl_c_fmt_compact_bytes(uint64_t bytes, char *out, size_t cap) {
    if (bytes >= UINT64_C(1073741824)) {
        (void)snprintf(out, cap, "%" PRIu64 "GiB", (uint64_t)(bytes / UINT64_C(1073741824)));
    } else if (bytes >= UINT64_C(1048576)) {
        (void)snprintf(out, cap, "%" PRIu64 "MiB", (uint64_t)(bytes / UINT64_C(1048576)));
    } else if (bytes >= UINT64_C(1024)) {
        (void)snprintf(out, cap, "%" PRIu64 "KiB", (uint64_t)(bytes / UINT64_C(1024)));
    } else {
        (void)snprintf(out, cap, "%" PRIu64 "B", bytes);
    }
}

static void hl_c_fmt_pct(uint64_t part, uint64_t total, char *out, size_t cap) {
    if (total == 0) {
        (void)snprintf(out, cap, "0.0%%");
        return;
    }
    uint64_t permille = 0;
    if (part <= UINT64_MAX / UINT64_C(1000)) {
        permille = (part * UINT64_C(1000) + total / UINT64_C(2)) / total;
    } else {
        uint64_t denom = total / UINT64_C(1000);
        permille = denom > 0 ? (part / denom) : UINT64_C(1000);
    }
    if (permille > UINT64_C(1000)) permille = UINT64_C(1000);
    (void)snprintf(
        out,
        cap,
        "%" PRIu64 ".%" PRIu64 "%%",
        (uint64_t)(permille / UINT64_C(10)),
        (uint64_t)(permille % UINT64_C(10))
    );
}

static void hl_c_atexit_dump(void) {
    if (hl_c_atomic_load32(&g_mem_prof_enabled) != 0 || hl_c_atomic_load32(&g_mem_prof_trace) != 0) {
        hl_mem_profile_dump_stderr();
    }
}

static void hl_c_ensure_atexit(void) {
    if (hl_c_atomic_cas32(&g_mem_atexit_reg, 0, 1)) {
        (void)atexit(hl_c_atexit_dump);
    }
}

static void hl_c_check_mem_env_once(void) {
    if (hl_c_atomic_load32(&g_mem_env_checked) != 0) {
        return;
    }
    if (hl_c_atomic_cas32(&g_mem_env_checked, 0, 1)) {
        const char *ep = getenv("HL_MEM_PROFILE");
        if (ep && ep[0] == '1' && ep[1] == '\0') {
            hl_mem_profile_set_enabled(1);
        }
        const char *et = getenv("HL_MEM_TRACE");
        if (et && et[0] == '1' && et[1] == '\0') {
            hl_mem_profile_set_trace(1);
        }
    }
}

void hl_gc_init(void) {
}

void hl_gc_add_root(void *ptr, size_t size) {
    (void)ptr;
    (void)size;
}

void hl_gc_remove_root(void *ptr) {
    (void)ptr;
}

void hl_gc_collect(void) {
    int64_t t0 = hl_time_monotonic_ns();
    int64_t t1 = hl_time_monotonic_ns();
    uint64_t dur = (t1 > t0) ? (uint64_t)(t1 - t0) : 1ULL;
    uint64_t col_no = hl_c_atomic_add64(&g_c_gc_total_colls, 1ULL) + 1ULL;
    (void)hl_c_atomic_add64(&g_c_gc_prof_colls, 1ULL);
    (void)hl_c_atomic_add64(&g_c_gc_pause_ns_total, dur);
    hl_c_atomic_store64(&g_c_gc_pause_ns_last, dur);
    for (;;) {
        uint64_t prev_max = hl_c_atomic_load64(&g_c_gc_pause_ns_max);
        if (dur <= prev_max || hl_c_atomic_cas64(&g_c_gc_pause_ns_max, prev_max, dur)) {
            break;
        }
    }
    if (hl_c_atomic_load32(&g_mem_prof_trace) != 0) {
        uint64_t hms = (dur + 5000ULL) / 10000ULL;
        char live_s[32];
        hl_c_fmt_compact_bytes(hl_c_atomic_load64(&g_c_gc_live_bytes), live_s, sizeof(live_s));
        fprintf(
            stderr,
            "[hl-mem] gc collect #%" PRIu64 ": pause=%" PRIu64 ".%02" PRIu64 "ms live=%s reclaimed=0B\n",
            col_no,
            (uint64_t)(hms / UINT64_C(100)),
            (uint64_t)(hms % UINT64_C(100)),
            live_s
        );
    }
}

size_t hl_gc_live_bytes(void) {
    return (size_t)hl_c_atomic_load64(&g_c_gc_live_bytes);
}

size_t hl_gc_total_collections(void) {
    return (size_t)hl_c_atomic_load64(&g_c_gc_total_colls);
}

void hl_init(void) {
    hl_gc_init();
    hl_c_check_mem_env_once();
}

void hl_init_args(int32_t argc, char **argv) {
    g_hl_argc = argc;
    g_hl_argv = argv;
    hl_gc_init();
    hl_c_check_mem_env_once();
    hl_os_install_crash_handler();
}

int32_t hl_argc(void) {
    return g_hl_argc;
}

const char *hl_argv(int32_t idx) {
    if (idx < 0 || idx >= g_hl_argc || !g_hl_argv || !g_hl_argv[idx]) return "";
    return g_hl_argv[idx];
}

size_t hl_cstr_len(const char *s) {
    return s ? strlen(s) : 0;
}

const char *hl_read_file(const char *path, size_t *out_len) {
    if (!path) return NULL;
    FILE *f = (FILE *)hl_os_fopen_utf8(path, "rb");
    if (!f) return NULL;
    int64_t hint = hl_os_file_seek_end_tell(f);
    if (hint == -2) {
        fclose(f);
        return NULL;
    }
    size_t cap = 4096;
    if (hint > 0) {
        cap = (hint < 67108864) ? ((size_t)hint + 1) : 67108864;
    }
    char *buf = (char *)hl_gc_alloc_atomic(cap + 1);
    size_t len = 0;
    for (;;) {
        size_t rem = cap - len;
        if (rem == 0) {
            if (cap > (SIZE_MAX >> 1) - 1) {
                fclose(f);
                return NULL;
            }
            size_t new_cap = cap * 2;
            if (new_cap <= cap || new_cap >= SIZE_MAX) {
                fclose(f);
                return NULL;
            }
            char *new_buf = (char *)hl_gc_alloc_atomic(new_cap + 1);
            if (len > 0) memcpy(new_buf, buf, len);
            buf = new_buf;
            cap = new_cap;
            rem = cap - len;
        }
        size_t got = fread(buf + len, 1, rem, f);
        len += got;
        if (got < rem) {
            if (ferror(f) != 0) {
                fclose(f);
                return NULL;
            }
            break;
        }
    }
    buf[len] = '\0';
    fclose(f);
    if (out_len) *out_len = len;
    return buf;
}

int32_t hl_write_file(const char *path, const char *data, size_t len) {
    if (!path || (len > 0 && !data)) return -1;
    FILE *f = (FILE *)hl_os_fopen_utf8(path, "wb");
    if (!f) return -1;
    if (len > 0) {
        if (fwrite(data, 1, len, f) != len) {
            fclose(f);
            return -1;
        }
    }
    return fclose(f) == 0 ? 0 : -1;
}

int32_t hl_remove_file(const char *path) {
    if (!path) return -1;
    return hl_os_remove_utf8(path) == 0 ? 0 : -1;
}

void hl_eputs(const char *msg) {
    fprintf(stderr, "%s\n", msg ? msg : "");
}

void *hl_gc_alloc(size_t size) {
    size_t n = size > 0 ? size : 1;
    void *ptr = calloc(1, n);
    if (!ptr) hl_panic("out of GC memory");
    (void)hl_c_atomic_add64(&g_c_gc_alloc_bytes, (uint64_t)n);
    (void)hl_c_atomic_add64(&g_c_gc_alloc_count, 1ULL);
    (void)hl_c_atomic_add64(&g_c_gc_live_bytes, (uint64_t)n);
    return ptr;
}

void *hl_gc_alloc_atomic(size_t size) {
    size_t n = size > 0 ? size : 1;
    void *ptr = calloc(1, n);
    if (!ptr) hl_panic("out of GC atomic memory");
    (void)hl_c_atomic_add64(&g_c_gc_alloc_bytes, (uint64_t)n);
    (void)hl_c_atomic_add64(&g_c_gc_alloc_count, 1ULL);
    (void)hl_c_atomic_add64(&g_c_gc_live_bytes, (uint64_t)n);
    return ptr;
}

void *hl_gc_alloc_typed(size_t size, uint64_t ptr_mask) {
    if (ptr_mask == 0) {
        return hl_gc_alloc_atomic(size);
    }
    return hl_gc_alloc(size);
}

void *hl_gc_alloc_small(size_t cls, size_t slot_sz) {
    if (cls >= 8) {
        return hl_gc_alloc_atomic(slot_sz);
    }
    return hl_gc_alloc(slot_sz);
}

void hl_gc_set_thread_tlab(HlGcTlabView *tv) {
    (void)tv;
}

void hl_gc_unregister_tlab(HlGcTlabView *tv) {
    (void)tv;
}

void hl_gc_notify_multithreaded(void) {
}

void hl_gc_notify_multithreaded_locked(void) {
}

void hl_gc_add_thread_root(void *ptr, size_t size) {
    (void)ptr;
    (void)size;
}

void hl_gc_register_tls_roots_fn(void (*cb)(void)) {
    if (cb) cb();
}

static size_t hl_checked_mul_size(size_t a, size_t b) {
    if (b != 0 && a > SIZE_MAX / b) {
        hl_panic("array allocation size overflow");
    }
    return a * b;
}

HlArray *hl_array_new(size_t elem_size, size_t init_len) {
    HlArray *arr = (HlArray *)hl_gc_alloc(sizeof(HlArray));
    arr->len = init_len;
    arr->cap = init_len;
    if (init_len > 0) {
        size_t esz = elem_size > 0 ? elem_size : 1;
        arr->data = hl_gc_alloc(hl_checked_mul_size(init_len, esz));
    } else {
        arr->data = NULL;
    }
    return arr;
}

HlArray *hl_array_new_atomic(size_t elem_size, size_t init_len) {
    HlArray *arr = (HlArray *)hl_gc_alloc(sizeof(HlArray));
    arr->len = init_len;
    arr->cap = init_len;
    if (init_len > 0) {
        size_t esz = elem_size > 0 ? elem_size : 1;
        arr->data = hl_gc_alloc_atomic(hl_checked_mul_size(init_len, esz));
    } else {
        arr->data = NULL;
    }
    return arr;
}

void *hl_array_push_slot(HlArray *arr, size_t elem_size) {
    if (!arr) hl_panic("null array in push");
    size_t esz = elem_size > 0 ? elem_size : 1;
    if (arr->len >= arr->cap || arr->data == NULL) {
        size_t new_cap = arr->cap == 0 ? 4 : hl_checked_mul_size(arr->cap, 2);
        if (new_cap <= arr->len) new_cap = arr->len + 1;
        void *new_data = hl_gc_alloc(hl_checked_mul_size(new_cap, esz));
        if (arr->len > 0 && arr->data != NULL) {
            memcpy(new_data, arr->data, hl_checked_mul_size(arr->len, esz));
        }
        arr->data = new_data;
        arr->cap = new_cap;
    }
    size_t idx = arr->len;
    arr->len = idx + 1;
    return (uint8_t *)arr->data + idx * esz;
}

void *hl_array_push_slot_atomic(HlArray *arr, size_t elem_size) {
    if (!arr) hl_panic("null array in push");
    size_t esz = elem_size > 0 ? elem_size : 1;
    if (arr->len >= arr->cap || arr->data == NULL) {
        size_t new_cap = arr->cap == 0 ? 4 : hl_checked_mul_size(arr->cap, 2);
        if (new_cap <= arr->len) new_cap = arr->len + 1;
        void *new_data = hl_gc_alloc_atomic(hl_checked_mul_size(new_cap, esz));
        if (arr->len > 0 && arr->data != NULL) {
            memcpy(new_data, arr->data, hl_checked_mul_size(arr->len, esz));
        }
        arr->data = new_data;
        arr->cap = new_cap;
    }
    size_t idx = arr->len;
    arr->len = idx + 1;
    return (uint8_t *)arr->data + idx * esz;
}

void *hl_array_pop_slot(HlArray *arr, size_t elem_size) {
    if (!arr || arr->len == 0) return NULL;
    size_t esz = elem_size > 0 ? elem_size : 1;
    arr->len -= 1;
    if (arr->data == NULL) return NULL;
    return (uint8_t *)arr->data + arr->len * esz;
}

void hl_bounds_check(size_t index, size_t len) {
    if (index >= len) {
        fprintf(stderr, "H runtime panic: index %zu out of bounds for length %zu\n", index, len);
        fflush(stderr);
        hl_os_print_stack_trace(0);
        hl_os_prepare_abort();
        abort();
    }
}

void hl_slice_check(size_t start, size_t stop, size_t len) {
    if (start > stop || stop > len) {
        fprintf(stderr, "H runtime panic: slice range %zu..%zu out of bounds for length %zu\n", start, stop, len);
        fflush(stderr);
        hl_os_print_stack_trace(0);
        hl_os_prepare_abort();
        abort();
    }
}

static void hl_c_retire_arena_block_bytes(size_t used) {
    if (used == 0) return;
    uint64_t u = (uint64_t)used;
    for (;;) {
        uint64_t cur = hl_c_atomic_load64(&g_mem_arena_unmatched_rec);
        if (cur >= u) {
            if (hl_c_atomic_cas64(&g_mem_arena_unmatched_rec, cur, cur - u)) {
                return;
            }
        } else {
            if (hl_c_atomic_cas64(&g_mem_arena_unmatched_rec, cur, 0ULL)) {
                uint64_t rem = u - cur;
                uint64_t old_unrec = hl_c_atomic_add64(&g_mem_arena_unrec_bytes, rem);
                if (cur == 0ULL) {
                    (void)hl_c_atomic_add64(&g_mem_arena_unrec_count, 1ULL);
                }
                if (hl_c_atomic_load32(&g_mem_prof_trace) != 0) {
                    uint64_t old_tot = hl_c_atomic_load64(&g_mem_arena_rec_bytes) + old_unrec;
                    uint64_t new_tot = old_tot + rem;
                    if (rem >= 65536ULL || (old_tot >> 20) != (new_tot >> 20)) {
                        char sz_s[32];
                        char tot_s[32];
                        hl_c_fmt_compact_bytes(rem, sz_s, sizeof(sz_s));
                        hl_c_fmt_compact_bytes(new_tot, tot_s, sizeof(tot_s));
                        fprintf(
                            stderr,
                            "[hl-mem] arena alloc: size=%s total=%s blocks=%" PRIu64 "\n",
                            sz_s,
                            tot_s,
                            hl_c_atomic_load64(&g_mem_arena_blocks)
                        );
                    }
                }
                return;
            }
        }
    }
}

void hl_mem_profile_record_arena(size_t bytes, size_t count) {
    uint64_t b = (uint64_t)bytes;
    uint64_t c = (uint64_t)count;
    uint64_t old_rec = hl_c_atomic_add64(&g_mem_arena_rec_bytes, b);
    (void)hl_c_atomic_add64(&g_mem_arena_rec_count, c);
    (void)hl_c_atomic_add64(&g_mem_arena_unmatched_rec, b);
    if (hl_c_atomic_load32(&g_mem_prof_trace) != 0 && b > 0) {
        uint64_t old_tot = old_rec + hl_c_atomic_load64(&g_mem_arena_unrec_bytes);
        uint64_t new_tot = old_tot + b;
        if (b >= 65536ULL || (old_tot >> 20) != (new_tot >> 20)) {
            char sz_s[32];
            char tot_s[32];
            hl_c_fmt_compact_bytes(b, sz_s, sizeof(sz_s));
            hl_c_fmt_compact_bytes(new_tot, tot_s, sizeof(tot_s));
            fprintf(
                stderr,
                "[hl-mem] arena alloc: size=%s total=%s blocks=%" PRIu64 "\n",
                sz_s,
                tot_s,
                hl_c_atomic_load64(&g_mem_arena_blocks)
            );
        }
    }
}

void hl_mem_profile_record_heap_alloc(size_t bytes) {
    uint64_t b = bytes > 0 ? (uint64_t)bytes : 1ULL;
    uint64_t old_b = hl_c_atomic_add64(&g_mem_heap_bytes, b);
    uint64_t old_c = hl_c_atomic_add64(&g_mem_heap_count, 1ULL);
    if (hl_c_atomic_load32(&g_mem_prof_trace) != 0) {
        uint64_t new_b = old_b + b;
        if (b >= 65536ULL || (old_b >> 20) != (new_b >> 20)) {
            char sz_s[32];
            char tot_s[32];
            hl_c_fmt_compact_bytes(b, sz_s, sizeof(sz_s));
            hl_c_fmt_compact_bytes(new_b, tot_s, sizeof(tot_s));
            fprintf(
                stderr,
                "[hl-mem] heap alloc: size=%s total=%s count=%" PRIu64 "\n",
                sz_s,
                tot_s,
                (uint64_t)(old_c + UINT64_C(1))
            );
        }
    }
}

void hl_mem_profile_record_heap_free(void) {
    (void)hl_c_atomic_add64(&g_mem_heap_frees, 1ULL);
}

void hl_mem_profile_set_enabled(int32_t enabled) {
    int32_t v = enabled != 0 ? 1 : 0;
    hl_c_atomic_store32(&g_mem_prof_enabled, v);
    if (v != 0) {
        hl_c_ensure_atexit();
    }
}

int32_t hl_mem_profile_is_enabled(void) {
    hl_c_check_mem_env_once();
    return hl_c_atomic_load32(&g_mem_prof_enabled);
}

void hl_mem_profile_set_trace(int32_t enabled) {
    int32_t v = enabled != 0 ? 1 : 0;
    hl_c_atomic_store32(&g_mem_prof_trace, v);
    if (v != 0) {
        hl_c_ensure_atexit();
    }
}

int32_t hl_mem_profile_is_trace(void) {
    hl_c_check_mem_env_once();
    return hl_c_atomic_load32(&g_mem_prof_trace);
}

void hl_mem_stats_snapshot(HlMemStats *out) {
    if (!out) return;
    out->gc_alloc_bytes = hl_c_atomic_load64(&g_c_gc_alloc_bytes);
    out->gc_alloc_count = hl_c_atomic_load64(&g_c_gc_alloc_count);
    out->gc_live_bytes = hl_c_atomic_load64(&g_c_gc_live_bytes);
    out->gc_collections = hl_c_atomic_load64(&g_c_gc_prof_colls);
    out->gc_pause_ns_total = hl_c_atomic_load64(&g_c_gc_pause_ns_total);
    out->gc_pause_ns_max = hl_c_atomic_load64(&g_c_gc_pause_ns_max);
    out->gc_pause_ns_last = hl_c_atomic_load64(&g_c_gc_pause_ns_last);
    out->arena_alloc_bytes = hl_c_atomic_load64(&g_mem_arena_rec_bytes) + hl_c_atomic_load64(&g_mem_arena_unrec_bytes);
    out->arena_alloc_count = hl_c_atomic_load64(&g_mem_arena_rec_count) + hl_c_atomic_load64(&g_mem_arena_unrec_count);
    out->arena_blocks_created = hl_c_atomic_load64(&g_mem_arena_blocks);
    out->heap_alloc_bytes = hl_c_atomic_load64(&g_mem_heap_bytes);
    out->heap_alloc_count = hl_c_atomic_load64(&g_mem_heap_count);
    out->heap_free_count = hl_c_atomic_load64(&g_mem_heap_frees);
}

void hl_mem_stats_reset(void) {
    hl_c_atomic_store64(&g_c_gc_alloc_bytes, 0ULL);
    hl_c_atomic_store64(&g_c_gc_alloc_count, 0ULL);
    hl_c_atomic_store64(&g_c_gc_prof_colls, 0ULL);
    hl_c_atomic_store64(&g_c_gc_pause_ns_total, 0ULL);
    hl_c_atomic_store64(&g_c_gc_pause_ns_max, 0ULL);
    hl_c_atomic_store64(&g_c_gc_pause_ns_last, 0ULL);
    hl_c_atomic_store64(&g_mem_arena_rec_bytes, 0ULL);
    hl_c_atomic_store64(&g_mem_arena_rec_count, 0ULL);
    hl_c_atomic_store64(&g_mem_arena_unmatched_rec, 0ULL);
    hl_c_atomic_store64(&g_mem_arena_unrec_bytes, 0ULL);
    hl_c_atomic_store64(&g_mem_arena_unrec_count, 0ULL);
    hl_c_atomic_store64(&g_mem_arena_blocks, 0ULL);
    hl_c_atomic_store64(&g_mem_heap_bytes, 0ULL);
    hl_c_atomic_store64(&g_mem_heap_count, 0ULL);
    hl_c_atomic_store64(&g_mem_heap_frees, 0ULL);
}

void hl_mem_profile_dump_stderr(void) {
    HlMemStats st;
    memset(&st, 0, sizeof(st));
    hl_mem_stats_snapshot(&st);
    uint64_t total_b = st.gc_alloc_bytes + st.arena_alloc_bytes + st.heap_alloc_bytes;
    uint64_t live_heap = st.heap_alloc_count > st.heap_free_count ? (st.heap_alloc_count - st.heap_free_count) : 0ULL;

    char gc_pct[16];
    char ar_pct[16];
    char hp_pct[16];
    hl_c_fmt_pct(st.gc_alloc_bytes, total_b, gc_pct, sizeof(gc_pct));
    hl_c_fmt_pct(st.arena_alloc_bytes, total_b, ar_pct, sizeof(ar_pct));
    hl_c_fmt_pct(st.heap_alloc_bytes, total_b, hp_pct, sizeof(hp_pct));

    uint64_t tot_hms = (st.gc_pause_ns_total + 5000ULL) / 10000ULL;
    uint64_t tot_us = (st.gc_pause_ns_total + 500ULL) / 1000ULL;
    uint64_t max_hms = (st.gc_pause_ns_max + 5000ULL) / 10000ULL;
    uint64_t max_us = (st.gc_pause_ns_max + 500ULL) / 1000ULL;
    uint64_t lst_hms = (st.gc_pause_ns_last + 5000ULL) / 10000ULL;
    uint64_t lst_us = (st.gc_pause_ns_last + 500ULL) / 1000ULL;

    fprintf(
        stderr,
        "=== H Memory Profile ===\n"
        "  Allocation Share : GC %s | Arena %s | Heap %s (total %" PRIu64 " B)\n"
        "  GC               : alloc %" PRIu64 " B (%" PRIu64 " objs, %s), live %" PRIu64 " B, collections %" PRIu64 "\n"
        "  GC Pause         : total %" PRIu64 ".%02" PRIu64 " ms (%" PRIu64 " us), max %" PRIu64 ".%02" PRIu64 " ms (%" PRIu64 " us), last %" PRIu64 ".%02" PRIu64 " ms (%" PRIu64 " us)\n"
        "  Arena            : alloc %" PRIu64 " B (%" PRIu64 " allocs, %s), blocks %" PRIu64 "\n"
        "  Manual Heap      : alloc %" PRIu64 " B (%" PRIu64 " allocs, %s), frees %" PRIu64 ", live_blocks %" PRIu64 "\n",
        gc_pct, ar_pct, hp_pct, total_b,
        st.gc_alloc_bytes, st.gc_alloc_count, gc_pct, st.gc_live_bytes, st.gc_collections,
        (uint64_t)(tot_hms / UINT64_C(100)), (uint64_t)(tot_hms % UINT64_C(100)), tot_us,
        (uint64_t)(max_hms / UINT64_C(100)), (uint64_t)(max_hms % UINT64_C(100)), max_us,
        (uint64_t)(lst_hms / UINT64_C(100)), (uint64_t)(lst_hms % UINT64_C(100)), lst_us,
        st.arena_alloc_bytes, st.arena_alloc_count, ar_pct, st.arena_blocks_created,
        st.heap_alloc_bytes, st.heap_alloc_count, hp_pct, st.heap_free_count, live_heap
    );
}

void *hl_manual_alloc(size_t size) {
    size_t n = size > 0 ? size : 1;
    void *ptr = calloc(1, n);
    if (!ptr) hl_panic("out of manual heap memory");
    hl_mem_profile_record_heap_alloc(n);
    return ptr;
}

void hl_manual_free(void *ptr) {
    if (ptr) {
        hl_mem_profile_record_heap_free();
        free(ptr);
    }
}

static HlArenaBlock *arena_new_block(HlArenaBlock *prev, size_t cap) {
    if (cap > SIZE_MAX - sizeof(HlArenaBlock)) hl_panic("arena allocation size overflow");
    if (prev && prev->used > 0) {
        size_t u = prev->used;
        prev->used = 0;
        hl_c_retire_arena_block_bytes(u);
    }
    HlArenaBlock *blk = (HlArenaBlock *)malloc(sizeof(HlArenaBlock) + cap);
    if (!blk) hl_panic("out of arena memory");
    (void)hl_c_atomic_add64(&g_mem_arena_blocks, 1ULL);
    blk->prev = prev;
    blk->cap = cap;
    blk->used = 0;
    return blk;
}

HlArena *hl_arena_create(size_t initial_cap) {
    size_t cap = initial_cap >= 256 ? initial_cap : 4096;
    HlArena *arena = (HlArena *)malloc(sizeof(HlArena));
    if (!arena) hl_panic("out of arena header memory");
    arena->default_block_size = cap;
    arena->inline_blk = NULL;
    arena->current = arena_new_block(NULL, cap);
    return arena;
}

void *hl_arena_alloc(HlArena *arena, size_t size, size_t align) {
    if (!arena || !arena->current) hl_panic("null arena");
    const size_t max_pow2 = (SIZE_MAX >> 1) + 1;
    size_t a = align > 0 ? align : 8;
    if (a > max_pow2) {
        hl_panic("arena alignment overflow");
    }
    if ((a & (a - 1)) != 0) {
        size_t p2 = 8;
        while (p2 < a) p2 <<= 1;
        a = p2;
    }
    size_t sz = size > 0 ? size : 1;

    HlArenaBlock *blk = arena->current;
    uintptr_t mask = (uintptr_t)(a - 1);
    uintptr_t base_addr = (uintptr_t)blk->data;
    uintptr_t cur_addr = base_addr + blk->used;
    int fits = 0;
    uintptr_t aligned_addr = 0;
    size_t aligned = 0;
    if (cur_addr >= base_addr && cur_addr <= UINTPTR_MAX - mask) {
        aligned_addr = (cur_addr + mask) & ~mask;
        aligned = (size_t)(aligned_addr - base_addr);
        if (aligned <= blk->cap && sz <= blk->cap - aligned) {
            fits = 1;
        }
    }
    if (!fits) {
        size_t def_cap = arena->default_block_size < 256 ? 256 : arena->default_block_size;
        if (sz > SIZE_MAX - a) hl_panic("arena allocation size overflow");
        size_t need = sz + a;
        size_t next_cap = need > def_cap ? need : def_cap;
        if (def_cap <= 524288) {
            arena->default_block_size = def_cap * 2;
        } else if (def_cap < 1048576) {
            arena->default_block_size = 1048576;
        }
        blk = arena_new_block(blk, next_cap);
        arena->current = blk;
        base_addr = (uintptr_t)blk->data;
        if (base_addr > UINTPTR_MAX - mask) {
            hl_panic("arena alignment overflow");
        }
        aligned_addr = (base_addr + mask) & ~mask;
        aligned = (size_t)(aligned_addr - base_addr);
        if (aligned > blk->cap || sz > blk->cap - aligned) {
            hl_panic("arena allocation size overflow");
        }
    }

    void *out = blk->data + aligned;
    blk->used = aligned + sz;
    memset(out, 0, sz);
    return out;
}

void hl_arena_destroy(HlArena *arena) {
    if (!arena) return;
    HlArenaBlock *inl = arena->inline_blk;
    HlArenaBlock *blk = arena->current;
    while (blk) {
        HlArenaBlock *prev = blk->prev;
        if (blk->used > 0) {
            size_t u = blk->used;
            blk->used = 0;
            hl_c_retire_arena_block_bytes(u);
        }
        if (blk != inl) {
            free(blk);
        }
        blk = prev;
    }
    if (!inl) {
        free(arena);
    }
}

const char *hl_str_concat_len(
    const char *a_ptr,
    size_t a_len,
    const char *b_ptr,
    size_t b_len,
    size_t *out_len
) {
    if (a_len > SIZE_MAX - b_len || a_len + b_len >= SIZE_MAX) hl_panic("string length overflow");
    size_t total = a_len + b_len;
    char *buf = (char *)hl_gc_alloc_atomic(total + 1);
    if (a_len > 0 && a_ptr) memcpy(buf, a_ptr, a_len);
    if (b_len > 0 && b_ptr) memcpy(buf + a_len, b_ptr, b_len);
    buf[total] = '\0';
    if (out_len) *out_len = total;
    return buf;
}

const char *hl_i64_to_str_len(int64_t val, size_t *out_len) {
    char tmp[32];
    int n = snprintf(tmp, sizeof(tmp), "%" PRId64, val);
    if (n < 0) n = 0;
    else if ((size_t)n >= sizeof(tmp)) n = (int)(sizeof(tmp) - 1);
    char *buf = (char *)hl_gc_alloc_atomic((size_t)n + 1);
    if (n > 0) memcpy(buf, tmp, (size_t)n);
    buf[n] = '\0';
    if (out_len) *out_len = (size_t)n;
    return buf;
}

const char *hl_u64_to_str_len(uint64_t val, size_t *out_len) {
    char tmp[32];
    int n = snprintf(tmp, sizeof(tmp), "%" PRIu64, val);
    if (n < 0) n = 0;
    else if ((size_t)n >= sizeof(tmp)) n = (int)(sizeof(tmp) - 1);
    char *buf = (char *)hl_gc_alloc_atomic((size_t)n + 1);
    if (n > 0) memcpy(buf, tmp, (size_t)n);
    buf[n] = '\0';
    if (out_len) *out_len = (size_t)n;
    return buf;
}

const char *hl_f64_to_str_len(double val, size_t *out_len) {
    char tmp[64];
    int n = snprintf(tmp, sizeof(tmp), "%.15g", val);
    if (n < 0) n = 0;
    else if ((size_t)n >= sizeof(tmp)) n = (int)(sizeof(tmp) - 1);
    char *buf = (char *)hl_gc_alloc_atomic((size_t)n + 1);
    if (n > 0) memcpy(buf, tmp, (size_t)n);
    buf[n] = '\0';
    if (out_len) *out_len = (size_t)n;
    return buf;
}

const char *hl_bool_to_str_len(bool val, size_t *out_len) {
    if (val) {
        if (out_len) *out_len = 4;
        return "true";
    }
    if (out_len) *out_len = 5;
    return "false";
}

const char *hl_str_from_bytes(const char *ptr, size_t len) {
    if (len >= SIZE_MAX) hl_panic("string length overflow");
    char *buf = (char *)hl_gc_alloc_atomic(len + 1);
    if (len > 0 && ptr) memcpy(buf, ptr, len);
    buf[len] = '\0';
    return buf;
}

bool hl_str_eq_len(const char *a_ptr, size_t a_len, const char *b_ptr, size_t b_len) {
    if (a_len != b_len) return false;
    if (a_len == 0 || a_ptr == b_ptr) return true;
    if (!a_ptr || !b_ptr) return false;
    return memcmp(a_ptr, b_ptr, a_len) == 0;
}

int32_t hl_puts(const char *cstr) {
    return (int32_t)puts(cstr ? cstr : "nil");
}

int32_t hl_puts_len(const char *ptr, size_t len) {
    if (ptr && len > 0) {
        (void)fwrite(ptr, 1, len, stdout);
    }
    return (int32_t)fputc('\n', stdout);
}

void hl_panic(const char *msg) {
    fprintf(stderr, "H runtime panic: %s\n", msg ? msg : "unknown error");
    fflush(stderr);
    hl_os_print_stack_trace(0);
    hl_os_prepare_abort();
    abort();
}
