#ifndef _CRT_SECURE_NO_WARNINGS
#define _CRT_SECURE_NO_WARNINGS
#endif
#ifndef _WIN32_WINNT
#define _WIN32_WINNT 0x0602
#endif
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif

#include <winsock2.h>
#include <ws2tcpip.h>
#include <windows.h>
#include <winioctl.h>

#include "hl_runtime.h"

#include <ctype.h>
#include <errno.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* ---------- Files, Directories & Metadata ---------- */

static wchar_t *hl_win_utf8_to_wide(const char *s);

int32_t hl_run_cmd(const char *cmd) {
    if (!cmd) return -1;
    return (int32_t)system(cmd);
}

int32_t hl_file_exists(const char *path) {
    if (!path || path[0] == '\0') return 0;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return 0;
    DWORD attrs = GetFileAttributesW(wp);
    free(wp);
    return attrs != INVALID_FILE_ATTRIBUTES ? 1 : 0;
}

static int hl_has_exec_ext(const char *path) {
    const char *dot = strrchr(path, '.');
    if (!dot) return 0;
    const char *slash1 = strrchr(path, '/');
    const char *slash2 = strrchr(path, '\\');
    if ((slash1 && dot < slash1) || (slash2 && dot < slash2)) return 0;
    char ext[8];
    size_t i = 0;
    while (dot[i] != '\0' && i + 1 < sizeof(ext)) {
        ext[i] = (char)tolower((unsigned char)dot[i]);
        i++;
    }
    ext[i] = '\0';
    return strcmp(ext, ".exe") == 0 ||
           strcmp(ext, ".bat") == 0 ||
           strcmp(ext, ".cmd") == 0 ||
           strcmp(ext, ".com") == 0;
}

static int hl_has_non_exec_pe_ext(const char *path) {
    const char *dot = strrchr(path, '.');
    if (!dot) return 0;
    const char *slash1 = strrchr(path, '/');
    const char *slash2 = strrchr(path, '\\');
    if ((slash1 && dot < slash1) || (slash2 && dot < slash2)) return 0;
    char ext[8];
    size_t i = 0;
    while (dot[i] != '\0' && i + 1 < sizeof(ext)) {
        ext[i] = (char)tolower((unsigned char)dot[i]);
        i++;
    }
    ext[i] = '\0';
    return strcmp(ext, ".dll") == 0 ||
           strcmp(ext, ".sys") == 0 ||
           strcmp(ext, ".drv") == 0 ||
           strcmp(ext, ".ocx") == 0 ||
           strcmp(ext, ".cpl") == 0;
}

int32_t hl_is_executable(const char *path) {
    if (!path || path[0] == '\0') return 0;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return 0;
    DWORD attrs = GetFileAttributesW(wp);
    if (attrs == INVALID_FILE_ATTRIBUTES || (attrs & FILE_ATTRIBUTE_DIRECTORY) != 0) {
        free(wp);
        return 0;
    }
    if (hl_has_non_exec_pe_ext(path)) {
        free(wp);
        return 0;
    }
    if (hl_has_exec_ext(path)) {
        free(wp);
        return 1;
    }

    FILE *f = _wfopen(wp, L"rb");
    free(wp);
    if (!f) return 0;
    unsigned char dos[64];
    size_t got = fread(dos, 1, sizeof(dos), f);
    if (got < 64 || dos[0] != 'M' || dos[1] != 'Z') {
        fclose(f);
        return 0;
    }
    uint32_t pe_off = (uint32_t)dos[60] | ((uint32_t)dos[61] << 8) |
                      ((uint32_t)dos[62] << 16) | ((uint32_t)dos[63] << 24);
    if (pe_off < 64 || pe_off > 65536 || fseek(f, (long)pe_off, SEEK_SET) != 0) {
        fclose(f);
        return 0;
    }
    unsigned char pe[24];
    got = fread(pe, 1, sizeof(pe), f);
    fclose(f);
    if (got < 24 || pe[0] != 'P' || pe[1] != 'E' || pe[2] != 0 || pe[3] != 0) {
        return 0;
    }
    uint16_t chars = (uint16_t)pe[22] | ((uint16_t)pe[23] << 8);
    return (chars & 0x2000) == 0 ? 1 : 0;
}

int32_t hl_path_kind(const char *path) {
    if (!path || path[0] == '\0') return 0;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return 0;
    DWORD attrs = GetFileAttributesW(wp);
    free(wp);
    if (attrs == INVALID_FILE_ATTRIBUTES) return 0;
    if ((attrs & FILE_ATTRIBUTE_DIRECTORY) != 0) return 2;
    if ((attrs & FILE_ATTRIBUTE_DEVICE) != 0) return 4;
    return 1;
}

int32_t hl_lpath_kind(const char *path) {
    if (!path || path[0] == '\0') return 0;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return 0;
    DWORD attrs = GetFileAttributesW(wp);
    free(wp);
    if (attrs == INVALID_FILE_ATTRIBUTES) return 0;
    if ((attrs & FILE_ATTRIBUTE_REPARSE_POINT) != 0) return 3;
    if ((attrs & FILE_ATTRIBUTE_DIRECTORY) != 0) return 2;
    if ((attrs & FILE_ATTRIBUTE_DEVICE) != 0) return 4;
    return 1;
}

int64_t hl_file_size(const char *path) {
    if (!path || path[0] == '\0') return -1;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -1;
    WIN32_FILE_ATTRIBUTE_DATA fad;
    BOOL ok = GetFileAttributesExW(wp, GetFileExInfoStandard, &fad);
    free(wp);
    if (!ok) {
        return -1;
    }
    uint64_t sz = ((uint64_t)fad.nFileSizeHigh << 32) | (uint64_t)fad.nFileSizeLow;
    return sz > (uint64_t)INT64_MAX ? -1 : (int64_t)sz;
}

int32_t hl_mkdir(const char *path, int32_t mode) {
    (void)mode;
    if (!path || path[0] == '\0') return -1;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -1;
    BOOL ok = CreateDirectoryW(wp, NULL);
    free(wp);
    return ok ? 0 : -1;
}

const char **hl_list_dir(const char *path, uint8_t **out_kinds, size_t *out_count) {
    if (!path || path[0] == '\0') return NULL;
    wchar_t *wdir = hl_win_utf8_to_wide(path);
    if (!wdir) return NULL;
    DWORD attrs = GetFileAttributesW(wdir);
    if (attrs == INVALID_FILE_ATTRIBUTES || (attrs & FILE_ATTRIBUTE_DIRECTORY) == 0) {
        free(wdir);
        return NULL;
    }

    size_t wlen = wcslen(wdir);
    wchar_t *wpat = (wchar_t *)malloc((wlen + 4) * sizeof(wchar_t));
    if (!wpat) {
        free(wdir);
        return NULL;
    }
    memcpy(wpat, wdir, wlen * sizeof(wchar_t));
    free(wdir);
    size_t pos = wlen;
    if (pos > 0 && wpat[pos - 1] != L'\\' && wpat[pos - 1] != L'/') {
        wpat[pos++] = L'\\';
    }
    wpat[pos++] = L'*';
    wpat[pos] = L'\0';

    size_t cap = 16;
    size_t count = 0;
    const char **names = (const char **)hl_gc_alloc(cap * sizeof(const char *));
    uint8_t *kinds = (uint8_t *)hl_gc_alloc_atomic(cap);

    WIN32_FIND_DATAW fd;
    HANDLE h = FindFirstFileW(wpat, &fd);
    free(wpat);

    if (h == INVALID_HANDLE_VALUE) {
        if (GetLastError() == ERROR_FILE_NOT_FOUND) {
            if (out_kinds) *out_kinds = kinds;
            if (out_count) *out_count = 0;
            return names;
        }
        return NULL;
    }

    do {
        const wchar_t *wnm = fd.cFileName;
        if (wnm[0] == L'.' && (wnm[1] == L'\0' || (wnm[1] == L'.' && wnm[2] == L'\0'))) {
            continue;
        }
        int need = WideCharToMultiByte(CP_UTF8, 0, wnm, -1, NULL, 0, NULL, NULL);
        if (need <= 1) continue;
        char *u8 = (char *)malloc((size_t)need);
        if (!u8) continue;
        int wrote = WideCharToMultiByte(CP_UTF8, 0, wnm, -1, u8, need, NULL, NULL);
        if (wrote <= 1) {
            free(u8);
            continue;
        }
        uint8_t k = 1;
        if ((fd.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT) != 0) {
            k = 3;
        } else if ((fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) != 0) {
            k = 2;
        } else if ((fd.dwFileAttributes & FILE_ATTRIBUTE_DEVICE) != 0) {
            k = 4;
        }

        if (count >= cap) {
            size_t new_cap = cap * 2;
            const char **new_names = (const char **)hl_gc_alloc(new_cap * sizeof(const char *));
            uint8_t *new_kinds = (uint8_t *)hl_gc_alloc_atomic(new_cap);
            memcpy(new_names, names, count * sizeof(const char *));
            memcpy(new_kinds, kinds, count);
            names = new_names;
            kinds = new_kinds;
            cap = new_cap;
        }
        names[count] = hl_str_from_bytes(u8, (size_t)(wrote - 1));
        free(u8);
        kinds[count] = k;
        count += 1;
    } while (FindNextFileW(h, &fd));

    FindClose(h);
    if (out_kinds) *out_kinds = kinds;
    if (out_count) *out_count = count;
    return names;
}

/* ---------- Shell-Free Process Execution & Dual-Pipe Capture ---------- */

typedef struct HlByteBuf {
    uint8_t *data;
    size_t len;
    size_t cap;
} HlByteBuf;

static int hl_buf_append(HlByteBuf *b, const uint8_t *src, size_t n) {
    if (n == 0) return 0;
    if (n > SIZE_MAX - b->len) return -1;
    size_t need = b->len + n;
    if (need > b->cap) {
        size_t new_cap = b->cap == 0 ? 4096 : b->cap;
        while (new_cap < need) {
            if (new_cap > SIZE_MAX / 2) {
                new_cap = need;
                break;
            }
            new_cap *= 2;
        }
        uint8_t *nd = (uint8_t *)realloc(b->data, new_cap);
        if (!nd) return -1;
        b->data = nd;
        b->cap = new_cap;
    }
    memcpy(b->data + b->len, src, n);
    b->len += n;
    return 0;
}

static int hl_buf_push_ch(HlByteBuf *b, char c) {
    uint8_t u = (uint8_t)c;
    return hl_buf_append(b, &u, 1);
}

static int hl_append_win_arg(HlByteBuf *b, const char *arg, int normalize_slashes) {
    if (!arg) arg = "";
    size_t len = strlen(arg);
    int needs_quote = (len == 0);
    for (size_t i = 0; i < len; i++) {
        char c = arg[i];
        if (c == ' ' || c == '\t' || c == '"' || c == '\n' || c == '\r' ||
            c == '&' || c == '|' || c == '<' || c == '>' || c == '(' ||
            c == ')' || c == '^' || c == '%' || c == '!' || c == ';' ||
            c == ',') {
            needs_quote = 1;
            break;
        }
    }

    if (!needs_quote) {
        for (size_t i = 0; i < len; i++) {
            char c = arg[i];
            if (normalize_slashes && c == '/') c = '\\';
            if (hl_buf_push_ch(b, c) != 0) return -1;
        }
        return 0;
    }

    if (hl_buf_push_ch(b, '"') != 0) return -1;
    size_t bs = 0;
    for (size_t i = 0; i < len; i++) {
        char c = arg[i];
        if (normalize_slashes && c == '/') c = '\\';
        if (c == '\\') {
            bs++;
        } else if (c == '"') {
            for (size_t k = 0; k < bs * 2 + 1; k++) {
                if (hl_buf_push_ch(b, '\\') != 0) return -1;
            }
            bs = 0;
            if (hl_buf_push_ch(b, '"') != 0) return -1;
        } else {
            for (size_t k = 0; k < bs; k++) {
                if (hl_buf_push_ch(b, '\\') != 0) return -1;
            }
            bs = 0;
            if (hl_buf_push_ch(b, c) != 0) return -1;
        }
    }
    for (size_t k = 0; k < bs * 2; k++) {
        if (hl_buf_push_ch(b, '\\') != 0) return -1;
    }
    return hl_buf_push_ch(b, '"');
}

static char *hl_build_win_cmdline(const char *prog, const char *const *args, size_t argc) {
    HlByteBuf b = { NULL, 0, 0 };
    if (hl_append_win_arg(&b, prog, 1) != 0) {
        free(b.data);
        return NULL;
    }
    for (size_t i = 0; i < argc; i++) {
        if (hl_buf_push_ch(&b, ' ') != 0 ||
            hl_append_win_arg(&b, (args && args[i]) ? args[i] : "", 0) != 0) {
            free(b.data);
            return NULL;
        }
    }
    if (hl_buf_push_ch(&b, '\0') != 0) {
        free(b.data);
        return NULL;
    }
    return (char *)b.data;
}

static int hl_win_has_batch_ext_w(const wchar_t *path) {
    if (!path || path[0] == L'\0') return 0;
    size_t len = wcslen(path);
    while (len > 0 && (path[len - 1] == L' ' || path[len - 1] == L'.')) {
        len--;
    }
    if (len < 4) return 0;
    const wchar_t *ext = path + len - 4;
    if (ext[0] != L'.') return 0;
    wchar_t c1 = (ext[1] >= L'A' && ext[1] <= L'Z') ? (wchar_t)(ext[1] + 32) : ext[1];
    wchar_t c2 = (ext[2] >= L'A' && ext[2] <= L'Z') ? (wchar_t)(ext[2] + 32) : ext[2];
    wchar_t c3 = (ext[3] >= L'A' && ext[3] <= L'Z') ? (wchar_t)(ext[3] + 32) : ext[3];
    return (c1 == L'b' && c2 == L'a' && c3 == L't') ||
           (c1 == L'c' && c2 == L'm' && c3 == L'd');
}

static int hl_win_has_explicit_ext_w(const wchar_t *path) {
    if (!path) return 0;
    const wchar_t *last_dot = NULL;
    const wchar_t *last_sep = NULL;
    for (const wchar_t *p = path; *p != L'\0'; p++) {
        if (*p == L'\\' || *p == L'/') last_sep = p;
        else if (*p == L'.') last_dot = p;
    }
    return last_dot != NULL && (last_sep == NULL || last_dot > last_sep);
}

