#ifndef _GNU_SOURCE
#define _GNU_SOURCE
#endif
#ifndef _FILE_OFFSET_BITS
#define _FILE_OFFSET_BITS 64
#endif
#if defined(__APPLE__)
#define _DARWIN_C_SOURCE
#endif
#include "hl_runtime.h"

#include <arpa/inet.h>
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <limits.h>
#include <netdb.h>
#include <netinet/in.h>
#include <poll.h>
#include <pthread.h>
#if defined(__APPLE__)
#include <mach-o/dyld.h>
#include <mach/mach.h>
#elif defined(__FreeBSD__)
#include <pthread_np.h>
#include <semaphore.h>
#include <sys/sysctl.h>
#else
#include <semaphore.h>
#include <sys/random.h>
#endif
#include <setjmp.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/socket.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <time.h>
#if defined(__APPLE__)
#include <sys/ucontext.h>
#else
#include <ucontext.h>
#endif
#include <unistd.h>

static volatile int g_tls_set_sigpipe = 0;

static int hl_set_cloexec(int fd) {
    if (fd < 0) return fd;
    int flags = fcntl(fd, F_GETFD, 0);
    if (flags >= 0) {
        (void)fcntl(fd, F_SETFD, flags | FD_CLOEXEC);
    }
    return fd;
}

static int hl_validate_fd_handle(int64_t handle) {
    if (handle < 0 || handle > (int64_t)INT_MAX) return -1;
    return (int)handle;
}

static int hl_set_nosigpipe(int fd) {
#ifdef SO_NOSIGPIPE
    if (fd >= 0) {
        int one = 1;
        (void)setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, sizeof(one));
    }
#endif
    return fd;
}

static int hl_socket_cloexec(int family, int socktype, int protocol) {
    int fd = -1;
#ifdef SOCK_CLOEXEC
    fd = socket(family, socktype | SOCK_CLOEXEC, protocol);
    if (fd < 0 && (errno == EINVAL || errno == EPROTOTYPE)) {
        fd = socket(family, socktype, protocol);
    }
#else
    fd = socket(family, socktype, protocol);
#endif
    if (fd >= 0) {
        (void)hl_set_cloexec(fd);
        (void)hl_set_nosigpipe(fd);
    }
    return fd;
}

static int hl_child_evacuate_stdio_fd(int fd) {
    if (fd < 0 || fd > 2) return fd;
#ifdef F_DUPFD_CLOEXEC
    int dup_fd = fcntl(fd, F_DUPFD_CLOEXEC, 3);
    if (dup_fd < 0) {
        dup_fd = fcntl(fd, F_DUPFD, 3);
        if (dup_fd >= 0) (void)hl_set_cloexec(dup_fd);
    }
#else
    int dup_fd = fcntl(fd, F_DUPFD, 3);
    if (dup_fd >= 0) (void)hl_set_cloexec(dup_fd);
#endif
    if (dup_fd >= 0) {
        close(fd);
        return dup_fd;
    }
    return fd;
}

static void hl_dup2_stdio_no_cloexec(int src_fd, int target_fd) {
    if (src_fd == target_fd) {
        int fl = fcntl(target_fd, F_GETFD, 0);
        if (fl >= 0 && (fl & FD_CLOEXEC) != 0) {
            (void)fcntl(target_fd, F_SETFD, fl & ~FD_CLOEXEC);
        }
        return;
    }
    (void)dup2(src_fd, target_fd);
}

static int32_t mode_to_kind(mode_t mode) {
    mode_t fmt = mode & S_IFMT;
    if (fmt == S_IFREG) return 1;
    if (fmt == S_IFDIR) return 2;
    if (fmt == S_IFLNK) return 3;
    return 4;
}

int32_t hl_run_cmd(const char *cmd) {
    if (!cmd) return -1;
    int status = system(cmd);
    if (status == -1) return -1;
    if (WIFEXITED(status)) return (int32_t)WEXITSTATUS(status);
    if (WIFSIGNALED(status)) return 128 + (int32_t)WTERMSIG(status);
    return 128;
}

int32_t hl_file_exists(const char *path) {
    if (!path) return 0;
    return access(path, F_OK) == 0 ? 1 : 0;
}

int32_t hl_is_executable(const char *path) {
    if (!path) return 0;
    struct stat st;
    if (stat(path, &st) != 0) return 0;
    if (!S_ISREG(st.st_mode)) return 0;
    return access(path, X_OK) == 0 ? 1 : 0;
}

int32_t hl_path_kind(const char *path) {
    if (!path) return 0;
    struct stat st;
    if (stat(path, &st) != 0) return 0;
    return mode_to_kind(st.st_mode);
}

int32_t hl_lpath_kind(const char *path) {
    if (!path) return 0;
    struct stat st;
    if (lstat(path, &st) != 0) return 0;
    return mode_to_kind(st.st_mode);
}

int64_t hl_file_size(const char *path) {
    if (!path) return -1;
    struct stat st;
    if (stat(path, &st) != 0) return -1;
    return (int64_t)st.st_size;
}

int32_t hl_mkdir(const char *path, int32_t mode) {
    if (!path) return -1;
    return mkdir(path, (mode_t)mode) == 0 ? 0 : -1;
}

const char **hl_list_dir(const char *path, uint8_t **out_kinds, size_t *out_count) {
    if (!path) return NULL;
    DIR *d = opendir(path);
    if (!d) return NULL;

    size_t cap = 16;
    size_t count = 0;
    const char **names = (const char **)hl_gc_alloc(cap * sizeof(const char *));
    uint8_t *kinds = (uint8_t *)hl_gc_alloc_atomic(cap);
    size_t plen = strlen(path);

    struct dirent *ent;
    while ((ent = readdir(d)) != NULL) {
        const char *nm = ent->d_name;
        if (nm[0] == '.' && (nm[1] == '\0' || (nm[1] == '.' && nm[2] == '\0'))) {
            continue;
        }
        size_t nlen = strlen(nm);
        uint8_t k = 4;
#ifdef _DIRENT_HAVE_D_TYPE
        if (ent->d_type == DT_REG) {
            k = 1;
        } else if (ent->d_type == DT_DIR) {
            k = 2;
        } else if (ent->d_type == DT_LNK) {
            k = 3;
        } else if (ent->d_type == DT_UNKNOWN) {
            size_t need_slash = (plen > 0 && path[plen - 1] == '/') ? 0 : 1;
            if (plen <= SIZE_MAX - nlen - 2) {
                size_t flen = plen + need_slash + nlen;
                char *full = (char *)malloc(flen + 1);
                if (full) {
                    memcpy(full, path, plen);
                    if (need_slash) full[plen] = '/';
                    memcpy(full + plen + need_slash, nm, nlen);
                    full[flen] = '\0';
                    int32_t lk = hl_lpath_kind(full);
                    k = lk > 0 ? (uint8_t)lk : 4;
                    free(full);
                }
            }
        }
#else
        {
            size_t need_slash = (plen > 0 && path[plen - 1] == '/') ? 0 : 1;
            if (plen <= SIZE_MAX - nlen - 2) {
                size_t flen = plen + need_slash + nlen;
                char *full = (char *)malloc(flen + 1);
                if (full) {
                    memcpy(full, path, plen);
                    if (need_slash) full[plen] = '/';
                    memcpy(full + plen + need_slash, nm, nlen);
                    full[flen] = '\0';
                    int32_t lk = hl_lpath_kind(full);
                    k = lk > 0 ? (uint8_t)lk : 4;
                    free(full);
                }
            }
        }
#endif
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
        names[count] = hl_str_from_bytes(nm, nlen);
        kinds[count] = k;
        count += 1;
    }
    closedir(d);

    if (out_kinds) *out_kinds = kinds;
    if (out_count) *out_count = count;
    return names;
}

static char **build_exec_argv(const char *prog, const char *const *args, size_t argc) {
    if (argc > (SIZE_MAX / sizeof(char *)) - 2) return NULL;
    char **exec_argv = (char **)malloc((argc + 2) * sizeof(char *));
    if (!exec_argv) return NULL;
    exec_argv[0] = (char *)prog;
    for (size_t i = 0; i < argc; i++) {
        exec_argv[i + 1] = (char *)((args && args[i]) ? args[i] : "");
    }
    exec_argv[argc + 1] = NULL;
    return exec_argv;
}

static int32_t read_exec_errno(int fd) {
    int32_t child_err = 0;
    uint8_t *p = (uint8_t *)&child_err;
    size_t got = 0;
    while (got < sizeof(child_err)) {
        ssize_t n = read(fd, p + got, sizeof(child_err) - got);
        if (n > 0) {
            got += (size_t)n;
        } else if (n == 0) {
            break;
        } else if (errno != EINTR) {
            break;
        }
    }
    if (got == sizeof(child_err) && child_err > 0) {
        return child_err;
    }
    return 0;
}

static void write_exec_errno(int fd, int32_t err) {
    const uint8_t *p = (const uint8_t *)&err;
    size_t sent = 0;
    while (sent < sizeof(err)) {
        ssize_t n = write(fd, p + sent, sizeof(err) - sent);
        if (n > 0) {
            sent += (size_t)n;
        } else if (n < 0 && errno == EINTR) {
            continue;
        } else {
            break;
        }
    }
}

int32_t hl_wait_pid(int32_t pid, int32_t *out_status) {
    if (pid <= 0) return -1;
    int raw = 0;
    pid_t r;
    do {
        r = waitpid((pid_t)pid, &raw, 0);
    } while (r < 0 && errno == EINTR);
    if (r < 0) return -1;

    int32_t code = 128;
    if (WIFEXITED(raw)) {
        code = (int32_t)WEXITSTATUS(raw);
    } else if (WIFSIGNALED(raw)) {
        code = 128 + (int32_t)WTERMSIG(raw);
    }
    if (out_status) *out_status = code;
    return 0;
}

int32_t hl_kill_pid(int32_t pid, int32_t sig) {
    if (pid <= 0) return -1;
    return kill((pid_t)pid, sig) == 0 ? 0 : -1;
}

static int hl_pipe_cloexec(int p[2]) {
#if defined(__linux__) || defined(__FreeBSD__)
    return pipe2(p, O_CLOEXEC);
#else
    if (pipe(p) != 0) return -1;
    (void)fcntl(p[0], F_SETFD, FD_CLOEXEC);
    (void)fcntl(p[1], F_SETFD, FD_CLOEXEC);
    return 0;
#endif
}

int32_t hl_spawn_argv_dir(const char *prog, const char *const *args, size_t argc, const char *cwd) {
    if (!prog || prog[0] == '\0') return -EINVAL;

    char **exec_argv = build_exec_argv(prog, args, argc);
    if (!exec_argv) return -ENOMEM;

    int err_pipe[2];
    if (hl_pipe_cloexec(err_pipe) != 0) {
        int e = errno;
        free(exec_argv);
        return -(e > 0 ? e : EIO);
    }

    fflush(NULL);
    pid_t pid = fork();
    if (pid < 0) {
        int e = errno;
        close(err_pipe[0]);
        close(err_pipe[1]);
        free(exec_argv);
        return -(e > 0 ? e : EAGAIN);
    }

    if (pid == 0) {
        if (g_tls_set_sigpipe) {
            signal(SIGPIPE, SIG_DFL);
        }
        close(err_pipe[0]);
        if (cwd && cwd[0] != '\0') {
            if (chdir(cwd) != 0) {
                int32_t ce = errno > 0 ? errno : ENOENT;
                write_exec_errno(err_pipe[1], ce);
                close(err_pipe[1]);
                _exit(127);
            }
        }
        execvp(prog, exec_argv);
        int32_t e = errno > 0 ? errno : ENOENT;
        write_exec_errno(err_pipe[1], e);
        close(err_pipe[1]);
        _exit(127);
    }

    free(exec_argv);
    close(err_pipe[1]);
    int32_t child_err = read_exec_errno(err_pipe[0]);
    close(err_pipe[0]);

    if (child_err > 0) {
        int32_t ignored = 0;
        (void)hl_wait_pid((int32_t)pid, &ignored);
        return -child_err;
    }
    return (int32_t)pid;
}

