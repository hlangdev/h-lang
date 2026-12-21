#ifndef _WIN32
#if defined(__APPLE__)
#ifndef _DARWIN_C_SOURCE
#define _DARWIN_C_SOURCE
#endif
#else
#ifndef _GNU_SOURCE
#define _GNU_SOURCE
#endif
#endif
#endif

#include "hl_runtime.h"
#include "hl_stacktrace.h"

#include <inttypes.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#else
#include <time.h>
#include <errno.h>
#include <unistd.h>
#endif

static int32_t g_nogc_argc = 0;
static char **g_nogc_argv = NULL;

static int32_t g_ng_prof_enabled = 0;
static int32_t g_ng_prof_trace = 0;
static int32_t g_ng_atexit_reg = 0;
static int32_t g_ng_env_checked = 0;

static uint64_t g_ng_arena_rec_bytes = 0;
static uint64_t g_ng_arena_rec_count = 0;
static uint64_t g_ng_arena_unmatched_rec = 0;
static uint64_t g_ng_arena_unrec_bytes = 0;
static uint64_t g_ng_arena_unrec_count = 0;
static uint64_t g_ng_arena_blocks = 0;

static uint64_t g_ng_heap_bytes = 0;
static uint64_t g_ng_heap_count = 0;
static uint64_t g_ng_heap_frees = 0;

static inline int32_t hl_ng_atomic_load32(int32_t *p) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_load_n(p, __ATOMIC_ACQUIRE);
#elif defined(_WIN32)
    return (int32_t)InterlockedCompareExchange((volatile LONG *)p, 0, 0);
#else
    return *p;
#endif
}

static inline void hl_ng_atomic_store32(int32_t *p, int32_t v) {
#if defined(__GNUC__) || defined(__clang__)
    __atomic_store_n(p, v, __ATOMIC_RELEASE);
#elif defined(_WIN32)
    (void)InterlockedExchange((volatile LONG *)p, (LONG)v);
#else
    *p = v;
#endif
}

static inline int hl_ng_atomic_cas32(int32_t *p, int32_t exp_v, int32_t des_v) {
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

static inline uint64_t hl_ng_atomic_load64(uint64_t *p) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_load_n(p, __ATOMIC_RELAXED);
#elif defined(_WIN32)
    return (uint64_t)InterlockedCompareExchange64((volatile LONG64 *)p, 0, 0);
#else
    return *p;
#endif
}

static inline void hl_ng_atomic_store64(uint64_t *p, uint64_t v) {
#if defined(__GNUC__) || defined(__clang__)
    __atomic_store_n(p, v, __ATOMIC_RELEASE);
#elif defined(_WIN32)
    (void)InterlockedExchange64((volatile LONG64 *)p, (LONG64)v);
#else
    *p = v;
#endif
}