static int hl_win_is_batch_target(const char *prog) {
    if (!prog || prog[0] == '\0') return 0;
    wchar_t *wprog = hl_win_utf8_to_wide(prog);
    if (!wprog) return 0;
    for (wchar_t *p = wprog; *p != L'\0'; p++) {
        if (*p == L'/') *p = L'\\';
    }
    if (hl_win_has_batch_ext_w(wprog)) {
        free(wprog);
        return 1;
    }
    int is_batch = 0;
    if (!hl_win_has_explicit_ext_w(wprog)) {
        wchar_t found[MAX_PATH];
        if (SearchPathW(NULL, wprog, L".exe", MAX_PATH, found, NULL) == 0 &&
            SearchPathW(NULL, wprog, L".com", MAX_PATH, found, NULL) == 0) {
            if (SearchPathW(NULL, wprog, L".bat", MAX_PATH, found, NULL) > 0 ||
                SearchPathW(NULL, wprog, L".cmd", MAX_PATH, found, NULL) > 0) {
                is_batch = 1;
            }
        }
    }
    free(wprog);
    return is_batch;
}

static int hl_win_has_cmd_meta(const char *s) {
    if (!s) return 0;
    for (const unsigned char *p = (const unsigned char *)s; *p != '\0'; p++) {
        unsigned char c = *p;
        if (c == '\r' || c == '\n' || c == '"' || c == '&' || c == '|' ||
            c == '<' || c == '>' || c == '^' || c == '%' || c == '!') {
            return 1;
        }
    }
    return 0;
}

static int32_t hl_win_build_spawn_wcmd(
    const char *prog,
    const char *const *args,
    size_t argc,
    wchar_t **out_wcmd
) {
    if (out_wcmd) *out_wcmd = NULL;
    if (!prog || prog[0] == '\0') return -EINVAL;
    if (argc > (SIZE_MAX / sizeof(char *)) - 2) return -ENOMEM;
    if (argc > 0 && !args) return -EINVAL;
    if (hl_win_is_batch_target(prog)) {
        if (hl_win_has_cmd_meta(prog)) return -EINVAL;
        for (size_t i = 0; i < argc; i++) {
            if (args && args[i] && hl_win_has_cmd_meta(args[i])) {
                return -EINVAL;
            }
        }
    }
    char *cmdline = hl_build_win_cmdline(prog, args, argc);
    if (!cmdline) return -ENOMEM;
    wchar_t *wcmd = hl_win_utf8_to_wide(cmdline);
    free(cmdline);
    if (!wcmd) return -ENOMEM;
    *out_wcmd = wcmd;
    return 0;
}

static int32_t hl_map_win_spawn_err(DWORD err) {
    if (err == ERROR_FILE_NOT_FOUND || err == ERROR_PATH_NOT_FOUND) return -ENOENT;
    if (err == ERROR_ACCESS_DENIED) return -EACCES;
    if (err == ERROR_NOT_ENOUGH_MEMORY || err == ERROR_OUTOFMEMORY) return -ENOMEM;
    return -EIO;
}

typedef struct HlProcSlot {
    DWORD pid;
    HANDLE hProcess;
    int is_token;
    int32_t token;
    struct HlProcSlot *next;
} HlProcSlot;

static INIT_ONCE g_spawn_lock_once = INIT_ONCE_STATIC_INIT;
static CRITICAL_SECTION g_spawn_lock;

static BOOL CALLBACK hl_init_spawn_lock_cb(PINIT_ONCE once, PVOID param, PVOID *ctx) {
    (void)once;
    (void)param;
    (void)ctx;
    InitializeCriticalSection(&g_spawn_lock);
    return TRUE;
}

static void hl_ensure_spawn_lock(void) {
    InitOnceExecuteOnce(&g_spawn_lock_once, hl_init_spawn_lock_cb, NULL, NULL);
}

static INIT_ONCE g_file_lock_once = INIT_ONCE_STATIC_INIT;
static CRITICAL_SECTION g_file_locks[16];

static BOOL CALLBACK hl_init_file_locks_cb(PINIT_ONCE once, PVOID param, PVOID *ctx) {
    (void)once;
    (void)param;
    (void)ctx;
    for (int i = 0; i < 16; i++) {
        InitializeCriticalSection(&g_file_locks[i]);
    }
    return TRUE;
}

static CRITICAL_SECTION *hl_file_lock_for(HANDLE h) {
    InitOnceExecuteOnce(&g_file_lock_once, hl_init_file_locks_cb, NULL, NULL);
    uintptr_t v = (uintptr_t)h;
    return &g_file_locks[((v >> 2) ^ (v >> 10)) & 15U];
}

static INIT_ONCE g_proc_lock_once = INIT_ONCE_STATIC_INIT;
static CRITICAL_SECTION g_proc_lock;
static HlProcSlot *g_proc_list = NULL;

static BOOL CALLBACK hl_init_proc_lock_cb(PINIT_ONCE once, PVOID param, PVOID *ctx) {
    (void)once;
    (void)param;
    (void)ctx;
    InitializeCriticalSection(&g_proc_lock);
    return TRUE;
}

static int32_t g_next_proc_token = 1;

static int32_t hl_proc_register(DWORD pid, HANDLE hProcess) {
    InitOnceExecuteOnce(&g_proc_lock_once, hl_init_proc_lock_cb, NULL, NULL);
    HlProcSlot *slot = (HlProcSlot *)malloc(sizeof(HlProcSlot));
    if (!slot) {
        CloseHandle(hProcess);
        return (pid > 0 && pid <= 0x7FFFFFFFU) ? (int32_t)pid : -ENOMEM;
    }
    EnterCriticalSection(&g_proc_lock);
    int is_tok = (pid == 0 || pid > 0x7FFFFFFFU);
    int32_t tok = 0;
    if (is_tok) {
        for (;;) {
            tok = g_next_proc_token++;
            if (g_next_proc_token <= 0 || g_next_proc_token >= 0x7FFFFFFF) g_next_proc_token = 1;
            int clash = 0;
            for (HlProcSlot *p = g_proc_list; p != NULL; p = p->next) {
                if ((p->is_token && p->token == tok) || (!p->is_token && p->pid == (DWORD)tok)) {
                    clash = 1;
                    break;
                }
            }
            if (!clash) break;
        }
    }
    slot->pid = pid;
    slot->hProcess = hProcess;
    slot->is_token = is_tok;
    slot->token = tok;
    slot->next = g_proc_list;
    g_proc_list = slot;
    LeaveCriticalSection(&g_proc_lock);
    return is_tok ? tok : (int32_t)pid;
}

static HANDLE hl_proc_take(int32_t key, DWORD *out_pid) {
    InitOnceExecuteOnce(&g_proc_lock_once, hl_init_proc_lock_cb, NULL, NULL);
    HANDLE h = NULL;
    EnterCriticalSection(&g_proc_lock);
    HlProcSlot **pp = &g_proc_list;
    while (*pp != NULL) {
        HlProcSlot *cur = *pp;
        if ((cur->is_token && cur->token == key) || (!cur->is_token && cur->pid == (DWORD)key)) {
            *pp = cur->next;
            h = cur->hProcess;
            if (out_pid) *out_pid = cur->pid;
            free(cur);
            break;
        }
        pp = &cur->next;
    }
    LeaveCriticalSection(&g_proc_lock);
    return h;
}

static HANDLE hl_proc_dup_terminate(int32_t key, DWORD *out_pid) {
    InitOnceExecuteOnce(&g_proc_lock_once, hl_init_proc_lock_cb, NULL, NULL);
    HANDLE hDup = NULL;
    EnterCriticalSection(&g_proc_lock);
    for (HlProcSlot *cur = g_proc_list; cur != NULL; cur = cur->next) {
        if (((cur->is_token && cur->token == key) || (!cur->is_token && cur->pid == (DWORD)key)) &&
            cur->hProcess != NULL) {
            if (out_pid) *out_pid = cur->pid;
            (void)DuplicateHandle(
                GetCurrentProcess(),
                cur->hProcess,
                GetCurrentProcess(),
                &hDup,
                PROCESS_TERMINATE,
                FALSE,
                0
            );
            break;
        }
    }
    LeaveCriticalSection(&g_proc_lock);
    return hDup;
}

int32_t hl_spawn_argv_dir(const char *prog, const char *const *args, size_t argc, const char *cwd) {
    if (!prog || prog[0] == '\0') return -EINVAL;
    wchar_t *wcmd = NULL;
    int32_t brc = hl_win_build_spawn_wcmd(prog, args, argc, &wcmd);
    if (brc != 0) return brc;

    wchar_t *wcwd = NULL;
    if (cwd && cwd[0] != '\0') {
        wcwd = hl_win_utf8_to_wide(cwd);
        if (!wcwd) {
            free(wcmd);
            return -ENOMEM;
        }
        for (wchar_t *p = wcwd; *p != L'\0'; p++) {
            if (*p == L'/') *p = L'\\';
        }
    }

    fflush(NULL);
    STARTUPINFOW si;
    PROCESS_INFORMATION pi;
    memset(&si, 0, sizeof(si));
    memset(&pi, 0, sizeof(pi));
    si.cb = sizeof(si);

    BOOL ok = CreateProcessW(NULL, wcmd, NULL, NULL, FALSE, 0, NULL, wcwd, &si, &pi);
    DWORD err = ok ? 0 : GetLastError();
    free(wcmd);
    free(wcwd);
    if (!ok) {
        return hl_map_win_spawn_err(err);
    }

    CloseHandle(pi.hThread);
    return hl_proc_register(pi.dwProcessId, pi.hProcess);
}

int32_t hl_spawn_argv(const char *prog, const char *const *args, size_t argc) {
    return hl_spawn_argv_dir(prog, args, argc, NULL);
}

int32_t hl_wait_pid(int32_t pid, int32_t *out_status) {
    if (pid <= 0) return -1;
    DWORD real_pid = (DWORD)pid;
    HANDLE h = hl_proc_take(pid, &real_pid);
    if (!h) {
        h = OpenProcess(SYNCHRONIZE | PROCESS_QUERY_LIMITED_INFORMATION, FALSE, real_pid);
        if (!h) return -1;
    }
    DWORD wr = WaitForSingleObject(h, INFINITE);
    if (wr != WAIT_OBJECT_0) {
        CloseHandle(h);
        return -1;
    }
    DWORD code = 0;
    if (!GetExitCodeProcess(h, &code)) {
        CloseHandle(h);
        return -1;
    }
    CloseHandle(h);
    if (out_status) *out_status = (int32_t)code;
    return 0;
}

int32_t hl_kill_pid(int32_t pid, int32_t sig) {
    if (pid <= 0) return -1;
    DWORD real_pid = (DWORD)pid;
    HANDLE h = hl_proc_dup_terminate(pid, &real_pid);
    if (!h) {
        h = OpenProcess(PROCESS_TERMINATE, FALSE, real_pid);
        if (!h) return -1;
    }
    UINT exit_code = (sig > 0) ? (UINT)(128 + sig) : 1;
    BOOL ok = TerminateProcess(h, exit_code);
    CloseHandle(h);
    return ok ? 0 : -1;
}

typedef struct HlPipeReader {
    HANDLE hRead;
    HlByteBuf buf;
    int failed;
} HlPipeReader;

static DWORD WINAPI hl_pipe_reader_thread(LPVOID raw) {
    HlPipeReader *pr = (HlPipeReader *)raw;
    uint8_t chunk[4096];
    for (;;) {
        DWORD got = 0;
        if (!ReadFile(pr->hRead, chunk, (DWORD)sizeof(chunk), &got, NULL) || got == 0) {
            break;
        }
        if (hl_buf_append(&pr->buf, chunk, (size_t)got) != 0) {
            pr->failed = 1;
            /* Close the read end immediately so the child receives ERROR_BROKEN_PIPE
             * instead of blocking forever on a full pipe buffer. */
            if (pr->hRead != NULL && pr->hRead != INVALID_HANDLE_VALUE) {
                CloseHandle(pr->hRead);
                pr->hRead = NULL;
            }
            break;
        }
    }
    return 0;
}