int32_t hl_spawn_argv(const char *prog, const char *const *args, size_t argc) {
    return hl_spawn_argv_dir(prog, args, argc, NULL);
}

typedef struct HlByteBuf {
    uint8_t *data;
    size_t len;
    size_t cap;
} HlByteBuf;

static int buf_append(HlByteBuf *b, const uint8_t *src, size_t n) {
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

    char **exec_argv = build_exec_argv(prog, args, argc);
    if (!exec_argv) return -ENOMEM;

    int out_pipe[2] = { -1, -1 };
    int err_pipe[2] = { -1, -1 };
    int exec_pipe[2] = { -1, -1 };

    if (hl_pipe_cloexec(out_pipe) != 0 || hl_pipe_cloexec(err_pipe) != 0 || hl_pipe_cloexec(exec_pipe) != 0) {
        int e = errno;
        if (out_pipe[0] >= 0) close(out_pipe[0]);
        if (out_pipe[1] >= 0) close(out_pipe[1]);
        if (err_pipe[0] >= 0) close(err_pipe[0]);
        if (err_pipe[1] >= 0) close(err_pipe[1]);
        if (exec_pipe[0] >= 0) close(exec_pipe[0]);
        if (exec_pipe[1] >= 0) close(exec_pipe[1]);
        free(exec_argv);
        return -(e > 0 ? e : EIO);
    }

    fflush(NULL);
    pid_t pid = fork();
    if (pid < 0) {
        int e = errno;
        close(out_pipe[0]);
        close(out_pipe[1]);
        close(err_pipe[0]);
        close(err_pipe[1]);
        close(exec_pipe[0]);
        close(exec_pipe[1]);
        free(exec_argv);
        return -(e > 0 ? e : EAGAIN);
    }

    if (pid == 0) {
        if (g_tls_set_sigpipe) {
            signal(SIGPIPE, SIG_DFL);
        }
        close(out_pipe[0]);
        close(err_pipe[0]);
        close(exec_pipe[0]);
        exec_pipe[1] = hl_child_evacuate_stdio_fd(exec_pipe[1]);
        int out_fd = hl_child_evacuate_stdio_fd(out_pipe[1]);
        int err_fd = hl_child_evacuate_stdio_fd(err_pipe[1]);
        hl_dup2_stdio_no_cloexec(out_fd, STDOUT_FILENO);
        hl_dup2_stdio_no_cloexec(err_fd, STDERR_FILENO);
        if (out_fd > STDERR_FILENO) close(out_fd);
        if (err_fd > STDERR_FILENO && err_fd != out_fd) close(err_fd);

        execvp(prog, exec_argv);
        int32_t e = errno > 0 ? errno : ENOENT;
        write_exec_errno(exec_pipe[1], e);
        close(exec_pipe[1]);
        _exit(127);
    }

    free(exec_argv);
    close(out_pipe[1]);
    close(err_pipe[1]);
    close(exec_pipe[1]);

    int32_t child_err = read_exec_errno(exec_pipe[0]);
    close(exec_pipe[0]);
    if (child_err > 0) {
        close(out_pipe[0]);
        close(err_pipe[0]);
        int32_t ignored = 0;
        (void)hl_wait_pid((int32_t)pid, &ignored);
        return -child_err;
    }

    HlByteBuf obuf = { NULL, 0, 0 };
    HlByteBuf ebuf = { NULL, 0, 0 };
    int out_open = 1;
    int err_open = 1;
    int oom = 0;
    uint8_t chunk[4096];

    while (out_open || err_open) {
        struct pollfd pfds[2];
        pfds[0].fd = out_open ? out_pipe[0] : -1;
        pfds[0].events = POLLIN;
        pfds[0].revents = 0;
        pfds[1].fd = err_open ? err_pipe[0] : -1;
        pfds[1].events = POLLIN;
        pfds[1].revents = 0;

        int pr = poll(pfds, 2, -1);
        if (pr < 0) {
            if (errno == EINTR) continue;
            break;
        }

        if (out_open && (pfds[0].revents & (POLLIN | POLLHUP | POLLERR | POLLNVAL))) {
            ssize_t n = read(out_pipe[0], chunk, sizeof(chunk));
            if (n > 0) {
                if (buf_append(&obuf, chunk, (size_t)n) != 0) {
                    oom = 1;
                    break;
                }
            } else if (n == 0 || errno != EINTR) {
                close(out_pipe[0]);
                out_open = 0;
            }
        }
        if (err_open && (pfds[1].revents & (POLLIN | POLLHUP | POLLERR | POLLNVAL))) {
            ssize_t n = read(err_pipe[0], chunk, sizeof(chunk));
            if (n > 0) {
                if (buf_append(&ebuf, chunk, (size_t)n) != 0) {
                    oom = 1;
                    break;
                }
            } else if (n == 0 || errno != EINTR) {
                close(err_pipe[0]);
                err_open = 0;
            }
        }
    }

    if (out_open) close(out_pipe[0]);
    if (err_open) close(err_pipe[0]);

    int32_t status_code = 0;
    int32_t wrc = hl_wait_pid((int32_t)pid, &status_code);
    if (oom) {
        free(obuf.data);
        free(ebuf.data);
        return -ENOMEM;
    }

    const char *out_s = hl_str_from_bytes((const char *)obuf.data, obuf.len);
    const char *err_s = hl_str_from_bytes((const char *)ebuf.data, ebuf.len);
    free(obuf.data);
    free(ebuf.data);

    if (out_stdout) *out_stdout = out_s;
    if (out_stdout_len) *out_stdout_len = obuf.len;
    if (out_stderr) *out_stderr = err_s;
    if (out_stderr_len) *out_stderr_len = ebuf.len;
    if (out_status) *out_status = status_code;
    return wrc == 0 ? 0 : -EIO;
}

void hl_os_ignore_sigpipe_for_tls(void) {
    struct sigaction old_sa;
    if (sigaction(SIGPIPE, NULL, &old_sa) == 0 && old_sa.sa_handler == SIG_DFL) {
        struct sigaction sa;
        memset(&sa, 0, sizeof(sa));
        sa.sa_handler = SIG_IGN;
        sigemptyset(&sa.sa_mask);
        if (sigaction(SIGPIPE, &sa, NULL) == 0) {
            g_tls_set_sigpipe = 1;
        }
    }
}

void hl_os_write_stderr(const char *data, size_t len) {
    if (!data || len == 0) return;
    size_t sent = 0;
    while (sent < len) {
        ssize_t n = write(STDERR_FILENO, data + sent, len - sent);
        if (n > 0) {
            sent += (size_t)n;
        } else if (n < 0 && errno == EINTR) {
            continue;
        } else {
            break;
        }
    }
}

int32_t hl_os_is_tty(int32_t which) {
    int fd = (which == 0) ? STDIN_FILENO : ((which == 1) ? STDOUT_FILENO : STDERR_FILENO);
    return isatty(fd) ? 1 : 0;
}

int32_t hl_getpid(void) {
    return (int32_t)getpid();
}

void hl_os_write_stdout_line(const char *data, size_t len) {
    if (data && len > 0) {
        (void)fwrite(data, 1, len, stdout);
    }
    (void)fputc('\n', stdout);
}

void *hl_os_fopen_utf8(const char *path, const char *mode) {
    if (!path || !mode) return NULL;
    return (void *)fopen(path, mode);
}

int32_t hl_os_remove_utf8(const char *path) {
    if (!path) return -1;
    return remove(path) == 0 ? 0 : -1;
}

int64_t hl_os_file_seek_end_tell(void *file_handle) {
    if (!file_handle) return -1;
    FILE *f = (FILE *)file_handle;
    struct stat st;
    if (fstat(fileno(f), &st) == 0 && S_ISDIR(st.st_mode)) {
        return -2;
    }
    if (fseeko(f, 0, SEEK_END) != 0) {
        clearerr(f);
        return -1;
    }
    off_t sz = ftello(f);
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
#if defined(__APPLE__)
    uint32_t sz = (uint32_t)(cap > 0xFFFFFFFFu ? 0xFFFFFFFFu : cap);
    if (_NSGetExecutablePath(buf, &sz) != 0) return -1;
    char resolved[4096];
    if (realpath(buf, resolved) != NULL) {
        size_t rlen = strlen(resolved);
        if (rlen >= cap) return -1;
        memcpy(buf, resolved, rlen + 1);
        return (int64_t)rlen;
    }
    buf[cap - 1] = '\0';
    return (int64_t)strlen(buf);
#elif defined(__FreeBSD__)
    int mib[4] = { CTL_KERN, KERN_PROC, KERN_PROC_PATHNAME, -1 };
    size_t sz = cap;
    if (sysctl(mib, 4, buf, &sz, NULL, 0) != 0 || sz == 0) return -1;
    buf[cap - 1] = '\0';
    return (int64_t)strlen(buf);
#else
    ssize_t n = readlink("/proc/self/exe", buf, cap);
    if (n < 0 || (size_t)n >= cap) return -1;
    buf[n] = '\0';
    return (int64_t)n;
#endif
}

/* ---------- Portable POSIX Environment, Clocks & Networking ---------- */

const char *hl_env_get(const char *name) {
    if (!name) return NULL;
    const char *v = getenv(name);
    if (!v) return NULL;
    return hl_str_from_bytes(v, strlen(v));
}

int32_t hl_env_set(const char *name, const char *val) {
    if (!name || !val) return -1;
    return setenv(name, val, 1) == 0 ? 0 : -1;
}

int32_t hl_env_unset(const char *name) {
    if (!name) return -1;
    return unsetenv(name) == 0 ? 0 : -1;
}

int32_t hl_env_cwd(char *buf, size_t cap) {
    if (!buf || cap == 0) return -1;
    return getcwd(buf, cap) != NULL ? 0 : -1;
}

int64_t hl_time_now_ns(void) {
    struct timespec ts;
    if (clock_gettime(CLOCK_REALTIME, &ts) != 0) return 0;
    return (int64_t)ts.tv_sec * 1000000000LL + (int64_t)ts.tv_nsec;
}

int64_t hl_time_monotonic_ns(void) {
    struct timespec ts;
    if (clock_gettime(CLOCK_MONOTONIC, &ts) != 0) return 0;
    return (int64_t)ts.tv_sec * 1000000000LL + (int64_t)ts.tv_nsec;
}

void hl_time_sleep_ms(int64_t ms) {
    if (ms <= 0) return;
    struct timespec req;
    struct timespec rem;
    int64_t secs = ms / 1000;
    int64_t rem_ms = ms % 1000;
    if (sizeof(time_t) <= 4 && secs > INT32_MAX) {
        secs = INT32_MAX;
        rem_ms = 999;
    }
    req.tv_sec = (time_t)secs;
    req.tv_nsec = (long)(rem_ms * 1000000LL);
    while (nanosleep(&req, &rem) == -1 && errno == EINTR) {
        req = rem;
    }
}

