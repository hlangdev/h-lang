#ifndef HL_STACKTRACE_H
#define HL_STACKTRACE_H

#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#include <windows.h>
#include <stdio.h>
#else
#include <dlfcn.h>
#include <errno.h>
#if defined(__linux__) || defined(__FreeBSD__)
#include <link.h>
#endif
#include <sched.h>
#include <signal.h>
#include <sys/wait.h>
#include <unistd.h>
#if defined(__APPLE__)
#include <unwind.h>
#endif
#endif

static volatile int g_hl_st_panic_active = 0;
static volatile int g_hl_st_in_handler = 0;
static volatile int g_hl_st_enabled_cached = -1;
#ifndef _WIN32
static const char *g_hl_st_cached_tool = NULL;
static int g_hl_st_cached_is_atos = 0;
static volatile int g_hl_st_tool_cached = 0;
static volatile int g_hl_st_addr2line_enabled = -1;
#endif

static inline int hl_st_atomic_load(volatile int *p) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_load_n(p, __ATOMIC_ACQUIRE);
#elif defined(_WIN32)
    return (int)InterlockedCompareExchange((volatile LONG *)p, 0, 0);
#else
    return *p;
#endif
}

static inline void hl_st_atomic_store(volatile int *p, int v) {
#if defined(__GNUC__) || defined(__clang__)
    __atomic_store_n(p, v, __ATOMIC_RELEASE);
#elif defined(_WIN32)
    (void)InterlockedExchange((volatile LONG *)p, (LONG)v);
#else
    *p = v;
#endif
}

static inline int hl_st_atomic_swap(volatile int *p, int v) {
#if defined(__GNUC__) || defined(__clang__)
    return __atomic_exchange_n(p, v, __ATOMIC_SEQ_CST);
#elif defined(_WIN32)
    return (int)InterlockedExchange((volatile LONG *)p, (LONG)v);
#else
    int old = *p;
    *p = v;
    return old;
#endif
}

static inline int hl_st_is_enabled(void) {
    int cached = hl_st_atomic_load(&g_hl_st_enabled_cached);
    if (cached >= 0) {
        return cached;
    }
    const char *v = getenv("HL_BACKTRACE");
    int en = (v && v[0] == '0' && v[1] == '\0') ? 0 : 1;
    hl_st_atomic_store(&g_hl_st_enabled_cached, en);
    return en;
}

static inline void hl_st_prepare_abort(void) {
    hl_st_atomic_store(&g_hl_st_panic_active, 1);
#ifndef _WIN32
    struct sigaction sa;
    memset(&sa, 0, sizeof(sa));
    sa.sa_handler = SIG_DFL;
    sigemptyset(&sa.sa_mask);
    (void)sigaction(SIGABRT, &sa, NULL);
#endif
}

static inline int hl_st_str_starts(const char *s, const char *pfx) {
    if (!s || !pfx) return 0;
    while (*pfx) {
        if (*s++ != *pfx++) return 0;
    }
    return 1;
}

static inline int hl_st_is_internal_sym(const char *name) {
    if (!name) return 0;
    return hl_st_str_starts(name, "hl_st_") ||
           hl_st_str_starts(name, "hl_os_print_stack_trace") ||
           hl_st_str_starts(name, "hl_os_prepare_abort") ||
           hl_st_str_starts(name, "hl_panic") ||
           hl_st_str_starts(name, "hl_bounds_check") ||
           hl_st_str_starts(name, "hl_slice_check") ||
           hl_st_str_starts(name, "hl_runtime__hl_panic") ||
           hl_st_str_starts(name, "hl_runtime__hl_bounds_check") ||
           hl_st_str_starts(name, "hl_runtime__hl_slice_check") ||
           hl_st_str_starts(name, "hl_runtime__hl_write_stderr") ||
           strcmp(name, "abort") == 0 ||
           strcmp(name, "gsignal") == 0 ||
           strcmp(name, "raise") == 0;
}

#ifndef _WIN32

static void hl_st_write_n(const char *s, size_t len) {
    size_t off = 0;
    while (off < len) {
        ssize_t w = write(STDERR_FILENO, s + off, len - off);
        if (w < 0) {
            if (errno == EINTR) continue;
            break;
        }
        if (w == 0) break;
        off += (size_t)w;
    }
}

