#include "hl_runtime.h"

#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int32_t g_hl_argc = 0;
static char **g_hl_argv = NULL;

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
}

size_t hl_gc_live_bytes(void) {
    return 0;
}

size_t hl_gc_total_collections(void) {
    return 0;
}

void hl_init(void) {
    hl_gc_init();
}

void hl_init_args(int32_t argc, char **argv) {
    g_hl_argc = argc;
    g_hl_argv = argv;
    hl_gc_init();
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
            size_t new_cap = cap * 2;
            if (new_cap <= cap) {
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
    if (!path) return -1;
    FILE *f = (FILE *)hl_os_fopen_utf8(path, "wb");
    if (!f) return -1;
    if (len > 0 && data) {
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
    void *ptr = calloc(1, size > 0 ? size : 1);
    if (!ptr) hl_panic("out of GC memory");
    return ptr;
}

void *hl_gc_alloc_atomic(size_t size) {
    void *ptr = calloc(1, size > 0 ? size : 1);
    if (!ptr) hl_panic("out of GC atomic memory");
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
        abort();
    }
}

void hl_slice_check(size_t start, size_t stop, size_t len) {
    if (start > stop || stop > len) {
        fprintf(stderr, "H runtime panic: slice range %zu..%zu out of bounds for length %zu\n", start, stop, len);
        abort();
    }
}

void *hl_manual_alloc(size_t size) {
    void *ptr = calloc(1, size > 0 ? size : 1);
    if (!ptr) hl_panic("out of manual heap memory");
    return ptr;
}

void hl_manual_free(void *ptr) {
    free(ptr);
}

static HlArenaBlock *arena_new_block(HlArenaBlock *prev, size_t cap) {
    if (cap > SIZE_MAX - sizeof(HlArenaBlock)) hl_panic("arena allocation size overflow");
    HlArenaBlock *blk = (HlArenaBlock *)malloc(sizeof(HlArenaBlock) + cap);
    if (!blk) hl_panic("out of arena memory");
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
    abort();
}