int32_t hl_capture_argv(
    const char *prog,
    const char *const *args,
    size_t argc,
    const char **out_stdout,
    size_t *out_stdout_len,
    const char **out_stderr,
    size_t *out_stderr_len,
    int32_t *out_status
) {
    if (out_stdout) *out_stdout = "";
    if (out_stdout_len) *out_stdout_len = 0;
    if (out_stderr) *out_stderr = "";
    if (out_stderr_len) *out_stderr_len = 0;
    if (out_status) *out_status = -1;

    if (!prog || prog[0] == '\0') return -EINVAL;
    wchar_t *wcmd = NULL;
    int32_t brc = hl_win_build_spawn_wcmd(prog, args, argc, &wcmd);
    if (brc != 0) return brc;

    hl_ensure_spawn_lock();
    EnterCriticalSection(&g_spawn_lock);

    SECURITY_ATTRIBUTES sa;
    memset(&sa, 0, sizeof(sa));
    sa.nLength = sizeof(sa);
    sa.bInheritHandle = TRUE;

    HANDLE out_rd = NULL, out_wr = NULL;
    HANDLE err_rd = NULL, err_wr = NULL;
    if (!CreatePipe(&out_rd, &out_wr, &sa, 0) || !CreatePipe(&err_rd, &err_wr, &sa, 0)) {
        if (out_rd) CloseHandle(out_rd);
        if (out_wr) CloseHandle(out_wr);
        if (err_rd) CloseHandle(err_rd);
        if (err_wr) CloseHandle(err_wr);
        LeaveCriticalSection(&g_spawn_lock);
        free(wcmd);
        return -EIO;
    }

    (void)SetHandleInformation(out_rd, HANDLE_FLAG_INHERIT, 0);
    (void)SetHandleInformation(err_rd, HANDLE_FLAG_INHERIT, 0);

    fflush(NULL);
    STARTUPINFOW si;
    PROCESS_INFORMATION pi;
    memset(&si, 0, sizeof(si));
    memset(&pi, 0, sizeof(pi));
    si.cb = sizeof(si);
    si.dwFlags = STARTF_USESTDHANDLES;
    si.hStdInput = GetStdHandle(STD_INPUT_HANDLE);
    si.hStdOutput = out_wr;
    si.hStdError = err_wr;

    BOOL ok = CreateProcessW(NULL, wcmd, NULL, NULL, TRUE, 0, NULL, NULL, &si, &pi);
    DWORD err = ok ? 0 : GetLastError();
    CloseHandle(out_wr);
    CloseHandle(err_wr);
    LeaveCriticalSection(&g_spawn_lock);
    free(wcmd);

    if (!ok) {
        CloseHandle(out_rd);
        CloseHandle(err_rd);
        return hl_map_win_spawn_err(err);
    }

    HlPipeReader err_reader;
    memset(&err_reader, 0, sizeof(err_reader));
    err_reader.hRead = err_rd;
    HlPipeReader out_reader;
    memset(&out_reader, 0, sizeof(out_reader));
    out_reader.hRead = out_rd;

    HANDLE hErrThread = CreateThread(NULL, 0, hl_pipe_reader_thread, &err_reader, 0, NULL);
    if (hErrThread != NULL) {
        (void)hl_pipe_reader_thread(&out_reader);
        WaitForSingleObject(hErrThread, INFINITE);
        CloseHandle(hErrThread);
    } else {
        int out_open = 1;
        int err_open = 1;
        uint8_t chunk[4096];
        while (out_open || err_open) {
            int did_work = 0;
            if (out_open && out_reader.hRead != NULL) {
                DWORD avail = 0;
                if (PeekNamedPipe(out_reader.hRead, NULL, 0, NULL, &avail, NULL)) {
                    if (avail > 0) {
                        DWORD got = 0;
                        DWORD want = avail > sizeof(chunk) ? (DWORD)sizeof(chunk) : avail;
                        if (ReadFile(out_reader.hRead, chunk, want, &got, NULL) && got > 0) {
                            if (hl_buf_append(&out_reader.buf, chunk, (size_t)got) != 0) {
                                out_reader.failed = 1;
                                CloseHandle(out_reader.hRead);
                                out_reader.hRead = NULL;
                                out_open = 0;
                            }
                            did_work = 1;
                        } else {
                            out_open = 0;
                        }
                    }
                } else {
                    out_open = 0;
                }
            }
            if (err_open && err_reader.hRead != NULL) {
                DWORD avail = 0;
                if (PeekNamedPipe(err_reader.hRead, NULL, 0, NULL, &avail, NULL)) {
                    if (avail > 0) {
                        DWORD got = 0;
                        DWORD want = avail > sizeof(chunk) ? (DWORD)sizeof(chunk) : avail;
                        if (ReadFile(err_reader.hRead, chunk, want, &got, NULL) && got > 0) {
                            if (hl_buf_append(&err_reader.buf, chunk, (size_t)got) != 0) {
                                err_reader.failed = 1;
                                CloseHandle(err_reader.hRead);
                                err_reader.hRead = NULL;
                                err_open = 0;
                            }
                            did_work = 1;
                        } else {
                            err_open = 0;
                        }
                    }
                } else {
                    err_open = 0;
                }
            }
            if (!did_work && (out_open || err_open)) {
                (void)WaitForSingleObject(pi.hProcess, 5);
            }
        }
    }

    if (out_reader.hRead != NULL && out_reader.hRead != INVALID_HANDLE_VALUE) {
        CloseHandle(out_reader.hRead);
        out_reader.hRead = NULL;
    }
    if (err_reader.hRead != NULL && err_reader.hRead != INVALID_HANDLE_VALUE) {
        CloseHandle(err_reader.hRead);
        err_reader.hRead = NULL;
    }

    WaitForSingleObject(pi.hProcess, INFINITE);
    DWORD code = 0;
    (void)GetExitCodeProcess(pi.hProcess, &code);
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);

    if (out_reader.failed || err_reader.failed) {
        free(out_reader.buf.data);
        free(err_reader.buf.data);
        return -ENOMEM;
    }
    const char *out_s = hl_str_from_bytes((const char *)out_reader.buf.data, out_reader.buf.len);
    const char *err_s = hl_str_from_bytes((const char *)err_reader.buf.data, err_reader.buf.len);
    size_t out_len = out_reader.buf.len;
    size_t err_len = err_reader.buf.len;
    free(out_reader.buf.data);
    free(err_reader.buf.data);

    if (out_stdout) *out_stdout = out_s;
    if (out_stdout_len) *out_stdout_len = out_len;
    if (out_stderr) *out_stderr = err_s;
    if (out_stderr_len) *out_stderr_len = err_len;
    if (out_status) *out_status = (int32_t)code;
    return 0;
}

/* ---------- Stdio, 64-bit File Size, Formatting & Exe Path ---------- */

void hl_os_write_stderr(const char *data, size_t len) {
    if (!data || len == 0) return;
    HANDLE h = GetStdHandle(STD_ERROR_HANDLE);
    if (h != NULL && h != INVALID_HANDLE_VALUE) {
        size_t sent = 0;
        while (sent < len) {
            DWORD chunk = (len - sent > 65536) ? 65536 : (DWORD)(len - sent);
            DWORD written = 0;
            if (!WriteFile(h, data + sent, chunk, &written, NULL) || written == 0) {
                break;
            }
            sent += (size_t)written;
        }
        return;
    }
    (void)fwrite(data, 1, len, stderr);
    (void)fflush(stderr);
}

int32_t hl_os_is_tty(int32_t which) {
    DWORD std_id = (which == 0) ? STD_INPUT_HANDLE : ((which == 1) ? STD_OUTPUT_HANDLE : STD_ERROR_HANDLE);
    HANDLE h = GetStdHandle(std_id);
    if (h == NULL || h == INVALID_HANDLE_VALUE) return 0;
    DWORD mode = 0;
    return GetConsoleMode(h, &mode) ? 1 : 0;
}

void hl_os_write_stdout_line(const char *data, size_t len) {
    if (data && len > 0) {
        (void)fwrite(data, 1, len, stdout);
    }
    (void)fputc('\n', stdout);
    (void)fflush(stdout);
}

void *hl_os_fopen_utf8(const char *path, const char *mode) {
    if (!path || !mode) return NULL;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    wchar_t *wm = hl_win_utf8_to_wide(mode);
    if (!wp || !wm) {
        free(wp);
        free(wm);
        return NULL;
    }
    FILE *f = _wfopen(wp, wm);
    free(wp);
    free(wm);
    return (void *)f;
}

int32_t hl_os_remove_utf8(const char *path) {
    if (!path || path[0] == '\0') return -1;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -1;
    int rc = _wremove(wp);
    free(wp);
    return rc == 0 ? 0 : -1;
}

int64_t hl_os_file_seek_end_tell(void *file_handle) {
    if (!file_handle) return -1;
    FILE *f = (FILE *)file_handle;
    if (_fseeki64(f, 0, SEEK_END) != 0) {
        clearerr(f);
        return -1;
    }
    __int64 sz = _ftelli64(f);
    if (sz < 0) {
        clearerr(f);
        return -1;
    }
    rewind(f);
    return (int64_t)sz;
}

int32_t hl_os_file_has_error(void *file_handle) {
    if (!file_handle) return 1;
    return ferror((FILE *)file_handle) != 0 ? 1 : 0;
}

int32_t hl_os_format_f64(double val, char *buf, size_t cap) {
    if (!buf || cap == 0) return 0;
    int n = snprintf(buf, cap, "%.15g", val);
    if (n < 0) return 0;
    if ((size_t)n >= cap) return (int32_t)(cap - 1);
    return (int32_t)n;
}

int64_t hl_exe_path(char *buf, size_t cap) {
    if (!buf || cap < 2) return -1;
    wchar_t wbuf[32768];
    DWORD wn = GetModuleFileNameW(NULL, wbuf, (DWORD)(sizeof(wbuf) / sizeof(wbuf[0])));
    if (wn == 0 || wn >= (DWORD)(sizeof(wbuf) / sizeof(wbuf[0]))) return -1;
    int ccap = cap > (size_t)INT_MAX ? INT_MAX : (int)cap;
    int ulen = WideCharToMultiByte(CP_UTF8, 0, wbuf, (int)wn, buf, ccap - 1, NULL, NULL);
    if (ulen <= 0) return -1;
    buf[ulen] = '\0';
    return (int64_t)ulen;
}

int32_t hl_getpid(void) {
    return (int32_t)GetCurrentProcessId();
}

/* ---------- Win32 Environment, Clocks & Winsock2 Networking ---------- */

const char *hl_env_get(const char *name) {
    if (!name || name[0] == '\0') return NULL;
    wchar_t *wname = hl_win_utf8_to_wide(name);
    if (!wname) return NULL;
    wchar_t small_buf[4096];
    SetLastError(0);
    DWORD n = GetEnvironmentVariableW(wname, small_buf, (DWORD)(sizeof(small_buf) / sizeof(small_buf[0])));
    if (n == 0) {
        DWORD le = GetLastError();
        free(wname);
        if (le == ERROR_ENVVAR_NOT_FOUND) return NULL;
        return hl_str_from_bytes("", 0);
    }
    wchar_t *wval = small_buf;
    wchar_t *big = NULL;
    if (n >= (DWORD)(sizeof(small_buf) / sizeof(small_buf[0]))) {
        big = (wchar_t *)malloc(((size_t)n + 1) * sizeof(wchar_t));
        if (!big) {
            free(wname);
            return NULL;
        }
        DWORD n2 = GetEnvironmentVariableW(wname, big, n + 1);
        if (n2 == 0 || n2 > n) {
            free(big);
            free(wname);
            return NULL;
        }
        wval = big;
        n = n2;
    }
    free(wname);
    int need = WideCharToMultiByte(CP_UTF8, 0, wval, (int)n, NULL, 0, NULL, NULL);
    const char *res = NULL;
    if (need > 0) {
        char *u8 = (char *)malloc((size_t)need);
        if (u8) {
            int wrote = WideCharToMultiByte(CP_UTF8, 0, wval, (int)n, u8, need, NULL, NULL);
            if (wrote == need) {
                res = hl_str_from_bytes(u8, (size_t)wrote);
            }
            free(u8);
        }
    } else if (n == 0) {
        res = hl_str_from_bytes("", 0);
    }
    free(big);
    return res;
}

int32_t hl_env_set(const char *name, const char *val) {
    if (!name || !val) return -1;
    wchar_t *wn = hl_win_utf8_to_wide(name);
    wchar_t *wv = hl_win_utf8_to_wide(val);
    if (!wn || !wv) {
        free(wn);
        free(wv);
        return -1;
    }
    BOOL ok = SetEnvironmentVariableW(wn, wv);
    free(wn);
    free(wv);
    return ok ? 0 : -1;
}

int32_t hl_env_unset(const char *name) {
    if (!name) return -1;
    wchar_t *wn = hl_win_utf8_to_wide(name);
    if (!wn) return -1;
    BOOL ok = SetEnvironmentVariableW(wn, NULL);
    free(wn);
    return ok ? 0 : -1;
}

int32_t hl_env_cwd(char *buf, size_t cap) {
    if (!buf || cap < 2) return -1;
    wchar_t wbuf[32768];
    DWORD n = GetCurrentDirectoryW((DWORD)(sizeof(wbuf) / sizeof(wbuf[0])), wbuf);
    if (n == 0 || n >= (DWORD)(sizeof(wbuf) / sizeof(wbuf[0]))) return -1;
    int ccap = cap > (size_t)INT_MAX ? INT_MAX : (int)cap;
    int ulen = WideCharToMultiByte(CP_UTF8, 0, wbuf, (int)n, buf, ccap - 1, NULL, NULL);
    if (ulen <= 0) return -1;
    buf[ulen] = '\0';
    return 0;
}

int64_t hl_time_now_ns(void) {
    FILETIME ft;
    GetSystemTimeAsFileTime(&ft);
    uint64_t ticks = ((uint64_t)ft.dwHighDateTime << 32) | (uint64_t)ft.dwLowDateTime;
    const uint64_t unix_epoch_ticks = 116444736000000000ULL;
    if (ticks < unix_epoch_ticks) return 0;
    return (int64_t)((ticks - unix_epoch_ticks) * 100ULL);
}

int64_t hl_time_monotonic_ns(void) {
    LARGE_INTEGER freq;
    LARGE_INTEGER cnt;
    if (!QueryPerformanceFrequency(&freq) || freq.QuadPart <= 0) return 0;
    if (!QueryPerformanceCounter(&cnt) || cnt.QuadPart < 0) return 0;
    uint64_t c = (uint64_t)cnt.QuadPart;
    uint64_t f = (uint64_t)freq.QuadPart;
    uint64_t sec = c / f;
    uint64_t rem = c % f;
    uint64_t frac = (rem <= UINT64_MAX / 1000000000ULL)
        ? (rem * 1000000000ULL) / f
        : (uint64_t)(((double)rem * 1000000000.0) / (double)f);
    return (int64_t)(sec * 1000000000ULL + frac);
}

void hl_time_sleep_ms(int64_t ms) {
    if (ms <= 0) return;
    if (ms > (int64_t)0x7FFFFFFF) ms = (int64_t)0x7FFFFFFF;
    Sleep((DWORD)ms);
}

static INIT_ONCE g_wsa_once = INIT_ONCE_STATIC_INIT;

static BOOL CALLBACK hl_wsa_init_cb(PINIT_ONCE once, PVOID param, PVOID *ctx) {
    (void)once;
    (void)param;
    (void)ctx;
    WSADATA wsa;
    (void)WSAStartup(MAKEWORD(2, 2), &wsa);
    return TRUE;
}

static void hl_ensure_wsa(void) {
    InitOnceExecuteOnce(&g_wsa_once, hl_wsa_init_cb, NULL, NULL);
}

static int hl_win_strip_brackets(const char *host, char *out, size_t cap) {
    if (!host || host[0] == '\0' || !out || cap < 2) return 0;
    size_t len = strlen(host);
    if (len >= 2 && host[0] == '[' && host[len - 1] == ']') {
        host += 1;
        len -= 2;
    }
    if (len == 0 || len >= cap) return 0;
    memcpy(out, host, len);
    out[len] = '\0';
    return 1;
}

static int hl_win_format_sockaddr_ip(const struct sockaddr *sa, char *dst, size_t cap) {
    if (!sa || !dst || cap == 0) return 0;
    if (sa->sa_family == AF_INET) {
        const struct sockaddr_in *s4 = (const struct sockaddr_in *)sa;
        return inet_ntop(AF_INET, (const void *)&s4->sin_addr, dst, cap) != NULL ? 1 : 0;
    }
    if (sa->sa_family == AF_INET6) {
        const struct sockaddr_in6 *s6 = (const struct sockaddr_in6 *)sa;
        return inet_ntop(AF_INET6, (const void *)&s6->sin6_addr, dst, cap) != NULL ? 1 : 0;
    }
    return 0;
}

int64_t hl_net_resolve(const char *host, char *out_buf, size_t out_cap) {
    hl_ensure_wsa();
    if (!out_buf || out_cap == 0) return -1;
    out_buf[0] = '\0';
    char clean[512];
    if (!hl_win_strip_brackets(host, clean, sizeof(clean))) return -2;

    struct addrinfo hints;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = AF_UNSPEC;
    hints.ai_socktype = SOCK_STREAM;

    struct addrinfo *res = NULL;
    if (getaddrinfo(clean, NULL, &hints, &res) != 0 || !res) {
        return -2;
    }

    size_t pos = 0;
    char seen[16][64];
    size_t seen_cnt = 0;
    for (struct addrinfo *ai = res; ai != NULL; ai = ai->ai_next) {
        char ip[64];
        if (!hl_win_format_sockaddr_ip(ai->ai_addr, ip, sizeof(ip))) continue;
        int dup = 0;
        for (size_t s = 0; s < seen_cnt; s++) {
            if (strcmp(seen[s], ip) == 0) {
                dup = 1;
                break;
            }
        }
        if (dup) continue;
        if (seen_cnt < 16) {
            snprintf(seen[seen_cnt++], sizeof(seen[0]), "%s", ip);
        }
        size_t ilen = strlen(ip);
        size_t need = (pos > 0 ? 1 : 0) + ilen + 1;
        if (pos + need > out_cap) break;
        if (pos > 0) out_buf[pos++] = '\n';
        memcpy(out_buf + pos, ip, ilen);
        pos += ilen;
        out_buf[pos] = '\0';
    }
    freeaddrinfo(res);
    return pos > 0 ? (int64_t)pos : -2;
}