static void hl_st_write_str(const char *s) {
    if (!s) return;
    hl_st_write_n(s, strlen(s));
}

static size_t hl_st_fmt_u64(uint64_t val, char *buf, size_t cap) {
    if (cap == 0) return 0;
    char tmp[32];
    size_t n = 0;
    if (val == 0) {
        tmp[n++] = '0';
    } else {
        while (val > 0 && n < sizeof(tmp)) {
            tmp[n++] = (char)('0' + (val % 10));
            val /= 10;
        }
    }
    size_t out = 0;
    while (n > 0 && out + 1 < cap) {
        buf[out++] = tmp[--n];
    }
    buf[out] = '\0';
    return out;
}

static size_t hl_st_fmt_hex(uintptr_t val, char *buf, size_t cap) {
    static const char hex[] = "0123456789abcdef";
    if (cap < 3) return 0;
    char tmp[24];
    size_t n = 0;
    if (val == 0) {
        tmp[n++] = '0';
    } else {
        while (val > 0 && n < sizeof(tmp)) {
            tmp[n++] = hex[val & 0xf];
            val >>= 4;
        }
    }
    size_t out = 0;
    buf[out++] = '0';
    buf[out++] = 'x';
    while (n > 0 && out + 1 < cap) {
        buf[out++] = tmp[--n];
    }
    buf[out] = '\0';
    return out;
}

typedef struct {
    uintptr_t pcs[32];
    int count;
} HlStUnwindBuf;

#if defined(__APPLE__)
static _Unwind_Reason_Code hl_st_unwind_cb(struct _Unwind_Context *ctx, void *arg) {
    HlStUnwindBuf *b = (HlStUnwindBuf *)arg;
    uintptr_t ip = (uintptr_t)_Unwind_GetIP(ctx);
    if (ip != 0 && b->count < 32) {
        b->pcs[b->count++] = ip;
    }
    return _URC_NO_REASON;
}

static inline void hl_st_init_unwind(void) {
}

static inline void hl_st_capture_unwind(HlStUnwindBuf *bt, int in_signal_handler) {
    (void)in_signal_handler;
    bt->count = 0;
    _Unwind_Backtrace(hl_st_unwind_cb, bt);
}
#else
struct _Unwind_Context;
typedef int (*HlStUnwindTraceFn)(struct _Unwind_Context *, void *);
typedef int (*HlStUnwindBacktraceFn)(HlStUnwindTraceFn, void *);
typedef uintptr_t (*HlStUnwindGetIPFn)(struct _Unwind_Context *);

static HlStUnwindBacktraceFn g_hl_st_unwind_bt = NULL;
static HlStUnwindGetIPFn g_hl_st_unwind_ip = NULL;
/* 0 = unresolved, 1 = resolving, 2 = resolved */
static volatile int g_hl_st_unwind_state = 0;

static inline int hl_st_atomic_cas(volatile int *p, int expected, int desired) {
#if defined(__GNUC__) || defined(__clang__)
    int e = expected;
    return __atomic_compare_exchange_n(p, &e, desired, 0, __ATOMIC_SEQ_CST, __ATOMIC_SEQ_CST) ? 1 : 0;
#else
    if (*p == expected) {
        *p = desired;
        return 1;
    }
    return 0;
#endif
}

static int hl_st_unwind_cb(struct _Unwind_Context *ctx, void *arg) {
    HlStUnwindBuf *b = (HlStUnwindBuf *)arg;
    HlStUnwindGetIPFn get_ip = g_hl_st_unwind_ip;
    if (!get_ip) return 5;
    uintptr_t ip = get_ip(ctx);
    if (ip != 0 && b->count < 32) {
        b->pcs[b->count++] = ip;
    }
    return 0;
}