static int hl_strip_host_brackets(const char *host, char *out, size_t cap) {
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

static int hl_format_sockaddr_ip(const struct sockaddr *sa, char *dst, size_t cap) {
    if (!sa || !dst || cap == 0) return 0;
    if (sa->sa_family == AF_INET) {
        const struct sockaddr_in *s4 = (const struct sockaddr_in *)sa;
        return inet_ntop(AF_INET, &s4->sin_addr, dst, (socklen_t)cap) != NULL ? 1 : 0;
    }
    if (sa->sa_family == AF_INET6) {
        const struct sockaddr_in6 *s6 = (const struct sockaddr_in6 *)sa;
        return inet_ntop(AF_INET6, &s6->sin6_addr, dst, (socklen_t)cap) != NULL ? 1 : 0;
    }
    return 0;
}

int64_t hl_net_resolve(const char *host, char *out_buf, size_t out_cap) {
    if (!out_buf || out_cap == 0) return -1;
    out_buf[0] = '\0';
    char clean[512];
    if (!hl_strip_host_brackets(host, clean, sizeof(clean))) return -2;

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
        if (!hl_format_sockaddr_ip(ai->ai_addr, ip, sizeof(ip))) continue;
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

int64_t hl_net_tcp_listen(const char *host, uint16_t port) {
    char clean[512];
    if (!hl_strip_host_brackets(host, clean, sizeof(clean))) return -2;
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
        int fd = hl_socket_cloexec(ai->ai_family, ai->ai_socktype, ai->ai_protocol);
        if (fd < 0) {
            last_err = -1;
            continue;
        }
        int one = 1;
        (void)setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, sizeof(one));
        if (bind(fd, ai->ai_addr, ai->ai_addrlen) != 0) {
            close(fd);
            last_err = -3;
            continue;
        }
        if (listen(fd, 128) != 0) {
            close(fd);
            last_err = -4;
            continue;
        }
        freeaddrinfo(res);
        return (int64_t)fd;
    }
    freeaddrinfo(res);
    return last_err;
}

int64_t hl_net_tcp_connect_ex(const char *host, uint16_t port, int64_t timeout_ms) {
    char clean[512];
    if (!hl_strip_host_brackets(host, clean, sizeof(clean))) return -2;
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
        int fd = hl_socket_cloexec(ai->ai_family, ai->ai_socktype, ai->ai_protocol);
        if (fd < 0) continue;
        saw_sock = 1;

        if (timeout_ms <= 0) {
            int rc = connect(fd, ai->ai_addr, ai->ai_addrlen);
            if (rc == 0) {
                freeaddrinfo(res);
                return (int64_t)fd;
            }
            if (errno == EINTR) {
                struct pollfd pfd;
                pfd.fd = fd;
                pfd.events = POLLOUT;
                pfd.revents = 0;
                int prc;
                do {
                    prc = poll(&pfd, 1, -1);
                } while (prc < 0 && errno == EINTR);
                int so_err = 0;
                socklen_t slen = sizeof(so_err);
                if (prc > 0 && getsockopt(fd, SOL_SOCKET, SO_ERROR, &so_err, &slen) == 0 && so_err == 0) {
                    freeaddrinfo(res);
                    return (int64_t)fd;
                }
            }
            close(fd);
            continue;
        }

        int fl = fcntl(fd, F_GETFL, 0);
        if (fl < 0 || fcntl(fd, F_SETFL, fl | O_NONBLOCK) < 0) {
            close(fd);
            continue;
        }
        int rc = connect(fd, ai->ai_addr, ai->ai_addrlen);
        if (rc != 0) {
            if (errno != EINPROGRESS && errno != EINTR) {
                close(fd);
                continue;
            }
            struct pollfd pfd;
            pfd.fd = fd;
            pfd.events = POLLOUT;
            pfd.revents = 0;
            struct timespec ts_start;
            clock_gettime(CLOCK_MONOTONIC, &ts_start);
            int64_t start_ms = (int64_t)ts_start.tv_sec * 1000LL + (int64_t)(ts_start.tv_nsec / 1000000L);
            int64_t deadline_ms = (timeout_ms > INT64_MAX - start_ms) ? INT64_MAX : (start_ms + timeout_ms);
            int prc = 0;
            for (;;) {
                struct timespec ts_now;
                clock_gettime(CLOCK_MONOTONIC, &ts_now);
                int64_t now_ms = (int64_t)ts_now.tv_sec * 1000LL + (int64_t)(ts_now.tv_nsec / 1000000L);
                int64_t rem_ms = deadline_ms - now_ms;
                if (rem_ms <= 0) {
                    prc = 0;
                    break;
                }
                int wait_ms = (rem_ms > 2147483647LL) ? 2147483647 : (int)rem_ms;
                prc = poll(&pfd, 1, wait_ms);
                if (prc < 0 && errno == EINTR) continue;
                break;
            }
            if (prc == 0) {
                saw_timeout = 1;
                close(fd);
                continue;
            }
            if (prc < 0) {
                close(fd);
                continue;
            }
            int so_err = 0;
            socklen_t slen = sizeof(so_err);
            if (getsockopt(fd, SOL_SOCKET, SO_ERROR, &so_err, &slen) != 0 || so_err != 0) {
                if (so_err == ETIMEDOUT) saw_timeout = 1;
                close(fd);
                continue;
            }
        }
        (void)fcntl(fd, F_SETFL, fl);
        freeaddrinfo(res);
        return (int64_t)fd;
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
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return -1;
    struct timeval tv;
    if (timeout_ms <= 0) {
        tv.tv_sec = 0;
        tv.tv_usec = 0;
    } else {
        int64_t secs = timeout_ms / 1000;
        int64_t rem_ms = timeout_ms % 1000;
        if (sizeof(time_t) <= 4 && secs > INT32_MAX) {
            secs = INT32_MAX;
            rem_ms = 999;
        }
        tv.tv_sec = (time_t)secs;
        tv.tv_usec = (suseconds_t)(rem_ms * 1000);
    }
    int r1 = setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, sizeof(tv));
    int r2 = setsockopt(fd, SOL_SOCKET, SO_SNDTIMEO, &tv, sizeof(tv));
    return (r1 == 0 && r2 == 0) ? 0 : -1;
}

int64_t hl_net_tcp_accept(int64_t listen_handle) {
    int lfd = hl_validate_fd_handle(listen_handle);
    if (lfd < 0) return -1;
    int cfd = -1;
#if (defined(__linux__) || defined(__FreeBSD__)) && defined(SOCK_CLOEXEC)
    do {
        cfd = accept4(lfd, NULL, NULL, SOCK_CLOEXEC);
    } while (cfd < 0 && errno == EINTR);
    if (cfd < 0 && (errno == ENOSYS || errno == EINVAL)) {
        do {
            cfd = accept(lfd, NULL, NULL);
        } while (cfd < 0 && errno == EINTR);
    }
#else
    do {
        cfd = accept(lfd, NULL, NULL);
    } while (cfd < 0 && errno == EINTR);
#endif
    if (cfd >= 0) {
        (void)hl_set_cloexec(cfd);
        (void)hl_set_nosigpipe(cfd);
        return (int64_t)cfd;
    }
    return -1;
}

int64_t hl_net_tcp_send(int64_t handle, const uint8_t *buf, size_t len) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || (!buf && len > 0)) return -1;
    int flags = 0;
#ifdef MSG_NOSIGNAL
    flags = MSG_NOSIGNAL;
#endif
    ssize_t n;
    do {
        n = send(fd, buf, len, flags);
    } while (n < 0 && errno == EINTR);
    return n >= 0 ? (int64_t)n : -1;
}

int64_t hl_net_tcp_recv(int64_t handle, uint8_t *buf, size_t len) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || (!buf && len > 0)) return -1;
    ssize_t n;
    do {
        n = recv(fd, buf, len, 0);
    } while (n < 0 && errno == EINTR);
    return n >= 0 ? (int64_t)n : -1;
}

int64_t hl_net_udp_bind(const char *host, uint16_t port) {
    char clean[512];
    if (!hl_strip_host_brackets(host, clean, sizeof(clean))) return -2;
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
        int fd = hl_socket_cloexec(ai->ai_family, ai->ai_socktype, ai->ai_protocol);
        if (fd < 0) {
            last_err = -1;
            continue;
        }
        if (bind(fd, ai->ai_addr, ai->ai_addrlen) == 0) {
            freeaddrinfo(res);
            return (int64_t)fd;
        }
        close(fd);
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
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || (!buf && len > 0)) return -1;
    char clean[512];
    if (!hl_strip_host_brackets(host, clean, sizeof(clean))) return -2;
    char port_s[16];
    snprintf(port_s, sizeof(port_s), "%u", (unsigned)port);

    struct sockaddr_storage self_ss;
    socklen_t self_len = sizeof(self_ss);
    int fam = AF_UNSPEC;
    if (getsockname(fd, (struct sockaddr *)&self_ss, &self_len) == 0) {
        fam = self_ss.ss_family;
    }

    struct addrinfo hints;
    memset(&hints, 0, sizeof(hints));
    hints.ai_family = fam;
    hints.ai_socktype = SOCK_DGRAM;
    hints.ai_protocol = IPPROTO_UDP;

    struct addrinfo *res = NULL;
    if (getaddrinfo(clean, port_s, &hints, &res) != 0 || !res) return -2;

    ssize_t n = -1;
    for (struct addrinfo *ai = res; ai != NULL; ai = ai->ai_next) {
        do {
            n = sendto(fd, buf, len, 0, ai->ai_addr, ai->ai_addrlen);
        } while (n < 0 && errno == EINTR);
        if (n >= 0) break;
    }
    freeaddrinfo(res);
    return n >= 0 ? (int64_t)n : -1;
}

int64_t hl_net_udp_recv(int64_t handle, uint8_t *buf, size_t len) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || (!buf && len > 0)) return -1;
    ssize_t n;
    do {
        n = recvfrom(fd, buf, len, 0, NULL, NULL);
    } while (n < 0 && errno == EINTR);
    return n >= 0 ? (int64_t)n : -1;
}

uint16_t hl_net_local_port(int64_t handle) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return 0;
    struct sockaddr_storage ss;
    socklen_t slen = sizeof(ss);
    if (getsockname(fd, (struct sockaddr *)&ss, &slen) != 0) return 0;
    if (ss.ss_family == AF_INET6) {
        return ntohs(((struct sockaddr_in6 *)&ss)->sin6_port);
    }
    if (ss.ss_family == AF_INET) {
        return ntohs(((struct sockaddr_in *)&ss)->sin_port);
    }
    return 0;
}

void hl_net_close(int64_t handle) {
    int fd = hl_validate_fd_handle(handle);
    if (fd >= 0) {
        (void)close(fd);
    }
}

/* ---------- POSIX GC Lock, Thread Registry & Stop-The-World Scan ---------- */

typedef struct HlGcThread {
    pthread_t tid;
    uintptr_t stack_lo;
    uintptr_t stack_hi;
    uintptr_t saved_sp;
    uintptr_t saved_regs[32];
    uintptr_t saved_simd[64];
    size_t saved_simd_count;
    size_t tlab_counts[HL_GC_TLAB_CLASSES];
    void *tlab_slots[HL_GC_TLAB_CLASSES * HL_GC_TLAB_CAP];
    uintptr_t tlab_bump_cur[HL_GC_TLAB_CLASSES];
    uintptr_t tlab_bump_end[HL_GC_TLAB_CLASSES];
    HlGcTlabView tlab_view;
    int signaled;
    struct HlGcTlsRoot *tls_roots;
    size_t tls_roots_len;
    size_t tls_roots_cap;
    int stack_unbounded;
    struct HlGcThread *next;
} HlGcThread;