static SOCKET hl_win_socket_noinherit(int family, int socktype, int protocol) {
    SOCKET s = INVALID_SOCKET;
#ifdef WSA_FLAG_NO_HANDLE_INHERIT
    s = WSASocketW(family, socktype, protocol, NULL, 0, WSA_FLAG_OVERLAPPED | WSA_FLAG_NO_HANDLE_INHERIT);
    if (s == INVALID_SOCKET) {
        s = socket(family, socktype, protocol);
    }
#else
    s = socket(family, socktype, protocol);
#endif
    if (s != INVALID_SOCKET) {
        (void)SetHandleInformation((HANDLE)s, HANDLE_FLAG_INHERIT, 0);
    }
    return s;
}

int64_t hl_net_tcp_listen(const char *host, uint16_t port) {
    hl_ensure_wsa();
    char clean[512];
    if (!hl_win_strip_brackets(host, clean, sizeof(clean))) return -2;
    char port_s[16];
    snprintf(port_s, sizeof(port_s), "%u", (unsigned)port);

    struct addrinfo hints;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = AF_UNSPEC;
    hints.ai_socktype = SOCK_STREAM;
    hints.ai_protocol = IPPROTO_TCP;

    struct addrinfo *res = NULL;
    if (getaddrinfo(clean, port_s, &hints, &res) != 0 || !res) {
        return -2;
    }

    int last_err = -3;
    for (struct addrinfo *ai = res; ai != NULL; ai = ai->ai_next) {
        SOCKET s = hl_win_socket_noinherit(ai->ai_family, ai->ai_socktype, ai->ai_protocol);
        if (s == INVALID_SOCKET) {
            last_err = -1;
            continue;
        }
        int one = 1;
        (void)setsockopt(s, SOL_SOCKET, SO_REUSEADDR, (const char *)&one, (int)sizeof(one));
        if (bind(s, ai->ai_addr, (int)ai->ai_addrlen) != 0) {
            closesocket(s);
            last_err = -3;
            continue;
        }
        if (listen(s, 128) != 0) {
            closesocket(s);
            last_err = -4;
            continue;
        }
        freeaddrinfo(res);
        return (int64_t)s;
    }
    freeaddrinfo(res);
    return last_err;
}

int64_t hl_net_tcp_connect_ex(const char *host, uint16_t port, int64_t timeout_ms) {
    hl_ensure_wsa();
    char clean[512];
    if (!hl_win_strip_brackets(host, clean, sizeof(clean))) return -2;
    char port_s[16];
    snprintf(port_s, sizeof(port_s), "%u", (unsigned)port);

    struct addrinfo hints;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = AF_UNSPEC;
    hints.ai_socktype = SOCK_STREAM;
    hints.ai_protocol = IPPROTO_TCP;

    struct addrinfo *res = NULL;
    if (getaddrinfo(clean, port_s, &hints, &res) != 0 || !res) {
        return -2;
    }

    int saw_timeout = 0;
    int saw_sock = 0;
    for (struct addrinfo *ai = res; ai != NULL; ai = ai->ai_next) {
        SOCKET s = hl_win_socket_noinherit(ai->ai_family, ai->ai_socktype, ai->ai_protocol);
        if (s == INVALID_SOCKET) continue;
        saw_sock = 1;

        if (timeout_ms <= 0) {
            if (connect(s, ai->ai_addr, (int)ai->ai_addrlen) == 0) {
                freeaddrinfo(res);
                return (int64_t)s;
            }
            closesocket(s);
            continue;
        }

        u_long nonblock = 1;
        if (ioctlsocket(s, FIONBIO, &nonblock) != 0) {
            closesocket(s);
            continue;
        }
        if (connect(s, ai->ai_addr, (int)ai->ai_addrlen) != 0) {
            int werr = WSAGetLastError();
            if (werr != WSAEWOULDBLOCK) {
                closesocket(s);
                continue;
            }
            fd_set wfds, efds;
            FD_ZERO(&wfds);
            FD_ZERO(&efds);
            FD_SET(s, &wfds);
            FD_SET(s, &efds);
            struct timeval tv;
            int64_t secs = timeout_ms / 1000;
            if (secs > LONG_MAX) secs = LONG_MAX;
            tv.tv_sec = (long)secs;
            tv.tv_usec = (long)((timeout_ms % 1000) * 1000);
            int src = select(0, NULL, &wfds, &efds, &tv);
            if (src == 0) {
                saw_timeout = 1;
                closesocket(s);
                continue;
            }
            if (src < 0 || FD_ISSET(s, &efds) || !FD_ISSET(s, &wfds)) {
                closesocket(s);
                continue;
            }
            int so_err = 0;
            int slen = (int)sizeof(so_err);
            if (getsockopt(s, SOL_SOCKET, SO_ERROR, (char *)&so_err, &slen) != 0 || so_err != 0) {
                if (so_err == WSAETIMEDOUT) saw_timeout = 1;
                closesocket(s);
                continue;
            }
        }
        nonblock = 0;
        (void)ioctlsocket(s, FIONBIO, &nonblock);
        freeaddrinfo(res);
        return (int64_t)s;
    }

    freeaddrinfo(res);
    if (!saw_sock) return -1;
    if (saw_timeout) return -4;
    return -3;
}

int64_t hl_net_tcp_connect(const char *host, uint16_t port) {
    return hl_net_tcp_connect_ex(host, port, 0);
}

int32_t hl_net_set_timeout(int64_t handle, int64_t timeout_ms) {
    if (handle < 0) return -1;
    DWORD tv = 0;
    if (timeout_ms > 0) {
        tv = (timeout_ms > (int64_t)0x7FFFFFFF) ? 0x7FFFFFFFU : (DWORD)timeout_ms;
    }
    int r1 = setsockopt((SOCKET)handle, SOL_SOCKET, SO_RCVTIMEO, (const char *)&tv, (int)sizeof(tv));
    int r2 = setsockopt((SOCKET)handle, SOL_SOCKET, SO_SNDTIMEO, (const char *)&tv, (int)sizeof(tv));
    return (r1 == 0 && r2 == 0) ? 0 : -1;
}

int64_t hl_net_tcp_accept(int64_t listen_handle) {
    if (listen_handle < 0) return -1;
    SOCKET cs = accept((SOCKET)listen_handle, NULL, NULL);
    if (cs != INVALID_SOCKET) {
        (void)SetHandleInformation((HANDLE)cs, HANDLE_FLAG_INHERIT, 0);
        return (int64_t)cs;
    }
    return -1;
}

int64_t hl_net_tcp_send(int64_t handle, const uint8_t *buf, size_t len) {
    if (handle < 0 || (!buf && len > 0)) return -1;
    int chunk = (len > (size_t)INT_MAX) ? INT_MAX : (int)len;
    int n = send((SOCKET)handle, (const char *)buf, chunk, 0);
    return (n != SOCKET_ERROR) ? (int64_t)n : -1;
}

int64_t hl_net_tcp_recv(int64_t handle, uint8_t *buf, size_t len) {
    if (handle < 0 || (!buf && len > 0)) return -1;
    int chunk = (len > (size_t)INT_MAX) ? INT_MAX : (int)len;
    int n = recv((SOCKET)handle, (char *)buf, chunk, 0);
    return (n != SOCKET_ERROR) ? (int64_t)n : -1;
}

int64_t hl_net_udp_bind(const char *host, uint16_t port) {
    hl_ensure_wsa();
    char clean[512];
    if (!hl_win_strip_brackets(host, clean, sizeof(clean))) return -2;
    char port_s[16];
    snprintf(port_s, sizeof(port_s), "%u", (unsigned)port);

    struct addrinfo hints;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = AF_UNSPEC;
    hints.ai_socktype = SOCK_DGRAM;
    hints.ai_protocol = IPPROTO_UDP;

    struct addrinfo *res = NULL;
    if (getaddrinfo(clean, port_s, &hints, &res) != 0 || !res) return -2;

    int last_err = -3;
    for (struct addrinfo *ai = res; ai != NULL; ai = ai->ai_next) {
        SOCKET s = hl_win_socket_noinherit(ai->ai_family, ai->ai_socktype, ai->ai_protocol);
        if (s == INVALID_SOCKET) {
            last_err = -1;
            continue;
        }
        if (bind(s, ai->ai_addr, (int)ai->ai_addrlen) == 0) {
            freeaddrinfo(res);
            return (int64_t)s;
        }
        closesocket(s);
    }
    freeaddrinfo(res);
    return last_err;
}

int64_t hl_net_udp_send_to(
    int64_t handle,
    const char *host,
    uint16_t port,
    const uint8_t *buf,
    size_t len
) {
    if (handle < 0 || (!buf && len > 0)) return -1;
    char clean[512];
    if (!hl_win_strip_brackets(host, clean, sizeof(clean))) return -2;
    char port_s[16];
    snprintf(port_s, sizeof(port_s), "%u", (unsigned)port);

    struct sockaddr_storage self_ss;
    int self_len = (int)sizeof(self_ss);
    int fam = AF_UNSPEC;
    if (getsockname((SOCKET)handle, (struct sockaddr *)&self_ss, &self_len) == 0) {
        fam = self_ss.ss_family;
    }

    struct addrinfo hints;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = fam;
    hints.ai_socktype = SOCK_DGRAM;
    hints.ai_protocol = IPPROTO_UDP;

    struct addrinfo *res = NULL;
    if (getaddrinfo(clean, port_s, &hints, &res) != 0 || !res) return -2;

    int chunk = (len > (size_t)INT_MAX) ? INT_MAX : (int)len;
    int n = SOCKET_ERROR;
    for (struct addrinfo *ai = res; ai != NULL; ai = ai->ai_next) {
        n = sendto((SOCKET)handle, (const char *)buf, chunk, 0, ai->ai_addr, (int)ai->ai_addrlen);
        if (n != SOCKET_ERROR) break;
    }
    freeaddrinfo(res);
    return (n != SOCKET_ERROR) ? (int64_t)n : -1;
}

int64_t hl_net_udp_recv(int64_t handle, uint8_t *buf, size_t len) {
    if (handle < 0 || (!buf && len > 0)) return -1;
    int chunk = (len > (size_t)INT_MAX) ? INT_MAX : (int)len;
    int n = recvfrom((SOCKET)handle, (char *)buf, chunk, 0, NULL, NULL);
    return (n != SOCKET_ERROR) ? (int64_t)n : -1;
}

uint16_t hl_net_local_port(int64_t handle) {
    if (handle < 0) return 0;
    struct sockaddr_storage ss;
    int slen = (int)sizeof(ss);
    if (getsockname((SOCKET)handle, (struct sockaddr *)&ss, &slen) != 0) return 0;
    if (ss.ss_family == AF_INET6) {
        return ntohs(((struct sockaddr_in6 *)&ss)->sin6_port);
    }
    if (ss.ss_family == AF_INET) {
        return ntohs(((struct sockaddr_in *)&ss)->sin_port);
    }
    return 0;
}

void hl_net_close(int64_t handle) {
    if (handle >= 0) {
        (void)closesocket((SOCKET)handle);
    }
}

/* ---------- Win32 GC Lock, Thread Registry & Stop-The-World Scan ---------- */

typedef struct HlGcTlsRoot {
    void *ptr;
    size_t size;
} HlGcTlsRoot;

typedef void (*HlGcTlsRootCb)(void);

typedef struct HlGcThread {
    DWORD tid;
    HANDLE hThread;
    uintptr_t stack_lo;
    uintptr_t stack_hi;
    size_t tlab_counts[HL_GC_TLAB_CLASSES];
    void *tlab_slots[HL_GC_TLAB_CLASSES * HL_GC_TLAB_CAP];
    uintptr_t tlab_bump_cur[HL_GC_TLAB_CLASSES];
    uintptr_t tlab_bump_end[HL_GC_TLAB_CLASSES];
    HlGcTlabView tlab_view;
    int suspended;
    HlGcTlsRoot *tls_roots;
    size_t tls_roots_len;
    size_t tls_roots_cap;
    struct HlGcThread *next;
} HlGcThread;

static HlGcTlsRootCb *g_tls_root_cbs = NULL;
static size_t g_tls_root_cbs_len = 0;
static size_t g_tls_root_cbs_cap = 0;

static INIT_ONCE g_gc_lock_once = INIT_ONCE_STATIC_INIT;
static CRITICAL_SECTION g_gc_lock;
static int g_os_gc_inited = 0;
static volatile LONG g_gc_thread_count = 0;
static DWORD g_gc_fls_idx = FLS_OUT_OF_INDEXES;
static HlGcThread *g_gc_threads = NULL;
#if defined(_MSC_VER)
static __declspec(thread) HlGcThread *t_hl_gc_self = NULL;
#else
static __thread HlGcThread *t_hl_gc_self = NULL;
#endif

static BOOL CALLBACK hl_init_gc_lock_cb(PINIT_ONCE once, PVOID param, PVOID *ctx) {
    (void)once;
    (void)param;
    (void)ctx;
    InitializeCriticalSection(&g_gc_lock);
    return TRUE;
}

static void hl_query_current_stack(uintptr_t *out_lo, uintptr_t *out_hi) {
    volatile uintptr_t anchor = 0;
    uintptr_t sp = (uintptr_t)&anchor;
    ULONG_PTR low = 0;
    ULONG_PTR high = 0;
    GetCurrentThreadStackLimits(&low, &high);

    uintptr_t lo = (uintptr_t)low;
    uintptr_t hi = (uintptr_t)high;
    if (hi == 0 || sp < lo || sp >= hi) {
        MEMORY_BASIC_INFORMATION mbi;
        if (VirtualQuery((LPCVOID)sp, &mbi, sizeof(mbi)) != 0) {
            lo = (uintptr_t)mbi.AllocationBase;
            hi = (uintptr_t)mbi.BaseAddress + (uintptr_t)mbi.RegionSize;
        } else {
            lo = sp > (1024 * 64) ? (sp - (1024 * 64)) : 0;
            hi = (sp + 4095) & ~(uintptr_t)4095;
        }
    }
    *out_lo = lo;
    *out_hi = hi;
}

static HlGcThread *hl_find_thread_unlocked(DWORD tid) {
    for (HlGcThread *cur = g_gc_threads; cur != NULL; cur = cur->next) {
        if (cur->tid == tid) return cur;
    }
    return NULL;
}