static inline void hl_st_init_unwind(void) {
    if (hl_st_atomic_load(&g_hl_st_unwind_state) == 2) {
        return;
    }
    if (!hl_st_atomic_cas(&g_hl_st_unwind_state, 0, 1)) {
        while (hl_st_atomic_load(&g_hl_st_unwind_state) == 1) {
            (void)sched_yield();
        }
        return;
    }
    void *bt_sym = dlsym(RTLD_DEFAULT, "_Unwind_Backtrace");
    void *ip_sym = dlsym(RTLD_DEFAULT, "_Unwind_GetIP");
    if (!bt_sym || !ip_sym) {
        bt_sym = NULL;
        ip_sym = NULL;
        void *h = dlopen("libgcc_s.so.1", RTLD_NOW | RTLD_LOCAL);
        if (!h) {
            h = dlopen("libgcc_s.so.1", RTLD_LAZY | RTLD_LOCAL);
        }
        if (!h) {
            h = dlopen("libgcc_s.so", RTLD_NOW | RTLD_LOCAL);
        }
        if (!h) {
            h = dlopen("libgcc_s.so", RTLD_LAZY | RTLD_LOCAL);
        }
        if (h) {
            void *h_bt = dlsym(h, "_Unwind_Backtrace");
            void *h_ip = dlsym(h, "_Unwind_GetIP");
            if (h_bt && h_ip) {
                bt_sym = h_bt;
                ip_sym = h_ip;
            }
        }
    }
    HlStUnwindBacktraceFn fn_bt = NULL;
    HlStUnwindGetIPFn fn_ip = NULL;
    if (bt_sym && ip_sym) {
        memcpy(&fn_bt, &bt_sym, sizeof(fn_bt));
        memcpy(&fn_ip, &ip_sym, sizeof(fn_ip));
    }
    g_hl_st_unwind_bt = fn_bt;
    g_hl_st_unwind_ip = fn_ip;
#if defined(__GNUC__) || defined(__clang__)
    __atomic_signal_fence(__ATOMIC_RELEASE);
#endif
    hl_st_atomic_store(&g_hl_st_unwind_state, 2);
}

static inline void hl_st_capture_unwind(HlStUnwindBuf *bt, int in_signal_handler) {
    bt->count = 0;
    if (!in_signal_handler && hl_st_atomic_load(&g_hl_st_unwind_state) != 2) {
        hl_st_init_unwind();
    }
    if (hl_st_atomic_load(&g_hl_st_unwind_state) != 2) {
        return;
    }
#if defined(__GNUC__) || defined(__clang__)
    __atomic_signal_fence(__ATOMIC_ACQUIRE);
#endif
    HlStUnwindBacktraceFn fn_bt = g_hl_st_unwind_bt;
    HlStUnwindGetIPFn fn_ip = g_hl_st_unwind_ip;
    if (fn_bt && fn_ip) {
        (void)fn_bt(hl_st_unwind_cb, bt);
    }
}
#endif

#if defined(__linux__) || defined(__FreeBSD__)
typedef struct {
    uintptr_t probe;
    uintptr_t bias;
    int found;
} HlStPhdrQuery;

static int hl_st_phdr_cb(struct dl_phdr_info *info, size_t size, void *data) {
    (void)size;
    HlStPhdrQuery *q = (HlStPhdrQuery *)data;
    for (int i = 0; i < info->dlpi_phnum; i++) {
        if (info->dlpi_phdr[i].p_type != PT_LOAD) continue;
        uintptr_t start = (uintptr_t)info->dlpi_addr + (uintptr_t)info->dlpi_phdr[i].p_vaddr;
        uintptr_t end = start + (uintptr_t)info->dlpi_phdr[i].p_memsz;
        if (q->probe >= start && q->probe < end) {
            q->bias = (uintptr_t)info->dlpi_addr;
            q->found = 1;
            return 1;
        }
    }
    return 0;
}
#endif

static uintptr_t hl_st_load_bias(uintptr_t probe, const void *fbase) {
#if defined(__linux__) || defined(__FreeBSD__)
    HlStPhdrQuery q;
    q.probe = probe;
    q.bias = 0;
    q.found = 0;
    (void)dl_iterate_phdr(hl_st_phdr_cb, &q);
    if (q.found) return q.bias;
#else
    (void)probe;
#endif
    return (uintptr_t)fbase;
}

static inline void hl_st_reset_sig_dfl(int sig) {
    struct sigaction sa;
    memset(&sa, 0, sizeof(sa));
    sa.sa_handler = SIG_DFL;
    sigemptyset(&sa.sa_mask);
    (void)sigaction(sig, &sa, NULL);
}