static pthread_mutex_t g_gc_lock = PTHREAD_MUTEX_INITIALIZER;
static int g_os_gc_inited = 0;
static pthread_t g_gc_main_tid;
static int g_gc_main_tid_set = 0;
static size_t g_gc_thread_count = 0;
static pthread_key_t g_gc_tls_key;
static int g_gc_tls_key_ready = 0;
static HlGcThread *g_gc_threads = NULL;
typedef struct HlGcTlsRoot {
    void *ptr;
    size_t size;
} HlGcTlsRoot;
typedef void (*HlGcTlsRootCb)(void);
static HlGcTlsRootCb *g_tls_root_cbs = NULL;
static size_t g_tls_root_cbs_len = 0;
static size_t g_tls_root_cbs_cap = 0;
#if (defined(__GNUC__) || defined(__clang__)) && !defined(__APPLE__)
static __thread __attribute__((tls_model("initial-exec"))) HlGcThread *t_hl_gc_self = NULL;
#else
static __thread HlGcThread *t_hl_gc_self = NULL;
#endif
#if defined(__APPLE__)
typedef semaphore_t HlStwSem;
static void hl_stw_sem_init(HlStwSem *s) {
    (void)semaphore_create(mach_task_self(), s, SYNC_POLICY_FIFO, 0);
}
static void hl_stw_sem_post(HlStwSem *s) {
    (void)semaphore_signal(*s);
}
static void hl_stw_sem_wait(HlStwSem *s) {
    while (semaphore_wait(*s) == KERN_ABORTED) {}
}
#else
typedef sem_t HlStwSem;
static void hl_stw_sem_init(HlStwSem *s) {
    (void)sem_init(s, 0, 0);
}
static void hl_stw_sem_post(HlStwSem *s) {
    (void)sem_post(s);
}
static void hl_stw_sem_wait(HlStwSem *s) {
    while (sem_wait(s) != 0 && errno == EINTR) {}
}
#endif
static HlStwSem g_stw_ack_sem;
static HlStwSem g_stw_resumed_sem;
static sigset_t g_resume_mask;
static volatile int g_stw_world_stopped = 0;
static int g_stw_stopped_count = 0;

static void hl_query_current_stack_ex(
    uintptr_t *out_lo,
    uintptr_t *out_hi,
    int *out_unbounded,
    int is_main
) {
    volatile uintptr_t anchor = 0;
    uintptr_t sp = (uintptr_t)&anchor;
    uintptr_t lo = 0;
    uintptr_t hi = 0;
    int got_bounds = 0;
    int unbounded = 0;

#if defined(__linux__)
    pthread_attr_t attr;
    if (pthread_getattr_np(pthread_self(), &attr) == 0) {
        void *base = NULL;
        size_t sz = 0;
        if (pthread_attr_getstack(&attr, &base, &sz) == 0 && base != NULL && sz > 0) {
            lo = (uintptr_t)base;
            hi = lo + sz;
            if (sp >= lo && sp < hi) {
                got_bounds = 1;
            }
        }
        pthread_attr_destroy(&attr);
    }
#elif defined(__APPLE__)
    void *top = pthread_get_stackaddr_np(pthread_self());
    size_t sz = pthread_get_stacksize_np(pthread_self());
    if (top != NULL && sz > 0) {
        hi = (uintptr_t)top;
        lo = hi > sz ? (hi - sz) : 0;
        if (sp >= lo && sp < hi) {
            got_bounds = 1;
        }
    }
#elif defined(__FreeBSD__) || defined(__NetBSD__)
    pthread_attr_t attr;
    if (pthread_attr_init(&attr) == 0) {
        if (pthread_attr_get_np(pthread_self(), &attr) == 0) {
            void *base = NULL;
            size_t sz = 0;
            if (pthread_attr_getstack(&attr, &base, &sz) == 0 && base != NULL && sz > 0) {
                lo = (uintptr_t)base;
                hi = lo + sz;
                if (sp >= lo && sp < hi) {
                    got_bounds = 1;
                }
            }
        }
        pthread_attr_destroy(&attr);
    }
#endif

    if (!got_bounds) {
        lo = sp > (1024 * 64) ? (sp - (1024 * 64)) : 0;
        hi = (sp + 4095) & ~(uintptr_t)4095;
    }

    if (is_main) {
        struct rlimit rl;
        if (getrlimit(RLIMIT_STACK, &rl) == 0) {
            if (rl.rlim_cur == RLIM_INFINITY || rl.rlim_cur > (rlim_t)(128UL * 1024UL * 1024UL)) {
                if (!got_bounds) {
                    unbounded = 1;
                    lo = 0;
                }
#if defined(__linux__)
                /* On Linux with unlimited RLIMIT_STACK, pthread_getattr_np on the main thread
                 * reports only the current stack VMA, which grows downward dynamically. */
                else if (rl.rlim_cur == RLIM_INFINITY) {
                    unbounded = 1;
                    lo = 0;
                }
#endif
            }
        }
    }

    *out_lo = lo;
    *out_hi = hi;
    if (out_unbounded) *out_unbounded = unbounded;
}

static HlGcThread *hl_find_thread_unlocked(pthread_t tid) {
    HlGcThread *cur = g_gc_threads;
    while (cur != NULL) {
        if (pthread_equal(cur->tid, tid)) {
            return cur;
        }
        cur = cur->next;
    }
    return NULL;
}

static HlGcThread *hl_register_thread_locked(pthread_t tid, uintptr_t lo, uintptr_t hi, int unbounded) {
    HlGcThread *existing = hl_find_thread_unlocked(tid);
    if (existing != NULL) {
        if (pthread_equal(tid, pthread_self())) {
            t_hl_gc_self = existing;
            hl_gc_set_thread_tlab(&existing->tlab_view);
            if (g_gc_tls_key_ready) {
                (void)pthread_setspecific(g_gc_tls_key, existing);
            }
        }
        return existing;
    }
    HlGcThread *node = (HlGcThread *)calloc(1, sizeof(HlGcThread));
    if (!node) {
        hl_panic("out of memory registering GC thread");
    }
    node->tid = tid;
    node->stack_lo = lo;
    node->stack_hi = hi;
    node->stack_unbounded = unbounded;
    node->tlab_view.counts = &node->tlab_counts[0];
    node->tlab_view.slots = &node->tlab_slots[0];
    node->tlab_view.bump_cur = &node->tlab_bump_cur[0];
    node->tlab_view.bump_end = &node->tlab_bump_end[0];
    node->next = g_gc_threads;
    g_gc_threads = node;
    __atomic_add_fetch(&g_gc_thread_count, 1, __ATOMIC_RELAXED);
    if (pthread_equal(tid, pthread_self())) {
        t_hl_gc_self = node;
        hl_gc_set_thread_tlab(&node->tlab_view);
        if (g_gc_tls_key_ready) {
            (void)pthread_setspecific(g_gc_tls_key, node);
        }
    }
    return node;
}

static void hl_unregister_thread_locked(pthread_t tid) {
    if (pthread_equal(tid, pthread_self())) {
        t_hl_gc_self = NULL;
        hl_gc_set_thread_tlab(NULL);
        if (g_gc_tls_key_ready) {
            (void)pthread_setspecific(g_gc_tls_key, NULL);
        }
    }
    HlGcThread **pp = &g_gc_threads;
    while (*pp != NULL) {
        HlGcThread *cur = *pp;
        if (pthread_equal(cur->tid, tid)) {
            *pp = cur->next;
            hl_gc_unregister_tlab(&cur->tlab_view);
            __atomic_sub_fetch(&g_gc_thread_count, 1, __ATOMIC_RELAXED);
            free(cur->tls_roots);
            free(cur);
            return;
        }
        pp = &cur->next;
    }
}

static void hl_gc_thread_tls_dtor(void *val) {
    if (!val) return;
    hl_os_gc_lock();
    hl_unregister_thread_locked(pthread_self());
    hl_os_gc_unlock();
}

static inline void hl_capture_callee_regs(uintptr_t out[12]) {
#if defined(__x86_64__) && (defined(__GNUC__) || defined(__clang__))
    memset(out, 0, sizeof(uintptr_t) * 12);
    __asm__ volatile (
        "movq %%rbx, 0(%0)\n\t"
        "movq %%rbp, 8(%0)\n\t"
        "movq %%r12, 16(%0)\n\t"
        "movq %%r13, 24(%0)\n\t"
        "movq %%r14, 32(%0)\n\t"
        "movq %%r15, 40(%0)\n\t"
        :
        : "r"(out)
        : "memory"
    );
#elif defined(__aarch64__) && (defined(__GNUC__) || defined(__clang__))
    memset(out, 0, sizeof(uintptr_t) * 12);
    __asm__ volatile (
        "stp x19, x20, [%0, #0]\n\t"
        "stp x21, x22, [%0, #16]\n\t"
        "stp x23, x24, [%0, #32]\n\t"
        "stp x25, x26, [%0, #48]\n\t"
        "stp x27, x28, [%0, #64]\n\t"
        "str x29, [%0, #80]\n\t"
        :
        : "r"(out)
        : "memory"
    );
#elif defined(__arm__) && (defined(__GNUC__) || defined(__clang__))
    memset(out, 0, sizeof(uintptr_t) * 12);
    __asm__ volatile (
        "stmia %0, {r4-r11}\n\t"
        :
        : "r"(out)
        : "memory"
    );
#elif defined(__i386__) && (defined(__GNUC__) || defined(__clang__))
    memset(out, 0, sizeof(uintptr_t) * 12);
    __asm__ volatile (
        "movl %%ebx, 0(%0)\n\t"
        "movl %%esi, 4(%0)\n\t"
        "movl %%edi, 8(%0)\n\t"
        "movl %%ebp, 12(%0)\n\t"
        :
        : "r"(out)
        : "memory"
    );
#else
    memset(out, 0, sizeof(uintptr_t) * 12);
#endif
}

static int hl_uc_sp_valid(const HlGcThread *me, uintptr_t uc_sp) {
    if (uc_sp >= me->stack_hi) return 0;
    if (me->stack_lo != 0) {
        return uc_sp >= me->stack_lo;
    }
    if (me->stack_unbounded) {
        return (me->stack_hi - uc_sp) <= (128UL * 1024UL * 1024UL);
    }
    return 0;
}