static HlGcThread *hl_register_current_thread_locked(uintptr_t lo, uintptr_t hi) {
    DWORD tid = GetCurrentThreadId();
    HlGcThread *existing = hl_find_thread_unlocked(tid);
    if (existing != NULL) {
        t_hl_gc_self = existing;
        hl_gc_set_thread_tlab(&existing->tlab_view);
        if (g_gc_fls_idx != FLS_OUT_OF_INDEXES) {
            (void)FlsSetValue(g_gc_fls_idx, existing);
        }
        return existing;
    }

    HlGcThread *node = (HlGcThread *)calloc(1, sizeof(HlGcThread));
    if (!node) hl_panic("out of memory registering Win32 GC thread");

    HANDLE hDup = NULL;
    (void)DuplicateHandle(
        GetCurrentProcess(),
        GetCurrentThread(),
        GetCurrentProcess(),
        &hDup,
        THREAD_SUSPEND_RESUME | THREAD_GET_CONTEXT | THREAD_QUERY_INFORMATION,
        FALSE,
        0
    );

    node->tid = tid;
    node->hThread = hDup;
    node->stack_lo = lo;
    node->stack_hi = hi;
    node->tlab_view.counts = &node->tlab_counts[0];
    node->tlab_view.slots = &node->tlab_slots[0];
    node->tlab_view.bump_cur = &node->tlab_bump_cur[0];
    node->tlab_view.bump_end = &node->tlab_bump_end[0];
    node->next = g_gc_threads;
    g_gc_threads = node;
    InterlockedIncrement(&g_gc_thread_count);
    t_hl_gc_self = node;
    hl_gc_set_thread_tlab(&node->tlab_view);
    if (g_gc_fls_idx != FLS_OUT_OF_INDEXES) {
        (void)FlsSetValue(g_gc_fls_idx, node);
    }
    return node;
}

static void hl_unregister_current_thread_locked(void) {
    t_hl_gc_self = NULL;
    hl_gc_set_thread_tlab(NULL);
    if (g_gc_fls_idx != FLS_OUT_OF_INDEXES) {
        (void)FlsSetValue(g_gc_fls_idx, NULL);
    }
    DWORD tid = GetCurrentThreadId();
    HlGcThread **pp = &g_gc_threads;
    while (*pp != NULL) {
        HlGcThread *cur = *pp;
        if (cur->tid == tid) {
            *pp = cur->next;
            hl_gc_unregister_tlab(&cur->tlab_view);
            InterlockedDecrement(&g_gc_thread_count);
            if (cur->hThread != NULL) CloseHandle(cur->hThread);
            free(cur->tls_roots);
            free(cur);
            return;
        }
        pp = &cur->next;
    }
}

static VOID WINAPI hl_gc_thread_fls_dtor(PVOID val) {
    if (!val) return;
    hl_os_gc_lock();
    hl_unregister_current_thread_locked();
    hl_os_gc_unlock();
}

void hl_os_gc_init(void) {
    if (g_os_gc_inited) return;
    g_os_gc_inited = 1;
    if (g_gc_fls_idx == FLS_OUT_OF_INDEXES) {
        g_gc_fls_idx = FlsAlloc(hl_gc_thread_fls_dtor);
    }
    uintptr_t lo = 0, hi = 0;
    hl_query_current_stack(&lo, &hi);
    (void)hl_register_current_thread_locked(lo, hi);
}

static volatile LONG g_gc_multithreaded = 0;

void hl_os_gc_set_multithreaded(void) {
    InterlockedExchange(&g_gc_multithreaded, 1);
}

void hl_os_gc_add_thread_root(void *ptr, size_t size) {
    if (!ptr || size == 0) return;
    hl_os_gc_lock();
    hl_os_gc_init();
    DWORD tid = GetCurrentThreadId();
    HlGcThread *t = NULL;
    for (HlGcThread *cur = g_gc_threads; cur != NULL; cur = cur->next) {
        if (cur->tid == tid) {
            t = cur;
            break;
        }
    }
    if (!t) {
        uintptr_t lo = 0, hi = 0;
        hl_query_current_stack(&lo, &hi);
        t = hl_register_current_thread_locked(lo, hi);
    }
    for (size_t i = 0; i < t->tls_roots_len; i++) {
        if (t->tls_roots[i].ptr == ptr) {
            if (size > t->tls_roots[i].size) t->tls_roots[i].size = size;
            hl_os_gc_unlock();
            return;
        }
    }
    if (t->tls_roots_len >= t->tls_roots_cap) {
        size_t ncap = t->tls_roots_cap == 0 ? 8 : t->tls_roots_cap * 2;
        HlGcTlsRoot *nr = (HlGcTlsRoot *)realloc(t->tls_roots, ncap * sizeof(HlGcTlsRoot));
        if (!nr) {
            hl_os_gc_unlock();
            hl_panic("out of memory registering TLS root");
        }
        t->tls_roots = nr;
        t->tls_roots_cap = ncap;
    }
    t->tls_roots[t->tls_roots_len].ptr = ptr;
    t->tls_roots[t->tls_roots_len].size = size;
    t->tls_roots_len++;
    hl_os_gc_unlock();
}

void hl_os_gc_register_tls_roots_fn(void (*cb)(void)) {
    if (!cb) return;
    hl_os_gc_lock();
    hl_os_gc_init();
    int found = 0;
    for (size_t i = 0; i < g_tls_root_cbs_len; i++) {
        if (g_tls_root_cbs[i] == cb) {
            found = 1;
            break;
        }
    }
    if (!found) {
        if (g_tls_root_cbs_len >= g_tls_root_cbs_cap) {
            size_t ncap = g_tls_root_cbs_cap == 0 ? 8 : g_tls_root_cbs_cap * 2;
            HlGcTlsRootCb *ncbs = (HlGcTlsRootCb *)realloc(g_tls_root_cbs, ncap * sizeof(HlGcTlsRootCb));
            if (!ncbs) {
                hl_os_gc_unlock();
                hl_panic("out of memory registering TLS root callback");
            }
            g_tls_root_cbs = ncbs;
            g_tls_root_cbs_cap = ncap;
        }
        g_tls_root_cbs[g_tls_root_cbs_len++] = cb;
    }
    hl_os_gc_unlock();
    cb();
}

static void hl_ensure_gc_lock(void) {
    InitOnceExecuteOnce(&g_gc_lock_once, hl_init_gc_lock_cb, NULL, NULL);
}

void hl_os_gc_lock(void) {
    hl_ensure_gc_lock();
    EnterCriticalSection(&g_gc_lock);
}

void hl_os_gc_unlock(void) {
    hl_ensure_gc_lock();
    LeaveCriticalSection(&g_gc_lock);
}

HlGcTlabView *hl_os_gc_tlab(void) {
    HlGcThread *me = t_hl_gc_self;
    return me != NULL ? &me->tlab_view : NULL;
}

size_t hl_os_gc_thread_count(void) {
    LONG v = InterlockedCompareExchange(&g_gc_thread_count, 0, 0);
    return v > 0 ? (size_t)v : 0;
}

void *hl_os_gc_alloc_slab(size_t size) {
    return VirtualAlloc(NULL, size, MEM_COMMIT | MEM_RESERVE, PAGE_READWRITE);
}

void hl_os_gc_free_slab(void *ptr, size_t size) {
    (void)size;
    if (ptr != NULL) {
        (void)VirtualFree(ptr, 0, MEM_RELEASE);
    }
}

size_t hl_os_atomic_load_usize(size_t *p) {
#if defined(_WIN64)
    return (size_t)InterlockedCompareExchange64((volatile LONG64 *)p, 0, 0);
#else
    return (size_t)InterlockedCompareExchange((volatile LONG *)p, 0, 0);
#endif
}

void hl_os_atomic_store_usize(size_t *p, size_t v) {
#if defined(_WIN64)
    (void)InterlockedExchange64((volatile LONG64 *)p, (LONG64)v);
#else
    (void)InterlockedExchange((volatile LONG *)p, (LONG)v);
#endif
}

static void hl_scan_context_gprs(const CONTEXT *ctx, HlGcMarkFn mark_cb) {
#if defined(_M_X64) || defined(__x86_64__)
    uintptr_t regs[16];
    regs[0] = (uintptr_t)ctx->Rax;
    regs[1] = (uintptr_t)ctx->Rbx;
    regs[2] = (uintptr_t)ctx->Rcx;
    regs[3] = (uintptr_t)ctx->Rdx;
    regs[4] = (uintptr_t)ctx->Rsi;
    regs[5] = (uintptr_t)ctx->Rdi;
    regs[6] = (uintptr_t)ctx->Rbp;
    regs[7] = (uintptr_t)ctx->Rsp;
    regs[8] = (uintptr_t)ctx->R8;
    regs[9] = (uintptr_t)ctx->R9;
    regs[10] = (uintptr_t)ctx->R10;
    regs[11] = (uintptr_t)ctx->R11;
    regs[12] = (uintptr_t)ctx->R12;
    regs[13] = (uintptr_t)ctx->R13;
    regs[14] = (uintptr_t)ctx->R14;
    regs[15] = (uintptr_t)ctx->R15;
    mark_cb((uintptr_t)&regs[0], (uintptr_t)&regs[16]);
    M128A xmms[16];
    xmms[0] = ctx->Xmm0;
    xmms[1] = ctx->Xmm1;
    xmms[2] = ctx->Xmm2;
    xmms[3] = ctx->Xmm3;
    xmms[4] = ctx->Xmm4;
    xmms[5] = ctx->Xmm5;
    xmms[6] = ctx->Xmm6;
    xmms[7] = ctx->Xmm7;
    xmms[8] = ctx->Xmm8;
    xmms[9] = ctx->Xmm9;
    xmms[10] = ctx->Xmm10;
    xmms[11] = ctx->Xmm11;
    xmms[12] = ctx->Xmm12;
    xmms[13] = ctx->Xmm13;
    xmms[14] = ctx->Xmm14;
    xmms[15] = ctx->Xmm15;
    mark_cb((uintptr_t)&xmms[0], (uintptr_t)&xmms[16]);
#elif defined(_M_ARM64) || defined(__aarch64__)
    uintptr_t regs[32];
    for (int i = 0; i < 29; i++) {
        regs[i] = (uintptr_t)ctx->X[i];
    }
    regs[29] = (uintptr_t)ctx->Fp;
    regs[30] = (uintptr_t)ctx->Lr;
    regs[31] = (uintptr_t)ctx->Sp;
    mark_cb((uintptr_t)&regs[0], (uintptr_t)&regs[32]);
    uintptr_t vregs[64];
    size_t vbytes = sizeof(ctx->V);
    if (vbytes > sizeof(vregs)) vbytes = sizeof(vregs);
    memcpy(vregs, ctx->V, vbytes);
    mark_cb((uintptr_t)&vregs[0], (uintptr_t)&vregs[0] + vbytes);
#elif defined(_M_IX86) || defined(__i386__)
    uintptr_t regs[8];
    regs[0] = (uintptr_t)ctx->Eax;
    regs[1] = (uintptr_t)ctx->Ebx;
    regs[2] = (uintptr_t)ctx->Ecx;
    regs[3] = (uintptr_t)ctx->Edx;
    regs[4] = (uintptr_t)ctx->Esi;
    regs[5] = (uintptr_t)ctx->Edi;
    regs[6] = (uintptr_t)ctx->Ebp;
    regs[7] = (uintptr_t)ctx->Esp;
    mark_cb((uintptr_t)&regs[0], (uintptr_t)&regs[8]);
#else
    mark_cb((uintptr_t)ctx, (uintptr_t)ctx + sizeof(CONTEXT));
#endif
}

#if defined(_MSC_VER)
__declspec(noinline)
#else
__attribute__((noinline))
#endif
static void hl_os_gc_scan_self(uintptr_t stack_lo, uintptr_t stack_hi, HlGcMarkFn mark_cb) {
#if defined(_MSC_VER)
    __declspec(align(16)) CONTEXT ctx;
#else
    __attribute__((aligned(16))) CONTEXT ctx;
#endif
    memset(&ctx, 0, sizeof(ctx));
    RtlCaptureContext(&ctx);
    hl_scan_context_gprs(&ctx, mark_cb);

    volatile uintptr_t marker = 0;
    uintptr_t sp = (uintptr_t)&marker;
    if (sp < stack_lo) sp = stack_lo;
    if (sp < stack_hi) {
        mark_cb(sp, stack_hi);
    }
}

static void hl_win_scan_committed_range(uintptr_t lo, uintptr_t hi, HlGcMarkFn mark_cb) {
    uintptr_t cur = lo;
    while (cur < hi) {
        MEMORY_BASIC_INFORMATION mbi;
        if (VirtualQuery((LPCVOID)cur, &mbi, sizeof(mbi)) == 0 || mbi.RegionSize == 0) {
            break;
        }
        uintptr_t reg_end = (uintptr_t)mbi.BaseAddress + (uintptr_t)mbi.RegionSize;
        if (reg_end > hi) reg_end = hi;
        if (mbi.State == MEM_COMMIT &&
            (mbi.Protect & (PAGE_GUARD | PAGE_NOACCESS)) == 0 &&
            cur < reg_end) {
            mark_cb(cur, reg_end);
        }
        if (reg_end <= cur) break;
        cur = reg_end;
    }
}

static void hl_win_scan_thread_tlab(const HlGcThread *t, HlGcMarkFn mark_cb, HlGcMarkFn bump_cb) {
    for (int c = 0; c < HL_GC_TLAB_CLASSES; c++) {
        size_t cnt = t->tlab_counts[c];
        if (cnt > 0) {
            size_t lim = cnt <= HL_GC_TLAB_CAP ? cnt : HL_GC_TLAB_CAP;
            uintptr_t sbase = (uintptr_t)&t->tlab_slots[c * HL_GC_TLAB_CAP];
            mark_cb(sbase, sbase + lim * sizeof(void *));
        }
        if (bump_cb != NULL) {
            uintptr_t bcur = t->tlab_bump_cur[c];
            uintptr_t bend = t->tlab_bump_end[c];
            if (bcur != 0 && bcur < bend) {
                bump_cb(bcur, bend);
            }
        }
    }
}