static inline int hl_st_is_addr2line_enabled(int in_signal_handler) {
    int cached = hl_st_atomic_load(&g_hl_st_addr2line_enabled);
    if (cached >= 0) {
        return cached;
    }
    if (in_signal_handler) {
        return 1;
    }
    const char *dis = getenv("HL_BACKTRACE_ADDR2LINE");
    int en = (dis && dis[0] == '0' && dis[1] == '\0') ? 0 : 1;
    hl_st_atomic_store(&g_hl_st_addr2line_enabled, en);
    return en;
}

static const char *hl_st_find_symbolizer(int *out_is_atos, int in_signal_handler) {
    if (hl_st_atomic_load(&g_hl_st_tool_cached) != 0) {
        *out_is_atos = g_hl_st_cached_is_atos;
        return g_hl_st_cached_tool;
    }
    *out_is_atos = 0;
    const char *tool = NULL;
    if (hl_st_is_addr2line_enabled(in_signal_handler)) {
#ifdef __APPLE__
        if (access("/usr/bin/atos", X_OK) == 0) {
            *out_is_atos = 1;
            tool = "/usr/bin/atos";
        }
#else
        if (access("/usr/bin/addr2line", X_OK) == 0) {
            tool = "/usr/bin/addr2line";
        } else if (access("/usr/local/bin/addr2line", X_OK) == 0) {
            tool = "/usr/local/bin/addr2line";
        }
#endif
    }
    if (!in_signal_handler) {
        g_hl_st_cached_is_atos = *out_is_atos;
        g_hl_st_cached_tool = tool;
        hl_st_atomic_store(&g_hl_st_tool_cached, 1);
    }
    return tool;
}

typedef struct {
    char fn[128];
    char loc[256];
} HlStResolvedLine;

static void hl_st_batch_symbolize(
    const char *tool,
    int is_atos,
    const char *obj_path,
    uintptr_t bias,
    const uintptr_t *probes,
    int count,
    HlStResolvedLine *out
) {
    for (int i = 0; i < count; i++) {
        out[i].fn[0] = '\0';
        out[i].loc[0] = '\0';
    }
    if (!tool || !obj_path || count <= 0 || count > 24) return;

    char addrs[24][24];
    char bias_hex[24];
    char *argv[32];
    int argc = 0;
    argv[argc++] = (char *)tool;
    if (is_atos) {
        argv[argc++] = "-o";
        argv[argc++] = (char *)obj_path;
        argv[argc++] = "-l";
        (void)hl_st_fmt_hex(bias, bias_hex, sizeof(bias_hex));
        argv[argc++] = bias_hex;
        for (int i = 0; i < count; i++) {
            (void)hl_st_fmt_hex(probes[i], addrs[i], sizeof(addrs[i]));
            argv[argc++] = addrs[i];
        }
    } else {
        argv[argc++] = "-f";
        argv[argc++] = "-e";
        argv[argc++] = (char *)obj_path;
        for (int i = 0; i < count; i++) {
            uintptr_t rel = (probes[i] >= bias) ? (probes[i] - bias) : probes[i];
            (void)hl_st_fmt_hex(rel, addrs[i], sizeof(addrs[i]));
            argv[argc++] = addrs[i];
        }
    }
    argv[argc] = NULL;

    int pfd[2];
    if (pipe(pfd) != 0) return;

    pid_t pid = fork();
    if (pid < 0) {
        close(pfd[0]);
        close(pfd[1]);
        return;
    }
    if (pid == 0) {
        close(pfd[0]);
        if (pfd[1] != STDOUT_FILENO) {
            (void)dup2(pfd[1], STDOUT_FILENO);
            close(pfd[1]);
        }
        (void)close(STDIN_FILENO);
        (void)close(STDERR_FILENO);
        execv(tool, argv);
        _exit(127);
    }

    close(pfd[1]);
    char raw[16384];
    size_t total = 0;
    while (total + 1 < sizeof(raw)) {
        ssize_t r = read(pfd[0], raw + total, sizeof(raw) - 1 - total);
        if (r < 0) {
            if (errno == EINTR) continue;
            break;
        }
        if (r == 0) break;
        total += (size_t)r;
    }
    close(pfd[0]);
    int st = 0;
    while (waitpid(pid, &st, 0) < 0 && errno == EINTR) {}
    if (!WIFEXITED(st) || WEXITSTATUS(st) != 0) return;
    raw[total] = '\0';

    size_t pos = 0;
    for (int i = 0; i < count && pos < total; i++) {
        if (is_atos) {
            size_t ls = pos;
            while (pos < total && raw[pos] != '\n' && raw[pos] != '\r') pos++;
            size_t ll = pos - ls;
            while (pos < total && (raw[pos] == '\n' || raw[pos] == '\r')) pos++;
            if (ll > 0) {
                if (ll >= sizeof(out[i].fn)) ll = sizeof(out[i].fn) - 1;
                memcpy(out[i].fn, raw + ls, ll);
                out[i].fn[ll] = '\0';
            }
        } else {
            size_t s1 = pos;
            while (pos < total && raw[pos] != '\n' && raw[pos] != '\r') pos++;
            size_t l1 = pos - s1;
            while (pos < total && (raw[pos] == '\n' || raw[pos] == '\r')) pos++;
            size_t s2 = pos;
            while (pos < total && raw[pos] != '\n' && raw[pos] != '\r') pos++;
            size_t l2 = pos - s2;
            while (pos < total && (raw[pos] == '\n' || raw[pos] == '\r')) pos++;
            if (l1 > 0) {
                if (l1 >= sizeof(out[i].fn)) l1 = sizeof(out[i].fn) - 1;
                memcpy(out[i].fn, raw + s1, l1);
                out[i].fn[l1] = '\0';
            }
            if (l2 > 0) {
                if (l2 >= sizeof(out[i].loc)) l2 = sizeof(out[i].loc) - 1;
                memcpy(out[i].loc, raw + s2, l2);
                out[i].loc[l2] = '\0';
            }
        }
    }
}