static void hl_gc_suspend_handler(int sig, siginfo_t *si, void *uctx) {
    (void)sig;
    (void)si;
    int saved_errno = errno;

    jmp_buf jb;
    (void)setjmp(jb);

    HlGcThread *me = t_hl_gc_self;
    if (me == NULL) {
        me = hl_find_thread_unlocked(pthread_self());
    }
    if (me != NULL) {
        uintptr_t sp = (uintptr_t)&jb;
#if defined(__linux__) && defined(__x86_64__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            me->saved_regs[0] = (uintptr_t)uc->uc_mcontext.gregs[REG_RAX];
            me->saved_regs[1] = (uintptr_t)uc->uc_mcontext.gregs[REG_RBX];
            me->saved_regs[2] = (uintptr_t)uc->uc_mcontext.gregs[REG_RCX];
            me->saved_regs[3] = (uintptr_t)uc->uc_mcontext.gregs[REG_RDX];
            me->saved_regs[4] = (uintptr_t)uc->uc_mcontext.gregs[REG_RSI];
            me->saved_regs[5] = (uintptr_t)uc->uc_mcontext.gregs[REG_RDI];
            me->saved_regs[6] = (uintptr_t)uc->uc_mcontext.gregs[REG_RBP];
            me->saved_regs[7] = (uintptr_t)uc->uc_mcontext.gregs[REG_RSP];
            me->saved_regs[8] = (uintptr_t)uc->uc_mcontext.gregs[REG_R8];
            me->saved_regs[9] = (uintptr_t)uc->uc_mcontext.gregs[REG_R9];
            me->saved_regs[10] = (uintptr_t)uc->uc_mcontext.gregs[REG_R10];
            me->saved_regs[11] = (uintptr_t)uc->uc_mcontext.gregs[REG_R11];
            me->saved_regs[12] = (uintptr_t)uc->uc_mcontext.gregs[REG_R12];
            me->saved_regs[13] = (uintptr_t)uc->uc_mcontext.gregs[REG_R13];
            me->saved_regs[14] = (uintptr_t)uc->uc_mcontext.gregs[REG_R14];
            me->saved_regs[15] = (uintptr_t)uc->uc_mcontext.gregs[REG_R15];
            if (uc->uc_mcontext.fpregs != NULL) {
                size_t nbytes = sizeof(uc->uc_mcontext.fpregs->_xmm);
                if (nbytes > sizeof(me->saved_simd)) nbytes = sizeof(me->saved_simd);
                memcpy(me->saved_simd, uc->uc_mcontext.fpregs->_xmm, nbytes);
                me->saved_simd_count = nbytes / sizeof(uintptr_t);
            }
            uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext.gregs[REG_RSP];
            if (hl_uc_sp_valid(me, uc_sp)) {
                sp = uc_sp;
            }
        }
#elif defined(__linux__) && defined(__i386__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            me->saved_regs[0] = (uintptr_t)uc->uc_mcontext.gregs[REG_EAX];
            me->saved_regs[1] = (uintptr_t)uc->uc_mcontext.gregs[REG_EBX];
            me->saved_regs[2] = (uintptr_t)uc->uc_mcontext.gregs[REG_ECX];
            me->saved_regs[3] = (uintptr_t)uc->uc_mcontext.gregs[REG_EDX];
            me->saved_regs[4] = (uintptr_t)uc->uc_mcontext.gregs[REG_ESI];
            me->saved_regs[5] = (uintptr_t)uc->uc_mcontext.gregs[REG_EDI];
            me->saved_regs[6] = (uintptr_t)uc->uc_mcontext.gregs[REG_EBP];
            me->saved_regs[7] = (uintptr_t)uc->uc_mcontext.gregs[REG_ESP];
            me->saved_regs[8] = (uintptr_t)uc->uc_mcontext.gregs[REG_EIP];
            uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext.gregs[REG_ESP];
            if (hl_uc_sp_valid(me, uc_sp)) {
                sp = uc_sp;
            }
        }
#elif defined(__linux__) && defined(__aarch64__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            for (int ri = 0; ri < 31; ri++) {
                me->saved_regs[ri] = (uintptr_t)uc->uc_mcontext.regs[ri];
            }
            me->saved_regs[31] = (uintptr_t)uc->uc_mcontext.sp;
            /* Scan Linux aarch64 __reserved context records for FPSIMD_MAGIC (0x46508001). */
            const uint8_t *rp = (const uint8_t *)uc->uc_mcontext.__reserved;
            size_t rlen = sizeof(uc->uc_mcontext.__reserved);
            size_t off = 0;
            while (off + 8 <= rlen) {
                uint32_t magic = 0;
                uint32_t rec_size = 0;
                memcpy(&magic, rp + off, 4);
                memcpy(&rec_size, rp + off + 4, 4);
                if (magic == 0 || rec_size < 8 || rec_size > rlen - off) {
                    break;
                }
                if (magic == 0x46508001U && rec_size >= 16 + 512) {
                    size_t nbytes = 512;
                    if (nbytes > sizeof(me->saved_simd)) nbytes = sizeof(me->saved_simd);
                    memcpy(me->saved_simd, rp + off + 16, nbytes);
                    me->saved_simd_count = nbytes / sizeof(uintptr_t);
                    break;
                }
                off += rec_size;
            }
            uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext.sp;
            if (hl_uc_sp_valid(me, uc_sp)) {
                sp = uc_sp;
            }
        }
#elif defined(__linux__) && defined(__arm__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            me->saved_regs[0] = (uintptr_t)uc->uc_mcontext.arm_r0;
            me->saved_regs[1] = (uintptr_t)uc->uc_mcontext.arm_r1;
            me->saved_regs[2] = (uintptr_t)uc->uc_mcontext.arm_r2;
            me->saved_regs[3] = (uintptr_t)uc->uc_mcontext.arm_r3;
            me->saved_regs[4] = (uintptr_t)uc->uc_mcontext.arm_r4;
            me->saved_regs[5] = (uintptr_t)uc->uc_mcontext.arm_r5;
            me->saved_regs[6] = (uintptr_t)uc->uc_mcontext.arm_r6;
            me->saved_regs[7] = (uintptr_t)uc->uc_mcontext.arm_r7;
            me->saved_regs[8] = (uintptr_t)uc->uc_mcontext.arm_r8;
            me->saved_regs[9] = (uintptr_t)uc->uc_mcontext.arm_r9;
            me->saved_regs[10] = (uintptr_t)uc->uc_mcontext.arm_r10;
            me->saved_regs[11] = (uintptr_t)uc->uc_mcontext.arm_fp;
            me->saved_regs[12] = (uintptr_t)uc->uc_mcontext.arm_ip;
            me->saved_regs[13] = (uintptr_t)uc->uc_mcontext.arm_sp;
            me->saved_regs[14] = (uintptr_t)uc->uc_mcontext.arm_lr;
            me->saved_regs[15] = (uintptr_t)uc->uc_mcontext.arm_pc;
            uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext.arm_sp;
            if (hl_uc_sp_valid(me, uc_sp)) {
                sp = uc_sp;
            }
        }
#elif defined(__APPLE__) && defined(__aarch64__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            if (uc->uc_mcontext != NULL) {
                for (int ri = 0; ri < 29; ri++) {
                    me->saved_regs[ri] = (uintptr_t)uc->uc_mcontext->__ss.__x[ri];
                }
                me->saved_regs[29] = (uintptr_t)uc->uc_mcontext->__ss.__fp;
                me->saved_regs[30] = (uintptr_t)uc->uc_mcontext->__ss.__lr;
                me->saved_regs[31] = (uintptr_t)uc->uc_mcontext->__ss.__sp;
                size_t nbytes = sizeof(uc->uc_mcontext->__ns.__v);
                if (nbytes > sizeof(me->saved_simd)) nbytes = sizeof(me->saved_simd);
                memcpy(me->saved_simd, uc->uc_mcontext->__ns.__v, nbytes);
                me->saved_simd_count = nbytes / sizeof(uintptr_t);
                uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext->__ss.__sp;
                if (hl_uc_sp_valid(me, uc_sp)) {
                    sp = uc_sp;
                }
            }
        }
#elif defined(__APPLE__) && defined(__x86_64__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            if (uc->uc_mcontext != NULL) {
                me->saved_regs[0] = (uintptr_t)uc->uc_mcontext->__ss.__rax;
                me->saved_regs[1] = (uintptr_t)uc->uc_mcontext->__ss.__rbx;
                me->saved_regs[2] = (uintptr_t)uc->uc_mcontext->__ss.__rcx;
                me->saved_regs[3] = (uintptr_t)uc->uc_mcontext->__ss.__rdx;
                me->saved_regs[4] = (uintptr_t)uc->uc_mcontext->__ss.__rsi;
                me->saved_regs[5] = (uintptr_t)uc->uc_mcontext->__ss.__rdi;
                me->saved_regs[6] = (uintptr_t)uc->uc_mcontext->__ss.__rbp;
                me->saved_regs[7] = (uintptr_t)uc->uc_mcontext->__ss.__rsp;
                me->saved_regs[8] = (uintptr_t)uc->uc_mcontext->__ss.__r8;
                me->saved_regs[9] = (uintptr_t)uc->uc_mcontext->__ss.__r9;
                me->saved_regs[10] = (uintptr_t)uc->uc_mcontext->__ss.__r10;
                me->saved_regs[11] = (uintptr_t)uc->uc_mcontext->__ss.__r11;
                me->saved_regs[12] = (uintptr_t)uc->uc_mcontext->__ss.__r12;
                me->saved_regs[13] = (uintptr_t)uc->uc_mcontext->__ss.__r13;
                me->saved_regs[14] = (uintptr_t)uc->uc_mcontext->__ss.__r14;
                me->saved_regs[15] = (uintptr_t)uc->uc_mcontext->__ss.__r15;
                uint8_t *dst = (uint8_t *)me->saved_simd;
                memcpy(dst + 0 * 16, &uc->uc_mcontext->__fs.__fpu_xmm0, 16);
                memcpy(dst + 1 * 16, &uc->uc_mcontext->__fs.__fpu_xmm1, 16);
                memcpy(dst + 2 * 16, &uc->uc_mcontext->__fs.__fpu_xmm2, 16);
                memcpy(dst + 3 * 16, &uc->uc_mcontext->__fs.__fpu_xmm3, 16);
                memcpy(dst + 4 * 16, &uc->uc_mcontext->__fs.__fpu_xmm4, 16);
                memcpy(dst + 5 * 16, &uc->uc_mcontext->__fs.__fpu_xmm5, 16);
                memcpy(dst + 6 * 16, &uc->uc_mcontext->__fs.__fpu_xmm6, 16);
                memcpy(dst + 7 * 16, &uc->uc_mcontext->__fs.__fpu_xmm7, 16);
                memcpy(dst + 8 * 16, &uc->uc_mcontext->__fs.__fpu_xmm8, 16);
                memcpy(dst + 9 * 16, &uc->uc_mcontext->__fs.__fpu_xmm9, 16);
                memcpy(dst + 10 * 16, &uc->uc_mcontext->__fs.__fpu_xmm10, 16);
                memcpy(dst + 11 * 16, &uc->uc_mcontext->__fs.__fpu_xmm11, 16);
                memcpy(dst + 12 * 16, &uc->uc_mcontext->__fs.__fpu_xmm12, 16);
                memcpy(dst + 13 * 16, &uc->uc_mcontext->__fs.__fpu_xmm13, 16);
                memcpy(dst + 14 * 16, &uc->uc_mcontext->__fs.__fpu_xmm14, 16);
                memcpy(dst + 15 * 16, &uc->uc_mcontext->__fs.__fpu_xmm15, 16);
                me->saved_simd_count = 256 / sizeof(uintptr_t);
                uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext->__ss.__rsp;
                if (hl_uc_sp_valid(me, uc_sp)) {
                    sp = uc_sp;
                }
            }
        }