void hl_os_gc_stop_and_scan_ex(HlGcMarkFn mark_cb, HlGcMarkFn bump_cb) {
    if (!mark_cb) return;
    hl_os_gc_init();

    DWORD self_tid = GetCurrentThreadId();
    HlGcThread *self_node = hl_find_thread_unlocked(self_tid);
    if (!self_node) {
        uintptr_t lo = 0, hi = 0;
        hl_query_current_stack(&lo, &hi);
        self_node = hl_register_current_thread_locked(lo, hi);
    }

    for (HlGcThread *t = g_gc_threads; t != NULL; t = t->next) {
        t->suspended = 0;
        if (t->tid == self_tid || t->hThread == NULL) continue;
        if (SuspendThread(t->hThread) != (DWORD)-1) {
            t->suspended = 1;
        }
    }

    for (HlGcThread *t = g_gc_threads; t != NULL; t = t->next) {
        for (size_t ri = 0; ri < t->tls_roots_len; ri++) {
            HlGcTlsRoot *r = &t->tls_roots[ri];
            if (r->ptr != NULL && r->size > 0) {
                uintptr_t rp = (uintptr_t)r->ptr;
                if (r->size <= UINTPTR_MAX - rp) {
                    mark_cb(rp, rp + r->size);
                }
            }
        }
        if (t->tid == self_tid) {
            hl_win_scan_thread_tlab(t, mark_cb, bump_cb);
            continue;
        }
        if (!t->suspended || t->hThread == NULL) continue;
#if defined(_MSC_VER)
        __declspec(align(16)) CONTEXT ctx;
#else
        __attribute__((aligned(16))) CONTEXT ctx;
#endif
        memset(&ctx, 0, sizeof(ctx));
        ctx.ContextFlags = CONTEXT_FULL;
        // GetThreadContext synchronizes Windows's asynchronous SuspendThread before reading TLAB state.
        BOOL got_ctx = GetThreadContext(t->hThread, &ctx);
        hl_win_scan_thread_tlab(t, mark_cb, bump_cb);
        if (got_ctx) {
            hl_scan_context_gprs(&ctx, mark_cb);
#if defined(_M_X64) || defined(__x86_64__)
            uintptr_t sp = (uintptr_t)ctx.Rsp;
#elif defined(_M_ARM64) || defined(__aarch64__)
            uintptr_t sp = (uintptr_t)ctx.Sp;
#elif defined(_M_IX86) || defined(__i386__)
            uintptr_t sp = (uintptr_t)ctx.Esp;
#else
            uintptr_t sp = t->stack_lo;
#endif
            if (sp >= t->stack_lo && sp < t->stack_hi) {
                mark_cb(sp, t->stack_hi);
            } else {
                hl_win_scan_committed_range(t->stack_lo, t->stack_hi, mark_cb);
            }
        } else {
            hl_win_scan_committed_range(t->stack_lo, t->stack_hi, mark_cb);
        }
    }

    hl_os_gc_scan_self(self_node->stack_lo, self_node->stack_hi, mark_cb);
}

void hl_os_gc_stop_and_scan(HlGcMarkFn mark_cb) {
    hl_os_gc_stop_and_scan_ex(mark_cb, NULL);
}

void hl_os_gc_resume_world(void) {
    for (HlGcThread *t = g_gc_threads; t != NULL; t = t->next) {
        if (t->suspended && t->hThread != NULL) {
            t->suspended = 0;
            (void)ResumeThread(t->hThread);
        }
    }
}

/* ---------- Portable Win32 Threading Primitives ---------- */

typedef struct HlWinThreadStart {
    HlThreadStartFn fn;
    void *arg;
    HANDLE ready_event;
} HlWinThreadStart;

static DWORD WINAPI hl_win_thread_trampoline(LPVOID raw) {
    HlWinThreadStart *st = (HlWinThreadStart *)raw;
    HlThreadStartFn fn = st->fn;
    void *volatile arg_keep = st->arg;
    HANDLE ready_ev = st->ready_event;

    uintptr_t lo = 0, hi = 0;
    hl_query_current_stack(&lo, &hi);

    hl_os_gc_lock();
    hl_os_gc_init();
    (void)hl_register_current_thread_locked(lo, hi);
    size_t cb_count = g_tls_root_cbs_len;
    HlGcTlsRootCb *cbs = NULL;
    if (cb_count > 0 && g_tls_root_cbs != NULL) {
        cbs = (HlGcTlsRootCb *)malloc(cb_count * sizeof(HlGcTlsRootCb));
        if (cbs) memcpy(cbs, g_tls_root_cbs, cb_count * sizeof(HlGcTlsRootCb));
    }
    hl_os_gc_unlock();
    if (cbs) {
        for (size_t i = 0; i < cb_count; i++) {
            if (cbs[i]) cbs[i]();
        }
        free(cbs);
    }

    (void)SetEvent(ready_ev);

    (void)fn((void *)arg_keep);

    hl_os_gc_lock();
    hl_unregister_current_thread_locked();
    hl_os_gc_unlock();
    return 0;
}

int32_t hl_thread_spawn(HlThreadStartFn fn, void *arg, uint64_t *out_handle) {
    if (!fn || !out_handle) return -1;
    *out_handle = 0;

    void *volatile arg_pin = arg;

    uintptr_t parent_lo = 0, parent_hi = 0;
    hl_query_current_stack(&parent_lo, &parent_hi);
    InterlockedExchange(&g_gc_multithreaded, 1);
    hl_os_gc_lock();
    hl_os_gc_init();
    (void)hl_register_current_thread_locked(parent_lo, parent_hi);
    hl_gc_notify_multithreaded_locked();
    hl_os_gc_unlock();

    HlWinThreadStart *st = (HlWinThreadStart *)malloc(sizeof(HlWinThreadStart));
    if (!st) return -1;
    st->fn = fn;
    st->arg = arg;
    st->ready_event = CreateEventA(NULL, TRUE, FALSE, NULL);
    if (!st->ready_event) {
        free(st);
        return -1;
    }

    HANDLE h = CreateThread(NULL, 0, hl_win_thread_trampoline, st, 0, NULL);
    if (!h) {
        CloseHandle(st->ready_event);
        free(st);
        return -1;
    }

    WaitForSingleObject(st->ready_event, INFINITE);
    CloseHandle(st->ready_event);
    free(st);
    (void)arg_pin;

    *out_handle = (uint64_t)(uintptr_t)h;
    return 0;
}

int32_t hl_thread_join(uint64_t handle) {
    if (handle == 0) return -1;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    DWORD wr = WaitForSingleObject(h, INFINITE);
    CloseHandle(h);
    return wr == WAIT_OBJECT_0 ? 0 : -1;
}

void *hl_mutex_new(void) {
    CRITICAL_SECTION *cs = (CRITICAL_SECTION *)malloc(sizeof(CRITICAL_SECTION));
    if (!cs) hl_panic("out of memory allocating mutex");
    InitializeCriticalSection(cs);
    return cs;
}

void hl_mutex_lock(void *mtx) {
    if (mtx) EnterCriticalSection((CRITICAL_SECTION *)mtx);
}

void hl_mutex_unlock(void *mtx) {
    if (mtx) LeaveCriticalSection((CRITICAL_SECTION *)mtx);
}

void hl_mutex_destroy(void *mtx) {
    if (!mtx) return;
    DeleteCriticalSection((CRITICAL_SECTION *)mtx);
    free(mtx);
}

void *hl_cond_new(void) {
    CONDITION_VARIABLE *cv = (CONDITION_VARIABLE *)malloc(sizeof(CONDITION_VARIABLE));
    if (!cv) hl_panic("out of memory allocating condvar");
    InitializeConditionVariable(cv);
    return cv;
}

void hl_cond_wait(void *cv, void *mtx) {
    if (cv && mtx) {
        (void)SleepConditionVariableCS((CONDITION_VARIABLE *)cv, (CRITICAL_SECTION *)mtx, INFINITE);
    }
}

void hl_cond_signal(void *cv) {
    if (cv) WakeConditionVariable((CONDITION_VARIABLE *)cv);
}

void hl_cond_broadcast(void *cv) {
    if (cv) WakeAllConditionVariable((CONDITION_VARIABLE *)cv);
}

void hl_cond_destroy(void *cv) {
    free(cv);
}

/* ---------- Chunked File Handles, FS Extras, CSPRNG, Signals & Piped Spawn ---------- */

const char *hl_os_name(void) {
    return "windows";
}

const char *hl_arch_name(void) {
#if defined(_M_ARM64) || defined(__aarch64__)
    return "aarch64";
#elif defined(_M_ARM) || defined(__arm__)
    return "arm";
#elif defined(_M_IX86) || defined(__i386__)
    return "x86";
#else
    return "x86_64";
#endif
}

uint32_t hl_cpu_count(void) {
#ifdef ALL_PROCESSOR_GROUPS
    DWORD active = GetActiveProcessorCount(ALL_PROCESSOR_GROUPS);
    if (active > 0) return (uint32_t)active;
#endif
    SYSTEM_INFO si;
    GetSystemInfo(&si);
    return si.dwNumberOfProcessors > 0 ? (uint32_t)si.dwNumberOfProcessors : 1u;
}

uint64_t hl_cpu_arm_caps(void) {
#if defined(_M_ARM64) || defined(__aarch64__)
    uint64_t caps = 0;
    if (IsProcessorFeaturePresent(19)) caps |= (1ULL << 0); /* PF_ARM_NEON_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(30)) { /* PF_ARM_V8_CRYPTO_INSTRUCTIONS_AVAILABLE */
        caps |= (1ULL << 1) | (1ULL << 2) | (1ULL << 3) | (1ULL << 4);
    }
    if (IsProcessorFeaturePresent(31)) caps |= (1ULL << 5); /* PF_ARM_V8_CRC32_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(34)) caps |= (1ULL << 6); /* PF_ARM_V81_ATOMIC_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(43)) caps |= (1ULL << 8); /* PF_ARM_V82_DP_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(46)) caps |= (1ULL << 12); /* PF_ARM_SVE_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(47)) caps |= (1ULL << 13); /* PF_ARM_SVE2_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(64)) caps |= (1ULL << 10); /* PF_ARM_SHA3_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(65)) caps |= (1ULL << 9); /* PF_ARM_SHA512_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(66)) caps |= (1ULL << 14); /* PF_ARM_V82_I8MM_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(67)) caps |= (1ULL << 7); /* PF_ARM_V82_FP16_INSTRUCTIONS_AVAILABLE */
    if (IsProcessorFeaturePresent(68)) caps |= (1ULL << 15); /* PF_ARM_V86_BF16_INSTRUCTIONS_AVAILABLE */
    return caps;
#elif defined(_M_ARM) || defined(__arm__)
    return IsProcessorFeaturePresent(19) ? (1ULL << 0) : 0ULL;
#else
    return 0ULL;
#endif
}

void hl_process_exit(int32_t code) {
    fflush(NULL);
    exit((int)code);
}

void hl_os_write_stdout(const char *data, size_t len) {
    if (data && len > 0) {
        (void)fwrite(data, 1, len, stdout);
    }
}

void hl_os_flush_stdout(void) {
    (void)fflush(stdout);
}

static wchar_t *hl_win_utf8_to_wide(const char *s) {
    if (!s) return NULL;
    int need = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, s, -1, NULL, 0);
    if (need <= 0) return NULL;
    wchar_t *w = (wchar_t *)malloc((size_t)need * sizeof(wchar_t));
    if (!w) return NULL;
    if (MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, s, -1, w, need) <= 0) {
        free(w);
        return NULL;
    }
    return w;
}

static int64_t hl_win_neg_err(void) {
    DWORD e = GetLastError();
    if (e == 0) return -1;
    return -(int64_t)e;
}

#ifndef ERROR_CANT_RESOLVE_FILENAME
#define ERROR_CANT_RESOLVE_FILENAME 1921L
#endif

static int hl_win_is_reparse_handle(HANDLE h) {
    BY_HANDLE_FILE_INFORMATION fi;
    if (GetFileInformationByHandle(h, &fi)) {
        return (fi.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT) != 0;
    }
    return GetFileType(h) == FILE_TYPE_DISK;
}

int64_t hl_file_open(const char *path, int32_t flags, int32_t mode) {
    (void)mode;
    if (!path || path[0] == '\0') return -ERROR_INVALID_PARAMETER;
    wchar_t *wpath = hl_win_utf8_to_wide(path);
    if (!wpath) return -ERROR_OUTOFMEMORY;

    int read_f = (flags & 1) != 0;
    int write_f = (flags & 2) != 0;
    int create_f = (flags & 4) != 0;
    int trunc_f = (flags & 8) != 0;
    int append_f = (flags & 16) != 0;
    int excl_f = (flags & 32) != 0;
    int nofollow_f = ((flags & 64) != 0) || (create_f && excl_f);

    DWORD access = 0;
    if (read_f) access |= GENERIC_READ;
    if (write_f) access |= GENERIC_WRITE;
    if (access == 0) access = GENERIC_READ;
    if (nofollow_f) access |= FILE_READ_ATTRIBUTES;

    DWORD share = FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE;
    DWORD disp = OPEN_EXISTING;
    if (create_f && excl_f) {
        disp = CREATE_NEW;
    } else if (create_f && trunc_f) {
        disp = CREATE_ALWAYS;
    } else if (create_f) {
        disp = OPEN_ALWAYS;
    } else if (trunc_f) {
        disp = TRUNCATE_EXISTING;
    }

    DWORD file_flags = FILE_ATTRIBUTE_NORMAL;
    if (nofollow_f) {
        file_flags |= FILE_FLAG_OPEN_REPARSE_POINT;
        if (disp != CREATE_NEW) {
            DWORD pre_attrs = GetFileAttributesW(wpath);
            if (pre_attrs != INVALID_FILE_ATTRIBUTES &&
                (pre_attrs & FILE_ATTRIBUTE_REPARSE_POINT) != 0) {
                free(wpath);
                return -(int64_t)ERROR_CANT_RESOLVE_FILENAME;
            }
        }
    }

    if (append_f) {
        /* Omit FILE_WRITE_DATA so Win32 WriteFile atomically appends to EOF. */
        DWORD append_access = FILE_APPEND_DATA | FILE_WRITE_ATTRIBUTES | SYNCHRONIZE;
        if (read_f) append_access |= GENERIC_READ;
        if (nofollow_f) append_access |= FILE_READ_ATTRIBUTES;

        if (trunc_f && !(create_f && excl_f)) {
            /* CREATE_ALWAYS and TRUNCATE_EXISTING require GENERIC_WRITE to truncate;
             * truncate first, then reopen the handle with append-only write rights. */
            HANDLE h_trunc = CreateFileW(
                wpath,
                GENERIC_WRITE | (nofollow_f ? FILE_READ_ATTRIBUTES : 0),
                share,
                NULL,
                disp,
                file_flags,
                NULL
            );
            if (h_trunc == INVALID_HANDLE_VALUE) {
                DWORD e = GetLastError();
                free(wpath);
                return e == 0 ? -1 : -(int64_t)e;
            }
            if (nofollow_f && hl_win_is_reparse_handle(h_trunc)) {
                CloseHandle(h_trunc);
                free(wpath);
                return -(int64_t)ERROR_CANT_RESOLVE_FILENAME;
            }
            HANDLE h_app = ReOpenFile(h_trunc, append_access, share, 0);
            CloseHandle(h_trunc);
            if (h_app == INVALID_HANDLE_VALUE) {
                h_app = CreateFileW(
                    wpath,
                    append_access,
                    share,
                    NULL,
                    OPEN_EXISTING,
                    file_flags,
                    NULL
                );
            }
            DWORD err = (h_app == INVALID_HANDLE_VALUE) ? GetLastError() : 0;
            free(wpath);
            if (h_app == INVALID_HANDLE_VALUE) return err == 0 ? -1 : -(int64_t)err;
            if (nofollow_f && hl_win_is_reparse_handle(h_app)) {
                CloseHandle(h_app);
                return -(int64_t)ERROR_CANT_RESOLVE_FILENAME;
            }
            return (int64_t)(uintptr_t)h_app;
        }
        access = append_access;
    }

    HANDLE h = CreateFileW(
        wpath,
        access,
        share,
        NULL,
        disp,
        file_flags,
        NULL
    );
    DWORD err = (h == INVALID_HANDLE_VALUE) ? GetLastError() : 0;
    free(wpath);
    if (h == INVALID_HANDLE_VALUE) return err == 0 ? -1 : -(int64_t)err;
    if (nofollow_f && hl_win_is_reparse_handle(h)) {
        CloseHandle(h);
        return -(int64_t)ERROR_CANT_RESOLVE_FILENAME;
    }
    return (int64_t)(uintptr_t)h;
}