static inline void hl_st_print_stack_trace_impl(int skip_frames, int allow_symbolizer, int in_signal_handler) {
    if (in_signal_handler) {
        if (hl_st_atomic_load(&g_hl_st_enabled_cached) == 0) return;
    } else if (!hl_st_is_enabled()) {
        return;
    }

    HlStUnwindBuf bt;
    hl_st_capture_unwind(&bt, in_signal_handler);
    if (bt.count <= 0) return;

    Dl_info infos[32];
    int has_info[32];
    uintptr_t biases[32];
    uintptr_t probes[32];

    for (int i = 0; i < bt.count; i++) {
        uintptr_t p = bt.pcs[i] > 0 ? (bt.pcs[i] - 1) : bt.pcs[i];
        probes[i] = p;
        memset(&infos[i], 0, sizeof(infos[i]));
        has_info[i] = dladdr((void *)p, &infos[i]) != 0 ? 1 : 0;
        biases[i] = has_info[i] ? hl_st_load_bias(p, infos[i].dli_fbase) : 0;
    }

    int is_atos = 0;
    const char *tool = allow_symbolizer ? hl_st_find_symbolizer(&is_atos, in_signal_handler) : NULL;
    HlStResolvedLine resolved[32];
    memset(resolved, 0, sizeof(resolved));

    if (tool != NULL) {
        const char *main_obj = NULL;
        uintptr_t main_bias = 0;
        int batch_idx[24];
        uintptr_t batch_probes[24];
        int batch_n = 0;
        for (int i = 0; i < bt.count; i++) {
            if (!has_info[i] || !infos[i].dli_fname) continue;
            if (infos[i].dli_sname && hl_st_is_internal_sym(infos[i].dli_sname)) continue;
            if (!main_obj) {
                main_obj = infos[i].dli_fname;
                main_bias = biases[i];
            }
            if (strcmp(infos[i].dli_fname, main_obj) == 0 && batch_n < 24) {
                batch_idx[batch_n] = i;
                batch_probes[batch_n] = probes[i];
                batch_n++;
            }
        }
        if (main_obj && batch_n > 0) {
            HlStResolvedLine b_out[24];
            hl_st_batch_symbolize(tool, is_atos, main_obj, main_bias, batch_probes, batch_n, b_out);
            for (int k = 0; k < batch_n; k++) {
                resolved[batch_idx[k]] = b_out[k];
            }
        }
    }

    hl_st_write_str("stack backtrace:\n");
    int printed = 0;
    int skipped = 0;
    for (int i = 0; i < bt.count; i++) {
        const char *dl_sym = (has_info[i] && infos[i].dli_sname) ? infos[i].dli_sname : NULL;
        const char *res_fn = (resolved[i].fn[0] != '\0' && strcmp(resolved[i].fn, "??") != 0) ? resolved[i].fn : NULL;
        const char *fn = res_fn ? res_fn : dl_sym;
        if (hl_st_is_internal_sym(fn)) continue;
        if (skipped < skip_frames) {
            skipped++;
            continue;
        }
        if (printed > 0 && fn && (hl_st_str_starts(fn, "__libc_start") || strcmp(fn, "_start") == 0)) {
            break;
        }

        char idx_buf[16];
        char hex_buf[24];
        (void)hl_st_fmt_u64((uint64_t)printed, idx_buf, sizeof(idx_buf));
        hl_st_write_str("  #");
        hl_st_write_str(idx_buf);
        hl_st_write_str("  ");

        const char *loc = resolved[i].loc;
        const char *colon = (loc[0] != '\0') ? strrchr(loc, ':') : NULL;
        int has_loc = (loc[0] != '\0' &&
                       colon != NULL &&
                       colon != loc &&
                       strncmp(loc, "??:", 3) != 0 &&
                       strcmp(colon, ":0") != 0 &&
                       strcmp(colon, ":?") != 0);
        if (fn && has_loc) {
            hl_st_write_str(fn);
            hl_st_write_str(" at ");
            hl_st_write_str(loc);
        } else if (fn) {
            hl_st_write_str(fn);
            if (has_info[i] && infos[i].dli_saddr && probes[i] >= (uintptr_t)infos[i].dli_saddr) {
                (void)hl_st_fmt_hex(probes[i] - (uintptr_t)infos[i].dli_saddr, hex_buf, sizeof(hex_buf));
                hl_st_write_str("+");
                hl_st_write_str(hex_buf);
            }
            if (has_info[i] && infos[i].dli_fname) {
                hl_st_write_str(" (");
                hl_st_write_str(infos[i].dli_fname);
                hl_st_write_str(")");
            }
        } else {
            (void)hl_st_fmt_hex(bt.pcs[i], hex_buf, sizeof(hex_buf));
            hl_st_write_str(hex_buf);
            if (has_info[i] && infos[i].dli_fname) {
                uintptr_t rel = (probes[i] >= biases[i]) ? (probes[i] - biases[i]) : probes[i];
                (void)hl_st_fmt_hex(rel, hex_buf, sizeof(hex_buf));
                hl_st_write_str(" (");
                hl_st_write_str(infos[i].dli_fname);
                hl_st_write_str("+");
                hl_st_write_str(hex_buf);
                hl_st_write_str(")");
            }
        }
        hl_st_write_n("\n", 1);
        printed++;
        if (fn && strcmp(fn, "main") == 0) {
            break;
        }
    }
}

