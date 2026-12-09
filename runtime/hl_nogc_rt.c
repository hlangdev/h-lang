#ifndef _WIN32
#define _POSIX_C_SOURCE 200809L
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
