#ifndef _WIN32
#if defined(__APPLE__)
#ifndef _DARWIN_C_SOURCE
#define _DARWIN_C_SOURCE
#endif
#else
#define _POSIX_C_SOURCE 200809L
#endif
#endif

#include "hl_runtime.h"

#include <stdio.h>
#include <stdlib.h>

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

void hl_nogc_set_args(int32_t argc, char **argv) {
    g_nogc_argc = argc;
    g_nogc_argv = argv;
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
    if (!QueryPerformanceFrequency(&freq) || !QueryPerformanceCounter(&counter) || freq.QuadPart <= 0) {
        return 0;
    }
    int64_t sec = counter.QuadPart / freq.QuadPart;
    int64_t rem = counter.QuadPart % freq.QuadPart;
    return sec * 1000000000LL + (rem * 1000000000LL) / freq.QuadPart;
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
    req.tv_sec = (time_t)(ms / 1000);
    req.tv_nsec = (long)((ms % 1000) * 1000000L);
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