int32_t hl_file_close(int64_t handle) {
    if (handle < 0) return -ERROR_INVALID_HANDLE;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    return CloseHandle(h) ? 0 : (int32_t)hl_win_neg_err();
}

int64_t hl_file_read(int64_t handle, uint8_t *buf, size_t len) {
    if (handle < 0 || (!buf && len > 0)) return -ERROR_INVALID_PARAMETER;
    if (len == 0) return 0;
    DWORD cap = len > 0x40000000U ? 0x40000000U : (DWORD)len;
    DWORD got = 0;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    CRITICAL_SECTION *flk = (GetFileType(h) == FILE_TYPE_DISK) ? hl_file_lock_for(h) : NULL;
    if (flk) EnterCriticalSection(flk);
    BOOL ok = ReadFile(h, buf, cap, &got, NULL);
    DWORD e = ok ? 0 : GetLastError();
    if (flk) LeaveCriticalSection(flk);
    if (!ok) {
        if (e == ERROR_BROKEN_PIPE || e == ERROR_HANDLE_EOF) return 0;
        return -(int64_t)e;
    }
    return (int64_t)got;
}

int64_t hl_file_read_at(int64_t handle, uint8_t *buf, size_t len, int64_t offset) {
    if (handle < 0 || offset < 0 || (!buf && len > 0)) return -ERROR_INVALID_PARAMETER;
    if (len == 0) return 0;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    CRITICAL_SECTION *flk = hl_file_lock_for(h);
    EnterCriticalSection(flk);
    LARGE_INTEGER zero = {0};
    LARGE_INTEGER saved = {0};
    BOOL has_saved = SetFilePointerEx(h, zero, &saved, FILE_CURRENT);
    OVERLAPPED ov;
    memset(&ov, 0, sizeof(ov));
    ov.Offset = (DWORD)((uint64_t)offset & 0xFFFFFFFFULL);
    ov.OffsetHigh = (DWORD)(((uint64_t)offset >> 32) & 0xFFFFFFFFULL);
    DWORD cap = len > 0x40000000U ? 0x40000000U : (DWORD)len;
    DWORD got = 0;
    BOOL ok = ReadFile(h, buf, cap, &got, &ov);
    DWORD err = ok ? 0 : GetLastError();
    if (has_saved) {
        SetFilePointerEx(h, saved, NULL, FILE_BEGIN);
    }
    LeaveCriticalSection(flk);
    if (!ok) {
        if (err == ERROR_HANDLE_EOF) return 0;
        return err > 0 ? -(int64_t)err : -1;
    }
    return (int64_t)got;
}

int64_t hl_file_write(int64_t handle, const uint8_t *buf, size_t len) {
    if (handle < 0 || (!buf && len > 0)) return -ERROR_INVALID_PARAMETER;
    if (len == 0) return 0;
    DWORD cap = len > 0x40000000U ? 0x40000000U : (DWORD)len;
    DWORD wrote = 0;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    CRITICAL_SECTION *flk = (GetFileType(h) == FILE_TYPE_DISK) ? hl_file_lock_for(h) : NULL;
    if (flk) EnterCriticalSection(flk);
    BOOL ok = WriteFile(h, buf, cap, &wrote, NULL);
    DWORD err = ok ? 0 : GetLastError();
    if (flk) LeaveCriticalSection(flk);
    return ok ? (int64_t)wrote : (err > 0 ? -(int64_t)err : -1);
}

int64_t hl_file_write_at(int64_t handle, const uint8_t *buf, size_t len, int64_t offset) {
    if (handle < 0 || offset < 0 || (!buf && len > 0)) return -ERROR_INVALID_PARAMETER;
    if (len == 0) return 0;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    CRITICAL_SECTION *flk = hl_file_lock_for(h);
    EnterCriticalSection(flk);
    LARGE_INTEGER zero = {0};
    LARGE_INTEGER saved = {0};
    BOOL has_saved = SetFilePointerEx(h, zero, &saved, FILE_CURRENT);
    OVERLAPPED ov;
    memset(&ov, 0, sizeof(ov));
    ov.Offset = (DWORD)((uint64_t)offset & 0xFFFFFFFFULL);
    ov.OffsetHigh = (DWORD)(((uint64_t)offset >> 32) & 0xFFFFFFFFULL);
    DWORD cap = len > 0x40000000U ? 0x40000000U : (DWORD)len;
    DWORD wrote = 0;
    BOOL ok = WriteFile(h, buf, cap, &wrote, &ov);
    DWORD err = ok ? 0 : GetLastError();
    if (has_saved) {
        SetFilePointerEx(h, saved, NULL, FILE_BEGIN);
    }
    LeaveCriticalSection(flk);
    if (!ok) return err > 0 ? -(int64_t)err : -1;
    return (int64_t)wrote;
}

int64_t hl_file_seek(int64_t handle, int64_t offset, int32_t whence) {
    if (handle < 0) return -ERROR_INVALID_HANDLE;
    DWORD mm = FILE_BEGIN;
    if (whence == 1) mm = FILE_CURRENT;
    else if (whence == 2) mm = FILE_END;
    else if (whence != 0) return -ERROR_INVALID_PARAMETER;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    CRITICAL_SECTION *flk = hl_file_lock_for(h);
    EnterCriticalSection(flk);
    LARGE_INTEGER li;
    LARGE_INTEGER out_pos;
    li.QuadPart = offset;
    out_pos.QuadPart = 0;
    BOOL ok = SetFilePointerEx(h, li, &out_pos, mm);
    int64_t err = ok ? 0 : hl_win_neg_err();
    LeaveCriticalSection(flk);
    if (!ok) return err;
    return (int64_t)out_pos.QuadPart;
}

int32_t hl_file_sync(int64_t handle) {
    if (handle < 0) return -ERROR_INVALID_HANDLE;
    return FlushFileBuffers((HANDLE)(uintptr_t)handle) ? 0 : (int32_t)hl_win_neg_err();
}

int64_t hl_file_handle_size(int64_t handle) {
    if (handle < 0) return -ERROR_INVALID_HANDLE;
    LARGE_INTEGER sz;
    sz.QuadPart = 0;
    if (!GetFileSizeEx((HANDLE)(uintptr_t)handle, &sz)) return hl_win_neg_err();
    return (int64_t)sz.QuadPart;
}

int32_t hl_file_truncate(int64_t handle, int64_t size) {
    if (handle < 0 || size < 0) return -ERROR_INVALID_PARAMETER;
    HANDLE h = (HANDLE)(uintptr_t)handle;
    LARGE_INTEGER zero;
    LARGE_INTEGER orig;
    LARGE_INTEGER pos;
    zero.QuadPart = 0;
    orig.QuadPart = 0;
    pos.QuadPart = size;
    CRITICAL_SECTION *flk = hl_file_lock_for(h);
    EnterCriticalSection(flk);
    if (!SetFilePointerEx(h, zero, &orig, FILE_CURRENT)) {
        int64_t rc = hl_win_neg_err();
        LeaveCriticalSection(flk);
        return (int32_t)rc;
    }
    if (!SetFilePointerEx(h, pos, NULL, FILE_BEGIN)) {
        int64_t rc = hl_win_neg_err();
        LeaveCriticalSection(flk);
        return (int32_t)rc;
    }
    BOOL ok = SetEndOfFile(h);
    DWORD err = ok ? 0 : GetLastError();
    if (orig.QuadPart > size) orig.QuadPart = size;
    (void)SetFilePointerEx(h, orig, NULL, FILE_BEGIN);
    LeaveCriticalSection(flk);
    return ok ? 0 : (err > 0 ? -(int32_t)err : -1);
}

int64_t hl_file_std_handle(int32_t which) {
    DWORD id = STD_INPUT_HANDLE;
    if (which == 1) id = STD_OUTPUT_HANDLE;
    else if (which == 2) id = STD_ERROR_HANDLE;
    else if (which != 0) return -1;
    HANDLE h = GetStdHandle(id);
    if (!h || h == INVALID_HANDLE_VALUE) return -1;
    return (int64_t)(uintptr_t)h;
}

int32_t hl_file_is_pipe(int64_t handle) {
    if (handle < 0) return 0;
    return GetFileType((HANDLE)(uintptr_t)handle) == FILE_TYPE_PIPE ? 1 : 0;
}

int32_t hl_fs_rename(const char *old_path, const char *new_path) {
    if (!old_path || !new_path) return -ERROR_INVALID_PARAMETER;
    wchar_t *wo = hl_win_utf8_to_wide(old_path);
    wchar_t *wn = hl_win_utf8_to_wide(new_path);
    if (!wo || !wn) {
        free(wo);
        free(wn);
        return -ERROR_OUTOFMEMORY;
    }
    BOOL ok = MoveFileExW(wo, wn, MOVEFILE_REPLACE_EXISTING);
    DWORD err = ok ? 0 : GetLastError();
    free(wo);
    free(wn);
    return ok ? 0 : (err > 0 ? -(int32_t)err : -1);
}

int32_t hl_fs_chmod(const char *path, int32_t mode) {
    (void)mode;
    if (!path) return -ERROR_INVALID_PARAMETER;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -ERROR_OUTOFMEMORY;
    DWORD attrs = GetFileAttributesW(wp);
    free(wp);
    return attrs != INVALID_FILE_ATTRIBUTES ? 0 : (int32_t)hl_win_neg_err();
}

int32_t hl_fs_symlink(const char *target, const char *link_path) {
    if (!target || !link_path) return -ERROR_INVALID_PARAMETER;
    wchar_t *wt = hl_win_utf8_to_wide(target);
    wchar_t *wl = hl_win_utf8_to_wide(link_path);
    if (!wt || !wl) {
        free(wt);
        free(wl);
        return -ERROR_OUTOFMEMORY;
    }
    DWORD attrs = INVALID_FILE_ATTRIBUTES;
    int is_abs = (wt[0] == L'\\' || wt[0] == L'/' || (wt[0] != L'\0' && wt[1] == L':'));
    if (!is_abs) {
        size_t l_len = wcslen(wl);
        size_t sep = l_len;
        while (sep > 0 && wl[sep - 1] != L'\\' && wl[sep - 1] != L'/') {
            sep--;
        }
        if (sep > 0) {
            size_t t_len = wcslen(wt);
            wchar_t *wjoined = (wchar_t *)malloc((sep + t_len + 1) * sizeof(wchar_t));
            if (wjoined) {
                memcpy(wjoined, wl, sep * sizeof(wchar_t));
                memcpy(wjoined + sep, wt, (t_len + 1) * sizeof(wchar_t));
                attrs = GetFileAttributesW(wjoined);
                free(wjoined);
            }
        }
    }
    if (attrs == INVALID_FILE_ATTRIBUTES) {
        attrs = GetFileAttributesW(wt);
    }
    DWORD flags = ((attrs != INVALID_FILE_ATTRIBUTES) && (attrs & FILE_ATTRIBUTE_DIRECTORY)) ? 1U : 0U;
    /* SYMBOLIC_LINK_FLAG_ALLOW_UNPRIVILEGED_CREATE = 0x2 */
    BOOL ok = CreateSymbolicLinkW(wl, wt, flags | 2U);
    DWORD err = ok ? 0 : GetLastError();
    free(wt);
    free(wl);
    return ok ? 0 : (err > 0 ? -(int32_t)err : -1);
}

typedef struct HlReparseDataBuffer {
    ULONG ReparseTag;
    USHORT ReparseDataLength;
    USHORT Reserved;
    union {
        struct {
            USHORT SubstituteNameOffset;
            USHORT SubstituteNameLength;
            USHORT PrintNameOffset;
            USHORT PrintNameLength;
            ULONG Flags;
            WCHAR PathBuffer[1];
        } Sym;
        struct {
            USHORT SubstituteNameOffset;
            USHORT SubstituteNameLength;
            USHORT PrintNameOffset;
            USHORT PrintNameLength;
            WCHAR PathBuffer[1];
        } Mnt;
    } u;
} HlReparseDataBuffer;