static inline void hl_st_print_stack_trace(int skip_frames) {
    hl_st_print_stack_trace_impl(skip_frames, 1, 0);
}

static const char *hl_st_sig_name(int sig) {
    switch (sig) {
    case SIGSEGV: return "SIGSEGV";
    case SIGABRT: return "SIGABRT";
    case SIGFPE: return "SIGFPE";
    case SIGILL: return "SIGILL";
#ifdef SIGBUS
    case SIGBUS: return "SIGBUS";
#endif
    default: return "SIGNAL";
    }
}

static void hl_st_sig_handler(int sig) {
    if (sig == SIGABRT && hl_st_atomic_load(&g_hl_st_panic_active) != 0) {
        hl_st_reset_sig_dfl(sig);
        raise(sig);
        _exit(128 + sig);
    }
    if (hl_st_atomic_swap(&g_hl_st_in_handler, 1) != 0) {
        hl_st_reset_sig_dfl(sig);
        raise(sig);
        _exit(128 + sig);
    }
    char sig_buf[16];
    (void)hl_st_fmt_u64((uint64_t)(sig > 0 ? sig : 0), sig_buf, sizeof(sig_buf));
    hl_st_write_str("H runtime crash: signal ");
    hl_st_write_str(sig_buf);
    hl_st_write_str(" (");
    hl_st_write_str(hl_st_sig_name(sig));
    hl_st_write_str(")\n");
    hl_st_print_stack_trace_impl(0, 1, 1);
    hl_st_reset_sig_dfl(sig);
    raise(sig);
    _exit(128 + sig);
}