#elif defined(__FreeBSD__) && defined(__x86_64__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            me->saved_regs[0] = (uintptr_t)uc->uc_mcontext.mc_rax;
            me->saved_regs[1] = (uintptr_t)uc->uc_mcontext.mc_rbx;
            me->saved_regs[2] = (uintptr_t)uc->uc_mcontext.mc_rcx;
            me->saved_regs[3] = (uintptr_t)uc->uc_mcontext.mc_rdx;
            me->saved_regs[4] = (uintptr_t)uc->uc_mcontext.mc_rsi;
            me->saved_regs[5] = (uintptr_t)uc->uc_mcontext.mc_rdi;
            me->saved_regs[6] = (uintptr_t)uc->uc_mcontext.mc_rbp;
            me->saved_regs[7] = (uintptr_t)uc->uc_mcontext.mc_rsp;
            me->saved_regs[8] = (uintptr_t)uc->uc_mcontext.mc_r8;
            me->saved_regs[9] = (uintptr_t)uc->uc_mcontext.mc_r9;
            me->saved_regs[10] = (uintptr_t)uc->uc_mcontext.mc_r10;
            me->saved_regs[11] = (uintptr_t)uc->uc_mcontext.mc_r11;
            me->saved_regs[12] = (uintptr_t)uc->uc_mcontext.mc_r12;
            me->saved_regs[13] = (uintptr_t)uc->uc_mcontext.mc_r13;
            me->saved_regs[14] = (uintptr_t)uc->uc_mcontext.mc_r14;
            me->saved_regs[15] = (uintptr_t)uc->uc_mcontext.mc_r15;
            /* FXSAVE layout in FreeBSD amd64 mc_fpstate: XMM0..XMM15 sit at byte offset 160 (256 bytes). */
            if (uc->uc_mcontext.mc_ownedfp != _MC_FPOWNED_NONE &&
                uc->uc_mcontext.mc_fpformat == _MC_FPFMT_XMM &&
                sizeof(uc->uc_mcontext.mc_fpstate) >= 160 + 256) {
                memcpy(me->saved_simd, ((const uint8_t *)uc->uc_mcontext.mc_fpstate) + 160, 256);
                me->saved_simd_count = 256 / sizeof(uintptr_t);
            }
            uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext.mc_rsp;
            if (hl_uc_sp_valid(me, uc_sp)) {
                sp = uc_sp;
            }
        }
#elif defined(__FreeBSD__) && defined(__aarch64__)
        if (uctx != NULL) {
            ucontext_t *uc = (ucontext_t *)uctx;
            for (int ri = 0; ri < 30; ri++) {
                me->saved_regs[ri] = (uintptr_t)uc->uc_mcontext.mc_gpregs.gp_x[ri];
            }
            me->saved_regs[30] = (uintptr_t)uc->uc_mcontext.mc_gpregs.gp_lr;
            me->saved_regs[31] = (uintptr_t)uc->uc_mcontext.mc_gpregs.gp_sp;
            if ((uc->uc_mcontext.mc_flags & _MC_FP_VALID) != 0) {
                size_t nbytes = sizeof(uc->uc_mcontext.mc_fpregs.fp_q);
                if (nbytes > sizeof(me->saved_simd)) nbytes = sizeof(me->saved_simd);
                memcpy(me->saved_simd, uc->uc_mcontext.mc_fpregs.fp_q, nbytes);
                me->saved_simd_count = nbytes / sizeof(uintptr_t);
            }
            uintptr_t uc_sp = (uintptr_t)uc->uc_mcontext.mc_gpregs.gp_sp;
            if (hl_uc_sp_valid(me, uc_sp)) {
                sp = uc_sp;
            }
        }
#else
        (void)uctx;
#endif
        __atomic_store_n(&me->saved_sp, sp, __ATOMIC_RELEASE);
    }

    hl_stw_sem_post(&g_stw_ack_sem);

    while (__atomic_load_n(&g_stw_world_stopped, __ATOMIC_ACQUIRE) != 0) {
        sigsuspend(&g_resume_mask);
    }

    hl_stw_sem_post(&g_stw_resumed_sem);
    errno = saved_errno;
}

static void hl_gc_resume_handler(int sig) {
    (void)sig;
}

static void hl_os_gc_init_locked(void) {
    if (g_os_gc_inited) return;
    g_os_gc_inited = 1;

    if (pthread_key_create(&g_gc_tls_key, hl_gc_thread_tls_dtor) == 0) {
        g_gc_tls_key_ready = 1;
    }

    hl_stw_sem_init(&g_stw_ack_sem);
    hl_stw_sem_init(&g_stw_resumed_sem);

    sigemptyset(&g_resume_mask);
    (void)pthread_sigmask(SIG_SETMASK, NULL, &g_resume_mask);
    sigaddset(&g_resume_mask, SIGUSR1);
    sigdelset(&g_resume_mask, SIGUSR2);

    struct sigaction sa_susp;
    memset(&sa_susp, 0, sizeof(sa_susp));
    sa_susp.sa_sigaction = hl_gc_suspend_handler;
    sa_susp.sa_flags = SA_SIGINFO | SA_RESTART;
    sigemptyset(&sa_susp.sa_mask);
    sigaddset(&sa_susp.sa_mask, SIGUSR1);
    sigaddset(&sa_susp.sa_mask, SIGUSR2);
    (void)sigaction(SIGUSR1, &sa_susp, NULL);

    struct sigaction sa_res;
    memset(&sa_res, 0, sizeof(sa_res));
    sa_res.sa_handler = hl_gc_resume_handler;
    sa_res.sa_flags = SA_RESTART;
    sigemptyset(&sa_res.sa_mask);
    (void)sigaction(SIGUSR2, &sa_res, NULL);

    g_gc_main_tid = pthread_self();
    g_gc_main_tid_set = 1;

    uintptr_t lo = 0;
    uintptr_t hi = 0;
    int unbounded = 0;
    hl_query_current_stack_ex(&lo, &hi, &unbounded, 1);
    (void)hl_register_thread_locked(pthread_self(), lo, hi, unbounded);
}

void hl_os_gc_init(void) {
    hl_os_gc_init_locked();
}

static int g_gc_multithreaded = 0;

void hl_os_gc_set_multithreaded(void) {
    __atomic_store_n(&g_gc_multithreaded, 1, __ATOMIC_RELEASE);
}