int64_t hl_fs_readlink(const char *path, char *buf, size_t cap) {
    if (!path || !buf || cap < 2) return -ERROR_INVALID_PARAMETER;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -ERROR_OUTOFMEMORY;
    DWORD attrs = GetFileAttributesW(wp);
    if (attrs == INVALID_FILE_ATTRIBUTES) {
        DWORD e = GetLastError();
        free(wp);
        return e > 0 ? -(int64_t)e : -1;
    }
    if ((attrs & FILE_ATTRIBUTE_REPARSE_POINT) == 0) {
        free(wp);
        return -ERROR_NOT_A_REPARSE_POINT;
    }
    HANDLE h = CreateFileW(
        wp,
        0,
        FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
        NULL,
        OPEN_EXISTING,
        FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT,
        NULL
    );
    free(wp);
    if (h == INVALID_HANDLE_VALUE) return hl_win_neg_err();

#if defined(_MSC_VER)
    __declspec(align(8)) unsigned char raw[16384];
#else
    _Alignas(8) unsigned char raw[16384];
#endif
    DWORD bytes_ret = 0;
    BOOL ok = DeviceIoControl(
        h,
        FSCTL_GET_REPARSE_POINT,
        NULL,
        0,
        raw,
        (DWORD)sizeof(raw),
        &bytes_ret,
        NULL
    );
    DWORD err = ok ? 0 : GetLastError();
    CloseHandle(h);
    if (!ok || bytes_ret < 20) return err > 0 ? -(int64_t)err : -1;

    const HlReparseDataBuffer *rdb = (const HlReparseDataBuffer *)raw;
    const WCHAR *target_w = NULL;
    size_t target_wchars = 0;
    size_t hdr_bytes = 0;
    size_t off_bytes = 0;
    size_t len_bytes = 0;
    if (rdb->ReparseTag == IO_REPARSE_TAG_SYMLINK) {
        hdr_bytes = (size_t)((const uint8_t *)rdb->u.Sym.PathBuffer - raw);
        if (rdb->u.Sym.PrintNameLength > 0) {
            off_bytes = rdb->u.Sym.PrintNameOffset;
            len_bytes = rdb->u.Sym.PrintNameLength;
        } else {
            off_bytes = rdb->u.Sym.SubstituteNameOffset;
            len_bytes = rdb->u.Sym.SubstituteNameLength;
        }
        if (((off_bytes | len_bytes) & (sizeof(WCHAR) - 1)) != 0 ||
            hdr_bytes > bytes_ret || off_bytes > bytes_ret - hdr_bytes || len_bytes > bytes_ret - hdr_bytes - off_bytes) {
            return -ERROR_INVALID_DATA;
        }
        target_w = rdb->u.Sym.PathBuffer + (off_bytes / sizeof(WCHAR));
        target_wchars = len_bytes / sizeof(WCHAR);
    } else if (rdb->ReparseTag == IO_REPARSE_TAG_MOUNT_POINT) {
        hdr_bytes = (size_t)((const uint8_t *)rdb->u.Mnt.PathBuffer - raw);
        if (rdb->u.Mnt.PrintNameLength > 0) {
            off_bytes = rdb->u.Mnt.PrintNameOffset;
            len_bytes = rdb->u.Mnt.PrintNameLength;
        } else {
            off_bytes = rdb->u.Mnt.SubstituteNameOffset;
            len_bytes = rdb->u.Mnt.SubstituteNameLength;
        }
        if (((off_bytes | len_bytes) & (sizeof(WCHAR) - 1)) != 0 ||
            hdr_bytes > bytes_ret || off_bytes > bytes_ret - hdr_bytes || len_bytes > bytes_ret - hdr_bytes - off_bytes) {
            return -ERROR_INVALID_DATA;
        }
        target_w = rdb->u.Mnt.PathBuffer + (off_bytes / sizeof(WCHAR));
        target_wchars = len_bytes / sizeof(WCHAR);
    } else {
        return -ERROR_NOT_A_REPARSE_POINT;
    }
    if (target_wchars >= 4 && target_w[0] == L'\\' && target_w[1] == L'?' &&
        target_w[2] == L'?' && target_w[3] == L'\\') {
        target_w += 4;
        target_wchars -= 4;
    }
    int ccap = (cap - 1) > (size_t)INT_MAX ? INT_MAX : (int)(cap - 1);
    int wlen = target_wchars > (size_t)INT_MAX ? INT_MAX : (int)target_wchars;
    int ulen = WideCharToMultiByte(CP_UTF8, 0, target_w, wlen, buf, ccap, NULL, NULL);
    if (ulen < 0 || (ulen == 0 && target_wchars > 0)) return hl_win_neg_err();
    buf[ulen] = '\0';
    return (int64_t)ulen;
}

int64_t hl_fs_realpath(const char *path, char *buf, size_t cap) {
    if (!path || !buf || cap < 2) return -ERROR_INVALID_PARAMETER;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -ERROR_OUTOFMEMORY;
    HANDLE h = CreateFileW(
        wp,
        0,
        FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
        NULL,
        OPEN_EXISTING,
        FILE_FLAG_BACKUP_SEMANTICS,
        NULL
    );
    free(wp);
    if (h == INVALID_HANDLE_VALUE) return hl_win_neg_err();
    wchar_t wfull[4096];
    DWORD n = GetFinalPathNameByHandleW(h, wfull, (DWORD)(sizeof(wfull) / sizeof(wfull[0])), FILE_NAME_NORMALIZED);
    DWORD err = (n == 0) ? GetLastError() : 0;
    CloseHandle(h);
    if (n == 0 || n >= (DWORD)(sizeof(wfull) / sizeof(wfull[0]))) {
        return err > 0 ? -(int64_t)err : -ERROR_INSUFFICIENT_BUFFER;
    }
    const wchar_t *src = wfull;
    int unc_prefix = 0;
    if (n >= 8 && src[0] == L'\\' && src[1] == L'\\' && src[2] == L'?' && src[3] == L'\\' &&
        (src[4] == L'U' || src[4] == L'u') && (src[5] == L'N' || src[5] == L'n') &&
        (src[6] == L'C' || src[6] == L'c') && src[7] == L'\\') {
        src += 8;
        unc_prefix = 1;
    } else if (n >= 4 && src[0] == L'\\' && src[1] == L'\\' && src[2] == L'?' && src[3] == L'\\') {
        src += 4;
    }
    if (unc_prefix) {
        if (cap < 3) return -ERROR_INSUFFICIENT_BUFFER;
        buf[0] = '\\';
        buf[1] = '\\';
        size_t rem_cap = cap - 2;
        int rcap = rem_cap > (size_t)INT_MAX ? INT_MAX : (int)rem_cap;
        int ulen = WideCharToMultiByte(CP_UTF8, 0, src, -1, buf + 2, rcap, NULL, NULL);
        if (ulen <= 0) return hl_win_neg_err();
        return (int64_t)(ulen + 1);
    }
    int ccap = cap > (size_t)INT_MAX ? INT_MAX : (int)cap;
    int ulen = WideCharToMultiByte(CP_UTF8, 0, src, -1, buf, ccap, NULL, NULL);
    if (ulen <= 0) return hl_win_neg_err();
    return (int64_t)(ulen - 1);
}

int32_t hl_fs_rmdir(const char *path) {
    if (!path) return -ERROR_INVALID_PARAMETER;
    wchar_t *wp = hl_win_utf8_to_wide(path);
    if (!wp) return -ERROR_OUTOFMEMORY;
    BOOL ok = RemoveDirectoryW(wp);
    DWORD err = ok ? 0 : GetLastError();
    free(wp);
    return ok ? 0 : (err > 0 ? -(int32_t)err : -1);
}

int64_t hl_fs_temp_dir(char *buf, size_t cap) {
    if (!buf || cap < 2) return -ERROR_INVALID_PARAMETER;
    wchar_t wtmp[4096];
    DWORD n = GetTempPathW((DWORD)(sizeof(wtmp) / sizeof(wtmp[0])), wtmp);
    if (n == 0 || n >= (DWORD)(sizeof(wtmp) / sizeof(wtmp[0]))) return hl_win_neg_err();
    while (n > 1 && (wtmp[n - 1] == L'\\' || wtmp[n - 1] == L'/')) {
        if (n == 3 && wtmp[1] == L':') break;
        wtmp[--n] = L'\0';
    }
    int ccap = cap > (size_t)INT_MAX ? INT_MAX : (int)cap;
    int ulen = WideCharToMultiByte(CP_UTF8, 0, wtmp, -1, buf, ccap, NULL, NULL);
    if (ulen <= 0) return hl_win_neg_err();
    return (int64_t)(ulen - 1);
}

typedef long (WINAPI *HlBCryptGenRandomFn)(void *, unsigned char *, unsigned long, unsigned long);
typedef unsigned char (WINAPI *HlRtlGenRandomFn)(void *, unsigned long);

static INIT_ONCE g_rng_once = INIT_ONCE_STATIC_INIT;
static HlBCryptGenRandomFn g_rng_bcrypt = NULL;
static HlRtlGenRandomFn g_rng_rtl = NULL;

#ifndef LOAD_LIBRARY_SEARCH_SYSTEM32
#define LOAD_LIBRARY_SEARCH_SYSTEM32 0x00000800
#endif

static HMODULE hl_win_load_system32_dll(const wchar_t *dll_name) {
    HMODULE m = LoadLibraryExW(dll_name, NULL, LOAD_LIBRARY_SEARCH_SYSTEM32);
    if (m) return m;
    wchar_t sysdir[MAX_PATH];
    UINT n = GetSystemDirectoryW(sysdir, (UINT)(sizeof(sysdir) / sizeof(sysdir[0])));
    if (n == 0 || n >= MAX_PATH) return NULL;
    size_t dlen = wcslen(dll_name);
    wchar_t *full = (wchar_t *)malloc(((size_t)n + 2 + dlen) * sizeof(wchar_t));
    if (!full) return NULL;
    memcpy(full, sysdir, (size_t)n * sizeof(wchar_t));
    size_t pos = (size_t)n;
    if (pos > 0 && full[pos - 1] != L'\\') {
        full[pos++] = L'\\';
    }
    memcpy(full + pos, dll_name, (dlen + 1) * sizeof(wchar_t));
    m = LoadLibraryExW(full, NULL, LOAD_WITH_ALTERED_SEARCH_PATH);
    free(full);
    return m;
}

static BOOL CALLBACK hl_init_rng_cb(PINIT_ONCE once, PVOID param, PVOID *ctx) {
    (void)once;
    (void)param;
    (void)ctx;
    HMODULE bm = hl_win_load_system32_dll(L"bcrypt.dll");
    if (bm) {
        g_rng_bcrypt = (HlBCryptGenRandomFn)(void *)GetProcAddress(bm, "BCryptGenRandom");
    }
    if (!g_rng_bcrypt) {
        HMODULE am = hl_win_load_system32_dll(L"advapi32.dll");
        if (am) {
            g_rng_rtl = (HlRtlGenRandomFn)(void *)GetProcAddress(am, "SystemFunction036");
        }
    }
    return TRUE;
}

int32_t hl_os_random_bytes(uint8_t *buf, size_t len) {
    if (!buf && len > 0) return -ERROR_INVALID_PARAMETER;
    if (len == 0) return 0;

    InitOnceExecuteOnce(&g_rng_once, hl_init_rng_cb, NULL, NULL);
    HlBCryptGenRandomFn s_bcrypt = g_rng_bcrypt;
    HlRtlGenRandomFn s_rtl = g_rng_rtl;

    size_t off = 0;
    while (off < len) {
        unsigned long chunk = (len - off > 0x40000000U) ? 0x40000000U : (unsigned long)(len - off);
        if (s_bcrypt) {
            /* BCRYPT_USE_SYSTEM_PREFERRED_RNG = 0x00000002 */
            if (s_bcrypt(NULL, buf + off, chunk, 2UL) != 0) return -1;
        } else if (s_rtl) {
            if (!s_rtl(buf + off, chunk)) return -1;
        } else {
            return -1;
        }
        off += (size_t)chunk;
    }
    return 0;
}

static volatile LONG g_hl_win_interrupted = 0;

static BOOL WINAPI hl_win_ctrl_handler(DWORD ctrl_type) {
    if (ctrl_type == CTRL_C_EVENT || ctrl_type == CTRL_BREAK_EVENT || ctrl_type == CTRL_CLOSE_EVENT) {
        InterlockedExchange(&g_hl_win_interrupted, 1);
        return TRUE;
    }
    return FALSE;
}

void hl_signal_watch_interrupt(void) {
    (void)SetConsoleCtrlHandler(hl_win_ctrl_handler, TRUE);
}

int32_t hl_signal_interrupted(void) {
    return InterlockedCompareExchange(&g_hl_win_interrupted, 0, 0) != 0 ? 1 : 0;
}

void hl_signal_reset_interrupt(void) {
    InterlockedExchange(&g_hl_win_interrupted, 0);
}

int32_t hl_spawn_piped(
    const char *prog,
    const char *const *args,
    size_t argc,
    int64_t *out_stdin_h,
    int64_t *out_stdout_h,
    int64_t *out_stderr_h
) {
    if (!prog || prog[0] == '\0' || !out_stdin_h || !out_stdout_h || !out_stderr_h) return -EINVAL;
    *out_stdin_h = -1;
    *out_stdout_h = -1;
    *out_stderr_h = -1;

    wchar_t *wcmd = NULL;
    int32_t brc = hl_win_build_spawn_wcmd(prog, args, argc, &wcmd);
    if (brc != 0) return brc;

    hl_ensure_spawn_lock();
    EnterCriticalSection(&g_spawn_lock);

    SECURITY_ATTRIBUTES sa;
    memset(&sa, 0, sizeof(sa));
    sa.nLength = sizeof(sa);
    sa.bInheritHandle = TRUE;

    HANDLE in_r = NULL, in_w = NULL;
    HANDLE out_r = NULL, out_w = NULL;
    HANDLE err_r = NULL, err_w = NULL;
    if (!CreatePipe(&in_r, &in_w, &sa, 0) ||
        !CreatePipe(&out_r, &out_w, &sa, 0) ||
        !CreatePipe(&err_r, &err_w, &sa, 0)) {
        if (in_r) CloseHandle(in_r);
        if (in_w) CloseHandle(in_w);
        if (out_r) CloseHandle(out_r);
        if (out_w) CloseHandle(out_w);
        if (err_r) CloseHandle(err_r);
        if (err_w) CloseHandle(err_w);
        LeaveCriticalSection(&g_spawn_lock);
        free(wcmd);
        return -1;
    }

    (void)SetHandleInformation(in_w, HANDLE_FLAG_INHERIT, 0);
    (void)SetHandleInformation(out_r, HANDLE_FLAG_INHERIT, 0);
    (void)SetHandleInformation(err_r, HANDLE_FLAG_INHERIT, 0);

    fflush(NULL);
    STARTUPINFOW si;
    PROCESS_INFORMATION pi;
    memset(&si, 0, sizeof(si));
    memset(&pi, 0, sizeof(pi));
    si.cb = sizeof(si);
    si.dwFlags = STARTF_USESTDHANDLES;
    si.hStdInput = in_r;
    si.hStdOutput = out_w;
    si.hStdError = err_w;

    BOOL ok = CreateProcessW(NULL, wcmd, NULL, NULL, TRUE, 0, NULL, NULL, &si, &pi);
    DWORD err = ok ? 0 : GetLastError();
    CloseHandle(in_r);
    CloseHandle(out_w);
    CloseHandle(err_w);
    LeaveCriticalSection(&g_spawn_lock);
    free(wcmd);

    if (!ok) {
        CloseHandle(in_w);
        CloseHandle(out_r);
        CloseHandle(err_r);
        return hl_map_win_spawn_err(err);
    }

    CloseHandle(pi.hThread);
    int32_t ret_pid = hl_proc_register(pi.dwProcessId, pi.hProcess);
    *out_stdin_h = (int64_t)(uintptr_t)in_w;
    *out_stdout_h = (int64_t)(uintptr_t)out_r;
    *out_stderr_h = (int64_t)(uintptr_t)err_r;
    return ret_pid;
}

#include "hl_stacktrace.h"

void hl_os_print_stack_trace(int32_t skip_frames) {
    hl_st_print_stack_trace((int)skip_frames);
}

void hl_os_prepare_abort(void) {
    hl_st_prepare_abort();
}

void hl_os_install_crash_handler(void) {
    hl_st_install_crash_handler();
}