static inline void hl_st_install_crash_handler(void) {
    if (!hl_st_is_enabled()) return;
    static volatile int installed = 0;
    if (hl_st_atomic_swap(&installed, 1) != 0) return;

    (void)hl_st_is_addr2line_enabled(0);
    hl_st_init_unwind();

    struct sigaction sa;
    memset(&sa, 0, sizeof(sa));
    sa.sa_handler = hl_st_sig_handler;
    sigemptyset(&sa.sa_mask);
    sa.sa_flags = SA_RESETHAND;
    (void)sigaction(SIGSEGV, &sa, NULL);
    (void)sigaction(SIGABRT, &sa, NULL);
    (void)sigaction(SIGFPE, &sa, NULL);
    (void)sigaction(SIGILL, &sa, NULL);
#ifdef SIGBUS
    (void)sigaction(SIGBUS, &sa, NULL);
#endif
}

#else

typedef USHORT (WINAPI *HlRtlCaptureFn)(ULONG, ULONG, PVOID *, PULONG);
typedef BOOL (WINAPI *HlSymInitFn)(HANDLE, PCSTR, BOOL);
typedef BOOL (WINAPI *HlSymCleanupFn)(HANDLE);
typedef DWORD (WINAPI *HlSymSetOptFn)(DWORD);

typedef struct {
    ULONG SizeOfStruct;
    ULONG TypeIndex;
    ULONG64 Reserved[2];
    ULONG Index;
    ULONG Size;
    ULONG64 ModBase;
    ULONG Flags;
    ULONG64 Value;
    ULONG64 Address;
    ULONG Register;
    ULONG Scope;
    ULONG Tag;
    ULONG NameLen;
    ULONG MaxNameLen;
    CHAR Name[256];
} HlSymInfo;

typedef struct {
    DWORD SizeOfStruct;
    PVOID Key;
    DWORD LineNumber;
    PCHAR FileName;
    DWORD64 Address;
} HlLineInfo64;

typedef BOOL (WINAPI *HlSymFromAddrFn)(HANDLE, DWORD64, PDWORD64, HlSymInfo *);
typedef BOOL (WINAPI *HlSymGetLineFn)(HANDLE, DWORD64, PDWORD, HlLineInfo64 *);