void hl_os_gc_add_thread_root(void *ptr, size_t size) {
    if (!ptr || size == 0) return;
    hl_os_gc_lock();
    hl_os_gc_init_locked();
    HlGcThread *t = t_hl_gc_self;
    if (!t) {
        t = hl_find_thread_unlocked(pthread_self());
        if (!t) {
            uintptr_t lo = 0;
            uintptr_t hi = 0;
            int unbounded = 0;
            int is_main = (!g_gc_main_tid_set || pthread_equal(pthread_self(), g_gc_main_tid));
            hl_query_current_stack_ex(&lo, &hi, &unbounded, is_main);
            t = hl_register_thread_locked(pthread_self(), lo, hi, unbounded);
        }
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
    hl_os_gc_init_locked();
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

void hl_os_gc_lock(void) {
    (void)pthread_mutex_lock(&g_gc_lock);
}

void hl_os_gc_unlock(void) {
    (void)pthread_mutex_unlock(&g_gc_lock);
}

HlGcTlabView *hl_os_gc_tlab(void) {
    HlGcThread *me = t_hl_gc_self;
    return me != NULL ? &me->tlab_view : NULL;
}

size_t hl_os_gc_thread_count(void) {
    return __atomic_load_n(&g_gc_thread_count, __ATOMIC_RELAXED);
}

void *hl_os_gc_alloc_slab(size_t size) {
    void *p = NULL;
    if (posix_memalign(&p, 65536, size) != 0 || p == NULL) {
        return NULL;
    }
    memset(p, 0, size);
    return p;
}

void hl_os_gc_free_slab(void *ptr, size_t size) {
    (void)size;
    free(ptr);
}

size_t hl_os_atomic_load_usize(size_t *p) {
    return __atomic_load_n(p, __ATOMIC_ACQUIRE);
}

void hl_os_atomic_store_usize(size_t *p, size_t v) {
    __atomic_store_n(p, v, __ATOMIC_RELEASE);
}

__attribute__((noinline))
static void hl_os_gc_scan_self(uintptr_t stack_lo, uintptr_t stack_hi, int unbounded, HlGcMarkFn mark_cb) {
    uintptr_t callee_regs[12];
    jmp_buf jb;
    hl_capture_callee_regs(callee_regs);
    (void)setjmp(jb);

    mark_cb((uintptr_t)&callee_regs[0], (uintptr_t)&callee_regs[12]);
    mark_cb((uintptr_t)&jb, (uintptr_t)&jb + sizeof(jb));

    volatile uintptr_t marker = 0;
    uintptr_t sp = (uintptr_t)&marker;
    if (stack_lo != 0) {
        if (sp < stack_lo) sp = stack_lo;
    } else if (unbounded && sp < stack_hi && (stack_hi - sp) > (128UL * 1024UL * 1024UL)) {
        sp = stack_hi - (128UL * 1024UL * 1024UL);
    }
    if (sp < stack_hi) {
        mark_cb(sp, stack_hi);
    }
}

void hl_os_gc_stop_and_scan_ex(HlGcMarkFn mark_cb, HlGcMarkFn bump_cb) {
    if (!mark_cb) return;
    hl_os_gc_init_locked();

    pthread_t self = pthread_self();
    HlGcThread *self_node = hl_find_thread_unlocked(self);
    if (!self_node) {
        uintptr_t lo = 0;
        uintptr_t hi = 0;
        int unbounded = 0;
        int is_main = (!g_gc_main_tid_set || pthread_equal(self, g_gc_main_tid));
        hl_query_current_stack_ex(&lo, &hi, &unbounded, is_main);
        self_node = hl_register_thread_locked(self, lo, hi, unbounded);
    }

    __atomic_store_n(&g_stw_world_stopped, 1, __ATOMIC_RELEASE);
    g_stw_stopped_count = 0;

    for (HlGcThread *t = g_gc_threads; t != NULL; t = t->next) {
        t->signaled = 0;
        if (pthread_equal(t->tid, self)) continue;
        t->saved_sp = 0;
        memset(t->saved_regs, 0, sizeof(t->saved_regs));
        memset(t->saved_simd, 0, sizeof(t->saved_simd));
        t->saved_simd_count = 0;
        if (pthread_kill(t->tid, SIGUSR1) == 0) {
            t->signaled = 1;
            g_stw_stopped_count += 1;
        }
    }

    for (int i = 0; i < g_stw_stopped_count; i++) {
        hl_stw_sem_wait(&g_stw_ack_sem);
    }

    for (HlGcThread *t = g_gc_threads; t != NULL; t = t->next) {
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
        for (size_t ri = 0; ri < t->tls_roots_len; ri++) {
            HlGcTlsRoot *r = &t->tls_roots[ri];
            if (r->ptr != NULL && r->size > 0) {
                uintptr_t rp = (uintptr_t)r->ptr;
                if (r->size <= UINTPTR_MAX - rp) {
                    mark_cb(rp, rp + r->size);
                }
            }
        }
        if (!t->signaled) continue;
        uintptr_t sp = __atomic_load_n(&t->saved_sp, __ATOMIC_ACQUIRE);
        mark_cb((uintptr_t)&t->saved_regs[0], (uintptr_t)&t->saved_regs[32]);
        if (t->saved_simd_count > 0) {
            size_t scnt = t->saved_simd_count <= 64 ? t->saved_simd_count : 64;
            mark_cb((uintptr_t)&t->saved_simd[0], (uintptr_t)&t->saved_simd[scnt]);
        }
        if (sp != 0) {
            if (sp > 128) {
                sp -= 128;
            } else {
                sp = 0;
            }
            if (t->stack_lo != 0) {
                if (sp < t->stack_lo) sp = t->stack_lo;
            } else if (t->stack_unbounded) {
                if (sp < t->stack_hi && (t->stack_hi - sp) > (128UL * 1024UL * 1024UL)) {
                    sp = t->stack_hi - (128UL * 1024UL * 1024UL);
                }
            }
            if (sp < t->stack_hi) {
                mark_cb(sp, t->stack_hi);
            }
        }
    }

    hl_os_gc_scan_self(self_node->stack_lo, self_node->stack_hi, self_node->stack_unbounded, mark_cb);
}

void hl_os_gc_stop_and_scan(HlGcMarkFn mark_cb) {
    hl_os_gc_stop_and_scan_ex(mark_cb, NULL);
}

void hl_os_gc_resume_world(void) {
    if (g_stw_stopped_count <= 0) {
        __atomic_store_n(&g_stw_world_stopped, 0, __ATOMIC_RELEASE);
        return;
    }

    __atomic_store_n(&g_stw_world_stopped, 0, __ATOMIC_RELEASE);
    for (HlGcThread *t = g_gc_threads; t != NULL; t = t->next) {
        if (t->signaled) {
            t->signaled = 0;
            (void)pthread_kill(t->tid, SIGUSR2);
        }
    }

    for (int i = 0; i < g_stw_stopped_count; i++) {
        hl_stw_sem_wait(&g_stw_resumed_sem);
    }
    g_stw_stopped_count = 0;
}

/* ---------- Portable POSIX Threading Primitives ---------- */

typedef struct HlThreadHandle {
    pthread_t tid;
} HlThreadHandle;

typedef struct HlThreadStart {
    HlThreadStartFn fn;
    void *arg;
    pthread_mutex_t ready_mtx;
    pthread_cond_t ready_cv;
    int ready;
} HlThreadStart;

static void *hl_posix_thread_trampoline(void *raw) {
    HlThreadStart *st = (HlThreadStart *)raw;
    HlThreadStartFn fn = st->fn;
    void *volatile arg_keep = st->arg;

    uintptr_t lo = 0;
    uintptr_t hi = 0;
    int unbounded = 0;
    hl_query_current_stack_ex(&lo, &hi, &unbounded, 0);

    hl_os_gc_lock();
    hl_os_gc_init_locked();
    (void)hl_register_thread_locked(pthread_self(), lo, hi, unbounded);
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

    (void)pthread_mutex_lock(&st->ready_mtx);
    st->ready = 1;
    (void)pthread_cond_signal(&st->ready_cv);
    (void)pthread_mutex_unlock(&st->ready_mtx);

    void *ret = fn((void *)arg_keep);

    hl_os_gc_lock();
    hl_unregister_thread_locked(pthread_self());
    hl_os_gc_unlock();

    return ret;
}

int32_t hl_thread_spawn(HlThreadStartFn fn, void *arg, uint64_t *out_handle) {
    if (!fn || !out_handle) return -1;
    *out_handle = 0;

    void *volatile arg_pin = arg;

    uintptr_t parent_lo = 0;
    uintptr_t parent_hi = 0;
    int parent_unbounded = 0;
    int parent_is_main = (!g_gc_main_tid_set || pthread_equal(pthread_self(), g_gc_main_tid));
    hl_query_current_stack_ex(&parent_lo, &parent_hi, &parent_unbounded, parent_is_main);
    __atomic_store_n(&g_gc_multithreaded, 1, __ATOMIC_RELEASE);
    hl_os_gc_lock();
    hl_os_gc_init_locked();
    (void)hl_register_thread_locked(pthread_self(), parent_lo, parent_hi, parent_unbounded);
    hl_gc_notify_multithreaded_locked();
    hl_os_gc_unlock();

    HlThreadHandle *h = (HlThreadHandle *)malloc(sizeof(HlThreadHandle));
    HlThreadStart *st = (HlThreadStart *)malloc(sizeof(HlThreadStart));
    if (!h || !st) {
        free(h);
        free(st);
        return -1;
    }

    st->fn = fn;
    st->arg = arg;
    st->ready = 0;
    (void)pthread_mutex_init(&st->ready_mtx, NULL);
    (void)pthread_cond_init(&st->ready_cv, NULL);

    int rc = pthread_create(&h->tid, NULL, hl_posix_thread_trampoline, st);
    if (rc != 0) {
        (void)pthread_cond_destroy(&st->ready_cv);
        (void)pthread_mutex_destroy(&st->ready_mtx);
        free(st);
        free(h);
        return -1;
    }

    (void)pthread_mutex_lock(&st->ready_mtx);
    while (!st->ready) {
        (void)pthread_cond_wait(&st->ready_cv, &st->ready_mtx);
    }
    (void)pthread_mutex_unlock(&st->ready_mtx);

    (void)pthread_cond_destroy(&st->ready_cv);
    (void)pthread_mutex_destroy(&st->ready_mtx);
    free(st);
    (void)arg_pin;

    *out_handle = (uint64_t)(uintptr_t)h;
    return 0;
}

int32_t hl_thread_join(uint64_t handle) {
    if (handle == 0) return -1;
    HlThreadHandle *h = (HlThreadHandle *)(uintptr_t)handle;
    int rc = pthread_join(h->tid, NULL);
    free(h);
    return rc == 0 ? 0 : -1;
}

void *hl_mutex_new(void) {
    pthread_mutex_t *m = (pthread_mutex_t *)malloc(sizeof(pthread_mutex_t));
    if (!m) hl_panic("out of memory allocating mutex");
    (void)pthread_mutex_init(m, NULL);
    return m;
}

void hl_mutex_lock(void *mtx) {
    if (mtx) (void)pthread_mutex_lock((pthread_mutex_t *)mtx);
}

void hl_mutex_unlock(void *mtx) {
    if (mtx) (void)pthread_mutex_unlock((pthread_mutex_t *)mtx);
}

void hl_mutex_destroy(void *mtx) {
    if (!mtx) return;
    (void)pthread_mutex_destroy((pthread_mutex_t *)mtx);
    free(mtx);
}

void *hl_cond_new(void) {
    pthread_cond_t *cv = (pthread_cond_t *)malloc(sizeof(pthread_cond_t));
    if (!cv) hl_panic("out of memory allocating condvar");
    (void)pthread_cond_init(cv, NULL);
    return cv;
}

void hl_cond_wait(void *cv, void *mtx) {
    if (cv && mtx) (void)pthread_cond_wait((pthread_cond_t *)cv, (pthread_mutex_t *)mtx);
}

void hl_cond_signal(void *cv) {
    if (cv) (void)pthread_cond_signal((pthread_cond_t *)cv);
}

void hl_cond_broadcast(void *cv) {
    if (cv) (void)pthread_cond_broadcast((pthread_cond_t *)cv);
}

void hl_cond_destroy(void *cv) {
    if (!cv) return;
    (void)pthread_cond_destroy((pthread_cond_t *)cv);
    free(cv);
}

/* ---------- Chunked File Handles, FS Extras, CSPRNG, Signals & Piped Spawn ---------- */

const char *hl_os_name(void) {
#if defined(__APPLE__)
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

#if (defined(__linux__) || defined(__FreeBSD__)) && (defined(__aarch64__) || defined(__arm__))
#include <sys/auxv.h>
#endif
#if defined(__APPLE__) && defined(__aarch64__)
#include <sys/sysctl.h>
#endif

uint32_t hl_cpu_count(void) {
#if defined(_SC_NPROCESSORS_ONLN)
    long n = sysconf(_SC_NPROCESSORS_ONLN);
    if (n > 0) return (uint32_t)n;
#endif
    return 1u;
}

uint64_t hl_cpu_arm_caps(void) {
#if defined(__aarch64__) && (defined(__linux__) || defined(__FreeBSD__))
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
    if (hw & (1UL << 1)) caps |= (1ULL << 0);  /* NEON / ASIMD */
    if (hw & (1UL << 3)) caps |= (1ULL << 1);  /* AES */
    if (hw & (1UL << 4)) caps |= (1ULL << 2);  /* PMULL */
    if (hw & (1UL << 5)) caps |= (1ULL << 3);  /* SHA1 */
    if (hw & (1UL << 6)) caps |= (1ULL << 4);  /* SHA2 */
    if (hw & (1UL << 7)) caps |= (1ULL << 5);  /* CRC32 */
    if (hw & (1UL << 8)) caps |= (1ULL << 6);  /* ATOMICS / LSE */
    if ((hw & ((1UL << 9) | (1UL << 10))) == ((1UL << 9) | (1UL << 10))) caps |= (1ULL << 7); /* FP16 */
    if (hw & (1UL << 20)) caps |= (1ULL << 8); /* DOTPROD */
    if (hw & (1UL << 21)) caps |= (1ULL << 9); /* SHA512 */
    if (hw & (1UL << 17)) caps |= (1ULL << 10); /* SHA3 */
    if (hw & (1UL << 12)) caps |= (1ULL << 11); /* RDM */
    if (hw & (1UL << 22)) caps |= (1ULL << 12); /* SVE */
    if (hw2 & (1UL << 1)) caps |= (1ULL << 13); /* SVE2 */
    if (hw2 & (1UL << 13)) caps |= (1ULL << 14); /* I8MM */
    if (hw2 & (1UL << 14)) caps |= (1ULL << 15); /* BF16 */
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
    if (hw & (1UL << 12)) caps |= (1ULL << 0); /* NEON */
    if (hw2 & (1UL << 0)) caps |= (1ULL << 1); /* AES */
    if (hw2 & (1UL << 1)) caps |= (1ULL << 2); /* PMULL */
    if (hw2 & (1UL << 2)) caps |= (1ULL << 3); /* SHA1 */
    if (hw2 & (1UL << 3)) caps |= (1ULL << 4); /* SHA2 */
    if (hw2 & (1UL << 4)) caps |= (1ULL << 5); /* CRC32 */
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
    return 0;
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

static int64_t hl_neg_errno(void) {
    int e = errno;
    return e > 0 ? -(int64_t)e : -1;
}

int64_t hl_file_open(const char *path, int32_t flags, int32_t mode) {
    if (!path || path[0] == '\0') return -EINVAL;
    int oflags = O_CLOEXEC;
    int r = (flags & 1) != 0;
    int w = (flags & 2) != 0;
    if (r && w) {
        oflags |= O_RDWR;
    } else if (w) {
        oflags |= O_WRONLY;
    } else {
        oflags |= O_RDONLY;
    }
    if ((flags & 4) != 0) oflags |= O_CREAT;
    if ((flags & 8) != 0) oflags |= O_TRUNC;
    if ((flags & 16) != 0) oflags |= O_APPEND;
    if ((flags & 32) != 0) oflags |= O_EXCL;
#ifdef O_NOFOLLOW
    if ((flags & 64) != 0 || ((flags & 4) != 0 && (flags & 32) != 0)) oflags |= O_NOFOLLOW;
#endif

    int fd;
    do {
        fd = open(path, oflags, (mode_t)(mode > 0 ? mode : 0644));
    } while (fd < 0 && errno == EINTR);
    if (fd < 0) return hl_neg_errno();
    return (int64_t)fd;
}

int32_t hl_file_close(int64_t handle) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return -EBADF;
    int rc = close(fd);
    if (rc != 0 && errno == EINTR) return 0;
    return rc == 0 ? 0 : (int32_t)hl_neg_errno();
}

int64_t hl_file_read(int64_t handle, uint8_t *buf, size_t len) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || (!buf && len > 0)) return -EINVAL;
    if (len == 0) return 0;
    size_t cap = len > 0x7ffff000U ? 0x7ffff000U : len;
    ssize_t n;
    do {
        n = read(fd, buf, cap);
    } while (n < 0 && errno == EINTR);
    if (n < 0) return hl_neg_errno();
    return (int64_t)n;
}

int64_t hl_file_read_at(int64_t handle, uint8_t *buf, size_t len, int64_t offset) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || offset < 0 || (!buf && len > 0)) return -EINVAL;
    if (len == 0) return 0;
    size_t cap = len > 0x7ffff000U ? 0x7ffff000U : len;
    ssize_t n;
    do {
        n = pread(fd, buf, cap, (off_t)offset);
    } while (n < 0 && errno == EINTR);
    if (n < 0) return hl_neg_errno();
    return (int64_t)n;
}