static inline uint64_t hl_ng_atomic_add64(uint64_t *p, uint64_t delta) {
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

static inline int hl_ng_atomic_cas64(uint64_t *p, uint64_t exp_v, uint64_t des_v) {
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

static void hl_ng_fmt_compact_bytes(uint64_t bytes, char *out, size_t cap) {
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

static void hl_ng_fmt_pct(uint64_t part, uint64_t total, char *out, size_t cap) {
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

static void hl_ng_atexit_dump(void) {
    if (hl_ng_atomic_load32(&g_ng_prof_enabled) != 0 || hl_ng_atomic_load32(&g_ng_prof_trace) != 0) {
        hl_mem_profile_dump_stderr();
    }
}

static void hl_ng_ensure_atexit(void) {
    if (hl_ng_atomic_cas32(&g_ng_atexit_reg, 0, 1)) {
        (void)atexit(hl_ng_atexit_dump);
    }
}

static void hl_ng_check_mem_env_once(void) {
    if (hl_ng_atomic_load32(&g_ng_env_checked) != 0) {
        return;
    }
    if (hl_ng_atomic_cas32(&g_ng_env_checked, 0, 1)) {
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

#if defined(__GNUC__) || defined(__clang__)
__attribute__((constructor))
static void hl_ng_mem_profile_ctor(void) {
    hl_ng_check_mem_env_once();
}
#elif defined(_MSC_VER)
static void __cdecl hl_ng_mem_profile_ctor(void) {
    hl_ng_check_mem_env_once();
}
#pragma section(".CRT$XCU", read)
__declspec(allocate(".CRT$XCU")) static void (__cdecl *g_hl_ng_ctor_ptr)(void) = hl_ng_mem_profile_ctor;
#endif

void hl_nogc_set_args(int32_t argc, char **argv) {
    g_nogc_argc = argc;
    g_nogc_argv = argv;
    hl_ng_check_mem_env_once();
    hl_st_install_crash_handler();
}

int32_t hl_argc(void) {
    return g_nogc_argc;
}

const char *hl_argv(int32_t idx) {
    if (idx < 0 || idx >= g_nogc_argc || !g_nogc_argv) {
        return "";
    }
    return g_nogc_argv[idx] ? g_nogc_argv[idx] : "";
}

void hl_eputs(const char *msg) {
    if (msg) {
        (void)fputs(msg, stderr);
    }
    (void)fputc('\n', stderr);
}

const char *hl_os_name(void) {
#ifdef _WIN32
    return "windows";
#elif defined(__APPLE__)
    return "macos";
#elif defined(__FreeBSD__)
    return "freebsd";
#else
    return "linux";
#endif
}

const char *hl_arch_name(void) {
#if defined(__aarch64__) || defined(_M_ARM64)
    return "aarch64";
#elif defined(__arm__) || defined(_M_ARM)
    return "arm";
#elif defined(__i386__) || defined(_M_IX86)
    return "x86";
#else
    return "x86_64";
#endif
}

#if (defined(__linux__) || defined(__FreeBSD__)) && (defined(__aarch64__) || defined(__arm__)) && !defined(_WIN32)
#include <sys/auxv.h>
#endif
#if defined(__APPLE__) && defined(__aarch64__) && !defined(_WIN32)
#include <sys/sysctl.h>
#endif

uint32_t hl_cpu_count(void) {
#ifdef _WIN32
#ifdef ALL_PROCESSOR_GROUPS
    DWORD active = GetActiveProcessorCount(ALL_PROCESSOR_GROUPS);
    if (active > 0) return (uint32_t)active;
#endif
    SYSTEM_INFO si;
    GetSystemInfo(&si);
    return si.dwNumberOfProcessors > 0 ? (uint32_t)si.dwNumberOfProcessors : 1u;
#elif defined(_SC_NPROCESSORS_ONLN)
    long n = sysconf(_SC_NPROCESSORS_ONLN);
    return n > 0 ? (uint32_t)n : 1u;
#else
    return 1u;
#endif
}

uint64_t hl_cpu_arm_caps(void) {
#ifdef _WIN32
#if defined(_M_ARM64) || defined(__aarch64__)
    uint64_t caps = 0;
    if (IsProcessorFeaturePresent(19)) caps |= (1ULL << 0);
    if (IsProcessorFeaturePresent(30)) caps |= (1ULL << 1) | (1ULL << 2) | (1ULL << 3) | (1ULL << 4);
    if (IsProcessorFeaturePresent(31)) caps |= (1ULL << 5);
    if (IsProcessorFeaturePresent(34)) caps |= (1ULL << 6);
    if (IsProcessorFeaturePresent(43)) caps |= (1ULL << 8);
    if (IsProcessorFeaturePresent(46)) caps |= (1ULL << 12);
    if (IsProcessorFeaturePresent(47)) caps |= (1ULL << 13);
    if (IsProcessorFeaturePresent(64)) caps |= (1ULL << 10);
    if (IsProcessorFeaturePresent(65)) caps |= (1ULL << 9);
    if (IsProcessorFeaturePresent(66)) caps |= (1ULL << 14);
    if (IsProcessorFeaturePresent(67)) caps |= (1ULL << 7);
    if (IsProcessorFeaturePresent(68)) caps |= (1ULL << 15);
    return caps;
#elif defined(_M_ARM) || defined(__arm__)
    return IsProcessorFeaturePresent(19) ? (1ULL << 0) : 0ULL;
#else
    return 0ULL;
#endif
#elif defined(__aarch64__) && (defined(__linux__) || defined(__FreeBSD__))
    unsigned long hw = 0;
    unsigned long hw2 = 0;
#ifdef __FreeBSD__
#ifdef AT_HWCAP
    elf_aux_info(AT_HWCAP, &hw, (int)sizeof(hw));
#endif
#ifdef AT_HWCAP2
    elf_aux_info(AT_HWCAP2, &hw2, (int)sizeof(hw2));
#endif
#else
#ifdef AT_HWCAP
    hw = getauxval(AT_HWCAP);
#endif
#ifdef AT_HWCAP2
    hw2 = getauxval(AT_HWCAP2);
#endif
#endif
    uint64_t caps = 0;
    if (hw & (1UL << 1)) caps |= (1ULL << 0);
    if (hw & (1UL << 3)) caps |= (1ULL << 1);
    if (hw & (1UL << 4)) caps |= (1ULL << 2);
    if (hw & (1UL << 5)) caps |= (1ULL << 3);
    if (hw & (1UL << 6)) caps |= (1ULL << 4);
    if (hw & (1UL << 7)) caps |= (1ULL << 5);
    if (hw & (1UL << 8)) caps |= (1ULL << 6);
    if ((hw & ((1UL << 9) | (1UL << 10))) == ((1UL << 9) | (1UL << 10))) caps |= (1ULL << 7);
    if (hw & (1UL << 20)) caps |= (1ULL << 8);
    if (hw & (1UL << 21)) caps |= (1ULL << 9);
    if (hw & (1UL << 17)) caps |= (1ULL << 10);
    if (hw & (1UL << 12)) caps |= (1ULL << 11);
    if (hw & (1UL << 22)) caps |= (1ULL << 12);
    if (hw2 & (1UL << 1)) caps |= (1ULL << 13);
    if (hw2 & (1UL << 13)) caps |= (1ULL << 14);
    if (hw2 & (1UL << 14)) caps |= (1ULL << 15);
    return caps;
#elif defined(__arm__) && (defined(__linux__) || defined(__FreeBSD__))
    unsigned long hw = 0;
    unsigned long hw2 = 0;
#ifdef __FreeBSD__
#ifdef AT_HWCAP
    elf_aux_info(AT_HWCAP, &hw, (int)sizeof(hw));
#endif
#ifdef AT_HWCAP2
    elf_aux_info(AT_HWCAP2, &hw2, (int)sizeof(hw2));
#endif
#else
#ifdef AT_HWCAP
    hw = getauxval(AT_HWCAP);
#endif
#ifdef AT_HWCAP2
    hw2 = getauxval(AT_HWCAP2);
#endif
#endif
    uint64_t caps = 0;
    if (hw & (1UL << 12)) caps |= (1ULL << 0);
    if (hw2 & (1UL << 0)) caps |= (1ULL << 1);
    if (hw2 & (1UL << 1)) caps |= (1ULL << 2);
    if (hw2 & (1UL << 2)) caps |= (1ULL << 3);
    if (hw2 & (1UL << 3)) caps |= (1ULL << 4);
    if (hw2 & (1UL << 4)) caps |= (1ULL << 5);
    return caps;
#elif defined(__APPLE__) && defined(__aarch64__)
    uint64_t caps = (1ULL << 0);
    struct { const char *name; uint64_t bit; } probes[] = {
        { "hw.optional.arm.FEAT_AES", 1ULL << 1 },
        { "hw.optional.arm.FEAT_PMULL", 1ULL << 2 },
        { "hw.optional.arm.FEAT_SHA1", 1ULL << 3 },
        { "hw.optional.arm.FEAT_SHA256", 1ULL << 4 },
        { "hw.optional.armv8_crc32", 1ULL << 5 },
        { "hw.optional.armv8_1_atomics", 1ULL << 6 },
        { "hw.optional.arm.FEAT_FP16", 1ULL << 7 },
        { "hw.optional.arm.FEAT_DotProd", 1ULL << 8 },
        { "hw.optional.armv8_2_sha512", 1ULL << 9 },
        { "hw.optional.armv8_2_sha3", 1ULL << 10 },
        { "hw.optional.arm.FEAT_RDM", 1ULL << 11 },
        { "hw.optional.arm.FEAT_I8MM", 1ULL << 14 },
        { "hw.optional.arm.FEAT_BF16", 1ULL << 15 },
    };
    for (size_t i = 0; i < sizeof(probes) / sizeof(probes[0]); i++) {
        int val = 0;
        size_t len = sizeof(val);
        if (sysctlbyname(probes[i].name, &val, &len, NULL, 0) == 0 && val != 0) {
            caps |= probes[i].bit;
        }
    }
    return caps;
#else
    return 0ULL;
#endif
}

int32_t hl_getpid(void) {
#ifdef _WIN32
    return (int32_t)GetCurrentProcessId();
#else
    return (int32_t)getpid();
#endif
}

void hl_process_exit(int32_t code) {
    exit((int)code);
}

int64_t hl_time_monotonic_ns(void) {
#ifdef _WIN32
    LARGE_INTEGER freq, counter;
    if (!QueryPerformanceFrequency(&freq) || !QueryPerformanceCounter(&counter) ||
        freq.QuadPart <= 0 || counter.QuadPart < 0) {
        return 0;
    }
    uint64_t c = (uint64_t)counter.QuadPart;
    uint64_t f = (uint64_t)freq.QuadPart;
    uint64_t sec = c / f;
    uint64_t rem = c % f;
    uint64_t frac = (rem <= UINT64_MAX / 1000000000ULL)
        ? (rem * 1000000000ULL) / f
        : (uint64_t)(((double)rem * 1000000000.0) / (double)f);
    return (int64_t)(sec * 1000000000ULL + frac);
#else
    struct timespec ts;
    if (clock_gettime(CLOCK_MONOTONIC, &ts) != 0) return 0;
    return (int64_t)ts.tv_sec * 1000000000LL + (int64_t)ts.tv_nsec;
#endif
}

void hl_time_sleep_ms(int64_t ms) {
    if (ms <= 0) return;
#ifdef _WIN32
    DWORD d = ms > 0x7FFFFFFFLL ? (DWORD)0x7FFFFFFF : (DWORD)ms;
    Sleep(d);
#else
    struct timespec req;
    int64_t secs = ms / 1000;
    int64_t rem_ms = ms % 1000;
    if (sizeof(time_t) <= 4 && secs > INT32_MAX) {
        secs = INT32_MAX;
        rem_ms = 999;
    }
    req.tv_sec = (time_t)secs;
    req.tv_nsec = (long)(rem_ms * 1000000L);
    while (nanosleep(&req, &req) != 0) {
        if (errno == EINTR) continue;
        break;
    }
#endif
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

static void hl_ng_retire_arena_block_bytes(size_t used) {
    if (used == 0) return;
    uint64_t u = (uint64_t)used;
    for (;;) {
        uint64_t cur = hl_ng_atomic_load64(&g_ng_arena_unmatched_rec);
        if (cur >= u) {
            if (hl_ng_atomic_cas64(&g_ng_arena_unmatched_rec, cur, cur - u)) {
                return;
            }
        } else {
            if (hl_ng_atomic_cas64(&g_ng_arena_unmatched_rec, cur, 0ULL)) {
                uint64_t rem = u - cur;
                uint64_t old_unrec = hl_ng_atomic_add64(&g_ng_arena_unrec_bytes, rem);
                if (cur == 0ULL) {
                    (void)hl_ng_atomic_add64(&g_ng_arena_unrec_count, 1ULL);
                }
                if (hl_ng_atomic_load32(&g_ng_prof_trace) != 0) {
                    uint64_t old_tot = hl_ng_atomic_load64(&g_ng_arena_rec_bytes) + old_unrec;
                    uint64_t new_tot = old_tot + rem;
                    if (rem >= 65536ULL || (old_tot >> 20) != (new_tot >> 20)) {
                        char sz_s[32];
                        char tot_s[32];
                        hl_ng_fmt_compact_bytes(rem, sz_s, sizeof(sz_s));
                        hl_ng_fmt_compact_bytes(new_tot, tot_s, sizeof(tot_s));
                        fprintf(
                            stderr,
                            "[hl-mem] arena alloc: size=%s total=%s blocks=%" PRIu64 "\n",
                            sz_s,
                            tot_s,
                            hl_ng_atomic_load64(&g_ng_arena_blocks)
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
    uint64_t old_rec = hl_ng_atomic_add64(&g_ng_arena_rec_bytes, b);
    (void)hl_ng_atomic_add64(&g_ng_arena_rec_count, c);
    (void)hl_ng_atomic_add64(&g_ng_arena_unmatched_rec, b);
    if (hl_ng_atomic_load32(&g_ng_prof_trace) != 0 && b > 0) {
        uint64_t old_tot = old_rec + hl_ng_atomic_load64(&g_ng_arena_unrec_bytes);
        uint64_t new_tot = old_tot + b;
        if (b >= 65536ULL || (old_tot >> 20) != (new_tot >> 20)) {
            char sz_s[32];
            char tot_s[32];
            hl_ng_fmt_compact_bytes(b, sz_s, sizeof(sz_s));
            hl_ng_fmt_compact_bytes(new_tot, tot_s, sizeof(tot_s));
            fprintf(
                stderr,
                "[hl-mem] arena alloc: size=%s total=%s blocks=%" PRIu64 "\n",
                sz_s,
                tot_s,
                hl_ng_atomic_load64(&g_ng_arena_blocks)
            );
        }
    }
}

void hl_mem_profile_record_heap_alloc(size_t bytes) {
    uint64_t b = bytes > 0 ? (uint64_t)bytes : 1ULL;
    uint64_t old_b = hl_ng_atomic_add64(&g_ng_heap_bytes, b);
    uint64_t old_c = hl_ng_atomic_add64(&g_ng_heap_count, 1ULL);
    if (hl_ng_atomic_load32(&g_ng_prof_trace) != 0) {
        uint64_t new_b = old_b + b;
        if (b >= 65536ULL || (old_b >> 20) != (new_b >> 20)) {
            char sz_s[32];
            char tot_s[32];
            hl_ng_fmt_compact_bytes(b, sz_s, sizeof(sz_s));
            hl_ng_fmt_compact_bytes(new_b, tot_s, sizeof(tot_s));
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
    (void)hl_ng_atomic_add64(&g_ng_heap_frees, 1ULL);
}

void hl_mem_profile_set_enabled(int32_t enabled) {
    int32_t v = enabled != 0 ? 1 : 0;
    hl_ng_atomic_store32(&g_ng_prof_enabled, v);
    if (v != 0) {
        hl_ng_ensure_atexit();
    }
}

int32_t hl_mem_profile_is_enabled(void) {
    hl_ng_check_mem_env_once();
    return hl_ng_atomic_load32(&g_ng_prof_enabled);
}

void hl_mem_profile_set_trace(int32_t enabled) {
    int32_t v = enabled != 0 ? 1 : 0;
    hl_ng_atomic_store32(&g_ng_prof_trace, v);
    if (v != 0) {
        hl_ng_ensure_atexit();
    }
}

int32_t hl_mem_profile_is_trace(void) {
    hl_ng_check_mem_env_once();
    return hl_ng_atomic_load32(&g_ng_prof_trace);
}

void hl_mem_stats_snapshot(HlMemStats *out) {
    if (!out) return;
    memset(out, 0, sizeof(*out));
    out->arena_alloc_bytes = hl_ng_atomic_load64(&g_ng_arena_rec_bytes) + hl_ng_atomic_load64(&g_ng_arena_unrec_bytes);
    out->arena_alloc_count = hl_ng_atomic_load64(&g_ng_arena_rec_count) + hl_ng_atomic_load64(&g_ng_arena_unrec_count);
    out->arena_blocks_created = hl_ng_atomic_load64(&g_ng_arena_blocks);
    out->heap_alloc_bytes = hl_ng_atomic_load64(&g_ng_heap_bytes);
    out->heap_alloc_count = hl_ng_atomic_load64(&g_ng_heap_count);
    out->heap_free_count = hl_ng_atomic_load64(&g_ng_heap_frees);
}

void hl_mem_stats_reset(void) {
    hl_ng_atomic_store64(&g_ng_arena_rec_bytes, 0ULL);
    hl_ng_atomic_store64(&g_ng_arena_rec_count, 0ULL);
    hl_ng_atomic_store64(&g_ng_arena_unmatched_rec, 0ULL);
    hl_ng_atomic_store64(&g_ng_arena_unrec_bytes, 0ULL);
    hl_ng_atomic_store64(&g_ng_arena_unrec_count, 0ULL);
    hl_ng_atomic_store64(&g_ng_arena_blocks, 0ULL);
    hl_ng_atomic_store64(&g_ng_heap_bytes, 0ULL);
    hl_ng_atomic_store64(&g_ng_heap_count, 0ULL);
    hl_ng_atomic_store64(&g_ng_heap_frees, 0ULL);
}

void hl_mem_profile_dump_stderr(void) {
    HlMemStats st;
    hl_mem_stats_snapshot(&st);
    uint64_t total_b = st.gc_alloc_bytes + st.arena_alloc_bytes + st.heap_alloc_bytes;
    uint64_t live_heap = st.heap_alloc_count > st.heap_free_count ? (st.heap_alloc_count - st.heap_free_count) : 0ULL;

    char gc_pct[16];
    char ar_pct[16];
    char hp_pct[16];
    hl_ng_fmt_pct(st.gc_alloc_bytes, total_b, gc_pct, sizeof(gc_pct));
    hl_ng_fmt_pct(st.arena_alloc_bytes, total_b, ar_pct, sizeof(ar_pct));
    hl_ng_fmt_pct(st.heap_alloc_bytes, total_b, hp_pct, sizeof(hp_pct));

    fprintf(
        stderr,
        "=== H Memory Profile ===\n"
        "  Allocation Share : GC %s | Arena %s | Heap %s (total %" PRIu64 " B)\n"
        "  GC               : alloc 0 B (0 objs, 0.0%%), live 0 B, collections 0\n"
        "  GC Pause         : total 0.00 ms (0 us), max 0.00 ms (0 us), last 0.00 ms (0 us)\n"
        "  Arena            : alloc %" PRIu64 " B (%" PRIu64 " allocs, %s), blocks %" PRIu64 "\n"
        "  Manual Heap      : alloc %" PRIu64 " B (%" PRIu64 " allocs, %s), frees %" PRIu64 ", live_blocks %" PRIu64 "\n",
        gc_pct, ar_pct, hp_pct, total_b,
        st.arena_alloc_bytes, st.arena_alloc_count, ar_pct, st.arena_blocks_created,
        st.heap_alloc_bytes, st.heap_alloc_count, hp_pct, st.heap_free_count, live_heap
    );
}

void *hl_manual_alloc(size_t size) {
    size_t n = size > 0 ? size : 1;
    void *ptr = calloc(1, n);
    if (!ptr) {
        fprintf(stderr, "H runtime panic: out of manual heap memory\n");
        abort();
    }
    hl_mem_profile_record_heap_alloc(n);
    return ptr;
}

void hl_manual_free(void *ptr) {
    if (ptr) {
        hl_mem_profile_record_heap_free();
        free(ptr);
    }
}

static HlArenaBlock *nogc_arena_new_block(HlArenaBlock *prev, size_t cap) {
    if (cap > SIZE_MAX - sizeof(HlArenaBlock)) {
        fprintf(stderr, "H runtime panic: arena allocation size overflow\n");
        abort();
    }
    if (prev && prev->used > 0) {
        size_t u = prev->used;
        prev->used = 0;
        hl_ng_retire_arena_block_bytes(u);
    }
    HlArenaBlock *blk = (HlArenaBlock *)malloc(sizeof(HlArenaBlock) + cap);
    if (!blk) {
        fprintf(stderr, "H runtime panic: out of arena memory\n");
        abort();
    }
    (void)hl_ng_atomic_add64(&g_ng_arena_blocks, 1ULL);
    blk->prev = prev;
    blk->cap = cap;
    blk->used = 0;
    return blk;
}

HlArena *hl_arena_create(size_t initial_cap) {
    size_t cap = initial_cap >= 256 ? initial_cap : 4096;
    HlArena *arena = (HlArena *)malloc(sizeof(HlArena));
    if (!arena) {
        fprintf(stderr, "H runtime panic: out of arena header memory\n");
        abort();
    }
    arena->default_block_size = cap;
    arena->inline_blk = NULL;
    arena->current = nogc_arena_new_block(NULL, cap);
    return arena;
}

void *hl_arena_alloc(HlArena *arena, size_t size, size_t align) {
    if (!arena || !arena->current) {
        fprintf(stderr, "H runtime panic: null arena\n");
        abort();
    }
    const size_t max_pow2 = (SIZE_MAX >> 1) + 1;
    size_t a = align > 0 ? align : 8;
    if (a > max_pow2) {
        fprintf(stderr, "H runtime panic: arena alignment overflow\n");
        abort();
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
        if (sz > SIZE_MAX - a) {
            fprintf(stderr, "H runtime panic: arena allocation size overflow\n");
            abort();
        }
        size_t need = sz + a;
        size_t next_cap = need > def_cap ? need : def_cap;
        if (def_cap <= 524288) {
            arena->default_block_size = def_cap * 2;
        } else if (def_cap < 1048576) {
            arena->default_block_size = 1048576;
        }
        blk = nogc_arena_new_block(blk, next_cap);
        arena->current = blk;
        base_addr = (uintptr_t)blk->data;
        if (base_addr > UINTPTR_MAX - mask) {
            fprintf(stderr, "H runtime panic: arena alignment overflow\n");
            abort();
        }
        aligned_addr = (base_addr + mask) & ~mask;
        aligned = (size_t)(aligned_addr - base_addr);
        if (aligned > blk->cap || sz > blk->cap - aligned) {
            fprintf(stderr, "H runtime panic: arena allocation size overflow\n");
            abort();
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
            hl_ng_retire_arena_block_bytes(u);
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

void hl_panic(const char *msg) {
    (void)fprintf(stderr, "H runtime panic: %s\n", msg ? msg : "unknown error");
    (void)fflush(stderr);
    hl_st_print_stack_trace(0);
    hl_st_prepare_abort();
    abort();
}

void hl_bounds_check(size_t index, size_t len) {
    if (index >= len) {
        (void)fprintf(stderr, "H runtime panic: index %zu out of bounds for length %zu\n", index, len);
        (void)fflush(stderr);
        hl_st_print_stack_trace(0);
        hl_st_prepare_abort();
        abort();
    }
}

void hl_slice_check(size_t start, size_t stop, size_t len) {
    if (start > stop || stop > len) {
        (void)fprintf(stderr, "H runtime panic: slice range %zu..%zu out of bounds for length %zu\n", start, stop, len);
        (void)fflush(stderr);
        hl_st_print_stack_trace(0);
        hl_st_prepare_abort();
        abort();
    }
}
