#ifndef _WIN32
#define _POSIX_C_SOURCE 200809L
#endif

#include "hl_runtime.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifdef _WIN32
#define WIN32_LEAN_AND_MEAN
#include <windows.h>

#ifdef _MSC_VER
static __declspec(thread) char g_hl_dlerr[512];
#else
static _Thread_local char g_hl_dlerr[512];
#endif

static void hl_ffi_save_win32_err(DWORD err_code) {
    if (err_code == 0) {
        g_hl_dlerr[0] = '\0';
        return;
    }
    DWORD n = FormatMessageA(
        FORMAT_MESSAGE_FROM_SYSTEM | FORMAT_MESSAGE_IGNORE_INSERTS,
        NULL,
        err_code,
        MAKELANGID(LANG_NEUTRAL, SUBLANG_DEFAULT),
        g_hl_dlerr,
        (DWORD)(sizeof(g_hl_dlerr) - 1),
        NULL
    );
    if (n == 0) {
        (void)snprintf(g_hl_dlerr, sizeof(g_hl_dlerr), "Win32 error %lu", (unsigned long)err_code);
        return;
    }
    while (n > 0 && (g_hl_dlerr[n - 1] == '\r' || g_hl_dlerr[n - 1] == '\n' || g_hl_dlerr[n - 1] == ' ')) {
        n--;
    }
    g_hl_dlerr[n] = '\0';
}

void *hl_dlopen(const char *path, int32_t flags) {
    (void)flags;
    g_hl_dlerr[0] = '\0';
    HMODULE h = NULL;
    if (!path || path[0] == '\0') {
        h = GetModuleHandleW(NULL);
    } else {
        int need = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, path, -1, NULL, 0);
        if (need <= 0) {
            hl_ffi_save_win32_err(GetLastError());
            return NULL;
        }
        wchar_t stack_buf[512];
        wchar_t *wpath = stack_buf;
        if (need > (int)(sizeof(stack_buf) / sizeof(stack_buf[0]))) {
            wpath = (wchar_t *)malloc((size_t)need * sizeof(wchar_t));
            if (!wpath) {
                hl_ffi_save_win32_err(ERROR_OUTOFMEMORY);
                return NULL;
            }
        }
        if (MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, path, -1, wpath, need) <= 0) {
            DWORD err = GetLastError();
            if (wpath != stack_buf) free(wpath);
            hl_ffi_save_win32_err(err);
            return NULL;
        }
        h = LoadLibraryW(wpath);
        if (wpath != stack_buf) free(wpath);
    }
    if (!h) {
        hl_ffi_save_win32_err(GetLastError());
        return NULL;
    }
    return (void *)h;
}

void *hl_dlsym(void *handle, const char *symbol) {
    g_hl_dlerr[0] = '\0';
    if (!handle || !symbol) {
        (void)snprintf(g_hl_dlerr, sizeof(g_hl_dlerr), "invalid handle or symbol name");
        return NULL;
    }
    FARPROC fp = GetProcAddress((HMODULE)handle, symbol);
    if (!fp) {
        hl_ffi_save_win32_err(GetLastError());
        return NULL;
    }
    void *out = NULL;
    memcpy(&out, &fp, sizeof(out));
    return out;
}

int32_t hl_dlclose(void *handle) {
    g_hl_dlerr[0] = '\0';
    if (!handle) return -1;
    if ((HMODULE)handle == GetModuleHandleW(NULL)) {
        return 0;
    }
    if (!FreeLibrary((HMODULE)handle)) {
        hl_ffi_save_win32_err(GetLastError());
        return -1;
    }
    return 0;
}

const char *hl_dlerror(void) {
    return g_hl_dlerr;
}

#else

#include <dlfcn.h>

static _Thread_local char g_hl_dlerr[512];

static void hl_ffi_save_dlerr(const char *err) {
    if (!err) {
        g_hl_dlerr[0] = '\0';
        return;
    }
    (void)snprintf(g_hl_dlerr, sizeof(g_hl_dlerr), "%s", err);
}

void *hl_dlopen(const char *path, int32_t flags) {
    g_hl_dlerr[0] = '\0';
    (void)dlerror();
    int mode = (flags & 1) ? RTLD_LAZY : RTLD_NOW;
    mode |= (flags & 2) ? RTLD_GLOBAL : RTLD_LOCAL;
    const char *eff = (path && path[0] != '\0') ? path : NULL;
    void *h = dlopen(eff, mode);
    if (!h) {
        hl_ffi_save_dlerr(dlerror());
    }
    return h;
}

void *hl_dlsym(void *handle, const char *symbol) {
    g_hl_dlerr[0] = '\0';
    if (!handle || !symbol) {
        hl_ffi_save_dlerr("invalid handle or symbol name");
        return NULL;
    }
    (void)dlerror();
    void *p = dlsym(handle, symbol);
    const char *err = dlerror();
    if (err) {
        hl_ffi_save_dlerr(err);
        return NULL;
    }
    return p;
}

int32_t hl_dlclose(void *handle) {
    g_hl_dlerr[0] = '\0';
    if (!handle) return -1;
    (void)dlerror();
    if (dlclose(handle) != 0) {
        hl_ffi_save_dlerr(dlerror());
        return -1;
    }
    return 0;
}

const char *hl_dlerror(void) {
    return g_hl_dlerr;
}

#endif

void hl_ffi_call_ptr_i32(void *fn_ptr, void *arg0, int32_t arg1) {
    if (!fn_ptr) return;
    void (*fn)(void *, int32_t) = NULL;
    memcpy(&fn, &fn_ptr, sizeof(fn));
    fn(arg0, arg1);
}

void *hl_ffi_call_p6(void *fn_ptr, void *a0, void *a1, void *a2, void *a3, void *a4, void *a5) {
    if (!fn_ptr) return NULL;
    void *(*fn)(void *, void *, void *, void *, void *, void *) = NULL;
    memcpy(&fn, &fn_ptr, sizeof(fn));
    return fn(a0, a1, a2, a3, a4, a5);
}