static inline void hl_st_print_stack_trace(int skip_frames) {
    if (!hl_st_is_enabled()) return;
    HMODULE k32 = GetModuleHandleW(L"kernel32.dll");
    if (!k32) return;
    FARPROC cap_fp = GetProcAddress(k32, "RtlCaptureStackBackTrace");
    if (!cap_fp) return;
    HlRtlCaptureFn cap_fn = NULL;
    memcpy(&cap_fn, &cap_fp, sizeof(cap_fn));

    void *frames[32];
    USHORT n = cap_fn(0, 32, frames, NULL);
    if (n == 0) return;

    HMODULE dbg = LoadLibraryW(L"dbghelp.dll");
    HlSymInitFn sym_init = NULL;
    HlSymCleanupFn sym_clean = NULL;
    HlSymSetOptFn sym_opt = NULL;
    HlSymFromAddrFn sym_from_addr = NULL;
    HlSymGetLineFn sym_get_line = NULL;
    HANDLE proc = GetCurrentProcess();
    int syms_ready = 0;

    if (dbg) {
        FARPROC f1 = GetProcAddress(dbg, "SymInitialize");
        FARPROC f2 = GetProcAddress(dbg, "SymCleanup");
        FARPROC f3 = GetProcAddress(dbg, "SymSetOptions");
        FARPROC f4 = GetProcAddress(dbg, "SymFromAddr");
        FARPROC f5 = GetProcAddress(dbg, "SymGetLineFromAddr64");
        if (f1 && f4) {
            memcpy(&sym_init, &f1, sizeof(sym_init));
            if (f2) memcpy(&sym_clean, &f2, sizeof(sym_clean));
            if (f3) memcpy(&sym_opt, &f3, sizeof(sym_opt));
            memcpy(&sym_from_addr, &f4, sizeof(sym_from_addr));
            if (f5) memcpy(&sym_get_line, &f5, sizeof(sym_get_line));
            if (sym_opt) (void)sym_opt(0x00000010u | 0x00000002u);
            if (sym_init(proc, NULL, TRUE)) syms_ready = 1;
        }
    }

    (void)fputs("stack backtrace:\n", stderr);
    int printed = 0;
    int skipped = 0;
    for (USHORT i = 0; i < n; i++) {
        DWORD64 addr = (DWORD64)(uintptr_t)frames[i];
        DWORD64 probe = addr > 0 ? (addr - 1) : addr;
        HlSymInfo si;
        memset(&si, 0, sizeof(si));
        /* Windows SYMBOL_INFO is 88 bytes (Name[1] at offset 84, 8-byte aligned). */
        si.SizeOfStruct = 88u;
        si.MaxNameLen = (ULONG)sizeof(si.Name);
        DWORD64 disp = 0;
        int has_sym = syms_ready && sym_from_addr(proc, probe, &disp, &si);
        if (has_sym && hl_st_is_internal_sym(si.Name)) continue;
        if (skipped < skip_frames) {
            skipped++;
            continue;
        }
        HlLineInfo64 li;
        memset(&li, 0, sizeof(li));
        li.SizeOfStruct = (DWORD)sizeof(li);
        DWORD ldisp = 0;
        int has_line = (syms_ready && sym_get_line) ? (sym_get_line(proc, probe, &ldisp, &li) ? 1 : 0) : 0;
        if (has_sym && has_line && li.FileName) {
            (void)fprintf(stderr, "  #%d  %s at %s:%lu\n", printed, si.Name, li.FileName, (unsigned long)li.LineNumber);
        } else if (has_sym) {
            (void)fprintf(stderr, "  #%d  %s+0x%llx\n", printed, si.Name, (unsigned long long)disp);
        } else {
            (void)fprintf(stderr, "  #%d  0x%llx\n", printed, (unsigned long long)addr);
        }
        printed++;
        if (has_sym && strcmp(si.Name, "main") == 0) break;
    }

    if (syms_ready && sym_clean) (void)sym_clean(proc);
    if (dbg) (void)FreeLibrary(dbg);
    (void)fflush(stderr);
}

static LONG WINAPI hl_st_win_crash_filter(EXCEPTION_POINTERS *ep) {
    if (hl_st_atomic_swap(&g_hl_st_in_handler, 1) != 0) {
        return EXCEPTION_CONTINUE_SEARCH;
    }
    DWORD code = (ep && ep->ExceptionRecord) ? ep->ExceptionRecord->ExceptionCode : 0;
    const char *label = "EXCEPTION";
    if (code == EXCEPTION_ACCESS_VIOLATION) label = "EXCEPTION_ACCESS_VIOLATION";
    else if (code == EXCEPTION_INT_DIVIDE_BY_ZERO) label = "EXCEPTION_INT_DIVIDE_BY_ZERO";
    else if (code == EXCEPTION_ILLEGAL_INSTRUCTION) label = "EXCEPTION_ILLEGAL_INSTRUCTION";
    else if (code == EXCEPTION_STACK_OVERFLOW) label = "EXCEPTION_STACK_OVERFLOW";
    (void)fprintf(stderr, "H runtime crash: 0x%08lx (%s)\n", (unsigned long)code, label);
    hl_st_print_stack_trace(0);
    return EXCEPTION_CONTINUE_SEARCH;
}

static inline void hl_st_install_crash_handler(void) {
    if (!hl_st_is_enabled()) return;
    static volatile int installed = 0;
    if (hl_st_atomic_swap(&installed, 1) != 0) return;
    (void)SetUnhandledExceptionFilter(hl_st_win_crash_filter);
}

#endif

#endif