int64_t hl_file_write(int64_t handle, const uint8_t *buf, size_t len) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || (!buf && len > 0)) return -EINVAL;
    if (len == 0) return 0;
    size_t cap = len > 0x7ffff000U ? 0x7ffff000U : len;
    ssize_t n;
    do {
        n = write(fd, buf, cap);
    } while (n < 0 && errno == EINTR);
    if (n < 0) return hl_neg_errno();
    return (int64_t)n;
}

int64_t hl_file_write_at(int64_t handle, const uint8_t *buf, size_t len, int64_t offset) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || offset < 0 || (!buf && len > 0)) return -EINVAL;
    if (len == 0) return 0;
    size_t cap = len > 0x7ffff000U ? 0x7ffff000U : len;
    ssize_t n;
    do {
        n = pwrite(fd, buf, cap, (off_t)offset);
    } while (n < 0 && errno == EINTR);
    if (n < 0) return hl_neg_errno();
    return (int64_t)n;
}

int64_t hl_file_seek(int64_t handle, int64_t offset, int32_t whence) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return -EBADF;
    int w = SEEK_SET;
    if (whence == 0) w = SEEK_SET;
    else if (whence == 1) w = SEEK_CUR;
    else if (whence == 2) w = SEEK_END;
    else return -EINVAL;
    off_t pos = lseek(fd, (off_t)offset, w);
    if (pos < 0) return hl_neg_errno();
    return (int64_t)pos;
}

int32_t hl_file_sync(int64_t handle) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return -EBADF;
    int rc;
    do {
        rc = fsync(fd);
    } while (rc < 0 && errno == EINTR);
    return rc == 0 ? 0 : (int32_t)hl_neg_errno();
}

int64_t hl_file_handle_size(int64_t handle) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return -EBADF;
    struct stat st;
    if (fstat(fd, &st) != 0) return hl_neg_errno();
    return (int64_t)st.st_size;
}

int32_t hl_file_truncate(int64_t handle, int64_t size) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0 || size < 0) return -EINVAL;
    int rc;
    do {
        rc = ftruncate(fd, (off_t)size);
    } while (rc < 0 && errno == EINTR);
    return rc == 0 ? 0 : (int32_t)hl_neg_errno();
}

int64_t hl_file_std_handle(int32_t which) {
    if (which == 0) return (int64_t)STDIN_FILENO;
    if (which == 1) return (int64_t)STDOUT_FILENO;
    if (which == 2) return (int64_t)STDERR_FILENO;
    return -1;
}

int32_t hl_file_is_pipe(int64_t handle) {
    int fd = hl_validate_fd_handle(handle);
    if (fd < 0) return 0;
    struct stat st;
    if (fstat(fd, &st) != 0) return 0;
    return S_ISFIFO(st.st_mode) ? 1 : 0;
}

int32_t hl_fs_rename(const char *old_path, const char *new_path) {
    if (!old_path || !new_path) return -EINVAL;
    return rename(old_path, new_path) == 0 ? 0 : (int32_t)hl_neg_errno();
}

int32_t hl_fs_chmod(const char *path, int32_t mode) {
    if (!path) return -EINVAL;
    return chmod(path, (mode_t)mode) == 0 ? 0 : (int32_t)hl_neg_errno();
}

int32_t hl_fs_symlink(const char *target, const char *link_path) {
    if (!target || !link_path) return -EINVAL;
    return symlink(target, link_path) == 0 ? 0 : (int32_t)hl_neg_errno();
}

int64_t hl_fs_readlink(const char *path, char *buf, size_t cap) {
    if (!path || !buf || cap < 2) return -EINVAL;
    ssize_t n = readlink(path, buf, cap);
    if (n < 0) return hl_neg_errno();
    if ((size_t)n >= cap) return -ENAMETOOLONG;
    buf[n] = '\0';
    return (int64_t)n;
}

int64_t hl_fs_realpath(const char *path, char *buf, size_t cap) {
    if (!path || !buf || cap < 2) return -EINVAL;
    char *resolved = realpath(path, NULL);
    if (!resolved) return hl_neg_errno();
    size_t n = strlen(resolved);
    if (n >= cap) {
        free(resolved);
        return -ENAMETOOLONG;
    }
    memcpy(buf, resolved, n + 1);
    free(resolved);
    return (int64_t)n;
}

int32_t hl_fs_rmdir(const char *path) {
    if (!path) return -EINVAL;
    return rmdir(path) == 0 ? 0 : (int32_t)hl_neg_errno();
}

int64_t hl_fs_temp_dir(char *buf, size_t cap) {
    if (!buf || cap < 2) return -EINVAL;
    const char *td = getenv("TMPDIR");
    if (!td || td[0] == '\0') td = "/tmp";
    size_t n = strlen(td);
    if (n >= cap) return -ENAMETOOLONG;
    memcpy(buf, td, n + 1);
    return (int64_t)n;
}

int32_t hl_os_random_bytes(uint8_t *buf, size_t len) {
    if (!buf && len > 0) return -EINVAL;
#if defined(__APPLE__) || defined(__FreeBSD__)
    if (len > 0) {
        arc4random_buf(buf, len);
    }
    return 0;
#else
    size_t off = 0;
    while (off < len) {
        ssize_t n = getrandom(buf + off, len - off, 0);
        if (n > 0) {
            off += (size_t)n;
            continue;
        }
        if (n < 0 && errno == EINTR) continue;
        if (n < 0 && errno == ENOSYS) {
            int fd = open("/dev/urandom", O_RDONLY | O_CLOEXEC);
            if (fd < 0) return (int32_t)hl_neg_errno();
            while (off < len) {
                ssize_t r = read(fd, buf + off, len - off);
                if (r > 0) {
                    off += (size_t)r;
                } else if (r < 0 && errno == EINTR) {
                    continue;
                } else {
                    int e = errno;
                    close(fd);
                    return e > 0 ? -e : -1;
                }
            }
            close(fd);
            return 0;
        }
        return (int32_t)hl_neg_errno();
    }
    return 0;
#endif
}

static volatile sig_atomic_t g_hl_interrupted = 0;

static void hl_interrupt_handler(int sig) {
    (void)sig;
    g_hl_interrupted = 1;
}

void hl_signal_watch_interrupt(void) {
    struct sigaction sa;
    memset(&sa, 0, sizeof(sa));
    sa.sa_handler = hl_interrupt_handler;
    sigemptyset(&sa.sa_mask);
    sa.sa_flags = 0;
    (void)sigaction(SIGINT, &sa, NULL);
    (void)sigaction(SIGTERM, &sa, NULL);
}

int32_t hl_signal_interrupted(void) {
    return g_hl_interrupted != 0 ? 1 : 0;
}

void hl_signal_reset_interrupt(void) {
    g_hl_interrupted = 0;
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
    if (argc > (SIZE_MAX / sizeof(char *)) - 2) return -ENOMEM;

    int in_p[2] = {-1, -1};
    int out_p[2] = {-1, -1};
    int err_p[2] = {-1, -1};
    int exec_p[2] = {-1, -1};
    if (hl_pipe_cloexec(in_p) != 0 || hl_pipe_cloexec(out_p) != 0 || hl_pipe_cloexec(err_p) != 0 || hl_pipe_cloexec(exec_p) != 0) {
        int e = errno;
        if (in_p[0] >= 0) { close(in_p[0]); close(in_p[1]); }
        if (out_p[0] >= 0) { close(out_p[0]); close(out_p[1]); }
        if (err_p[0] >= 0) { close(err_p[0]); close(err_p[1]); }
        if (exec_p[0] >= 0) { close(exec_p[0]); close(exec_p[1]); }
        return e > 0 ? -e : -1;
    }

    char **argv = (char **)calloc(argc + 2, sizeof(char *));
    if (!argv) {
        close(in_p[0]); close(in_p[1]);
        close(out_p[0]); close(out_p[1]);
        close(err_p[0]); close(err_p[1]);
        close(exec_p[0]); close(exec_p[1]);
        return -ENOMEM;
    }
    argv[0] = (char *)prog;
    for (size_t i = 0; i < argc; i++) {
        argv[i + 1] = (char *)((args && args[i]) ? args[i] : "");
    }
    argv[argc + 1] = NULL;

    fflush(NULL);
    pid_t pid = fork();
    if (pid < 0) {
        int e = errno;
        free(argv);
        close(in_p[0]); close(in_p[1]);
        close(out_p[0]); close(out_p[1]);
        close(err_p[0]); close(err_p[1]);
        close(exec_p[0]); close(exec_p[1]);
        return e > 0 ? -e : -1;
    }

    if (pid == 0) {
        if (g_tls_set_sigpipe) {
            signal(SIGPIPE, SIG_DFL);
        }
        close(in_p[1]);
        close(out_p[0]);
        close(err_p[0]);
        close(exec_p[0]);
        in_p[0] = hl_child_evacuate_stdio_fd(in_p[0]);
        out_p[1] = hl_child_evacuate_stdio_fd(out_p[1]);
        err_p[1] = hl_child_evacuate_stdio_fd(err_p[1]);
        exec_p[1] = hl_child_evacuate_stdio_fd(exec_p[1]);
        hl_dup2_stdio_no_cloexec(in_p[0], STDIN_FILENO);
        hl_dup2_stdio_no_cloexec(out_p[1], STDOUT_FILENO);
        hl_dup2_stdio_no_cloexec(err_p[1], STDERR_FILENO);
        if (in_p[0] > STDERR_FILENO) close(in_p[0]);
        if (out_p[1] > STDERR_FILENO) close(out_p[1]);
        if (err_p[1] > STDERR_FILENO) close(err_p[1]);
        execvp(prog, argv);
        int32_t e = errno > 0 ? errno : ENOENT;
        write_exec_errno(exec_p[1], e);
        close(exec_p[1]);
        _exit(127);
    }

    free(argv);
    close(in_p[0]);
    close(out_p[1]);
    close(err_p[1]);
    close(exec_p[1]);

    int32_t child_err = read_exec_errno(exec_p[0]);
    close(exec_p[0]);
    if (child_err > 0) {
        int st = 0;
        while (waitpid(pid, &st, 0) < 0 && errno == EINTR) {}
        close(in_p[1]);
        close(out_p[0]);
        close(err_p[0]);
        return -child_err;
    }

    *out_stdin_h = (int64_t)in_p[1];
    *out_stdout_h = (int64_t)out_p[0];
    *out_stderr_h = (int64_t)err_p[0];
    return (int32_t)pid;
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
