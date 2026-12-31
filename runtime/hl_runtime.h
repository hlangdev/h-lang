#ifndef HL_RUNTIME_H
#define HL_RUNTIME_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

typedef struct HlArenaBlock {
    struct HlArenaBlock *prev;
    size_t cap;
    size_t used;
    size_t pad;
    uint8_t data[];
} HlArenaBlock;

typedef struct HlArena {
    HlArenaBlock *current;
    size_t default_block_size;
    HlArenaBlock *inline_blk;
} HlArena;

typedef struct HlArray {
    void *data;
    size_t len;
    size_t cap;
} HlArray;

#define HL_GC_TLAB_CLASSES 16
#define HL_GC_TLAB_CAP 256

typedef struct HlGcTlabView {
    size_t *counts;
    void **slots;
    uintptr_t *bump_cur;
    uintptr_t *bump_end;
} HlGcTlabView;

typedef void (*HlGcMarkFn)(uintptr_t lo, uintptr_t hi);
typedef void *(*HlThreadStartFn)(void *arg);

void hl_init(void);
void hl_init_args(int32_t argc, char **argv);
int32_t hl_argc(void);
const char *hl_argv(int32_t idx);
size_t hl_cstr_len(const char *s);
const char *hl_read_file(const char *path, size_t *out_len);
int32_t hl_write_file(const char *path, const char *data, size_t len);
int32_t hl_run_cmd(const char *cmd);
int32_t hl_remove_file(const char *path);
int32_t hl_file_exists(const char *path);
int32_t hl_is_executable(const char *path);
int32_t hl_path_kind(const char *path);
int32_t hl_lpath_kind(const char *path);
int64_t hl_file_size(const char *path);
int32_t hl_mkdir(const char *path, int32_t mode);
const char **hl_list_dir(const char *path, uint8_t **out_kinds, size_t *out_count);
int32_t hl_spawn_argv(const char *prog, const char *const *args, size_t argc);
int32_t hl_spawn_argv_dir(const char *prog, const char *const *args, size_t argc, const char *cwd);
int32_t hl_wait_pid(int32_t pid, int32_t *out_status);
int32_t hl_kill_pid(int32_t pid, int32_t sig);
int32_t hl_capture_argv(
    const char *prog,
    const char *const *args,
    size_t argc,
    const char **out_stdout,
    size_t *out_stdout_len,
    const char **out_stderr,
    size_t *out_stderr_len,
    int32_t *out_status
);
void hl_os_write_stderr(const char *data, size_t len);
int32_t hl_os_is_tty(int32_t which);
void hl_os_print_stack_trace(int32_t skip_frames);
void hl_os_prepare_abort(void);
void hl_os_install_crash_handler(void);
void hl_os_write_stdout(const char *data, size_t len);
void hl_os_flush_stdout(void);
void hl_os_write_stdout_line(const char *data, size_t len);
void *hl_os_fopen_utf8(const char *path, const char *mode);
int32_t hl_os_remove_utf8(const char *path);
#ifndef _WIN32
void hl_os_ignore_sigpipe_for_tls(void);
#endif
int64_t hl_os_file_seek_end_tell(void *file_handle);
int32_t hl_os_file_has_error(void *file_handle);
int32_t hl_os_format_f64(double val, char *buf, size_t cap);
int64_t hl_exe_path(char *buf, size_t cap);
void hl_eputs(const char *msg);
int32_t hl_getpid(void);
const char *hl_os_name(void);
const char *hl_arch_name(void);
uint32_t hl_cpu_count(void);
uint64_t hl_cpu_arm_caps(void);
void hl_process_exit(int32_t code);

/* Portable chunked & random-access 64-bit file handle API */
/* flags bitmask: 1=READ, 2=WRITE, 4=CREATE, 8=TRUNC, 16=APPEND, 32=EXCL */
int64_t hl_file_open(const char *path, int32_t flags, int32_t mode);
int32_t hl_file_close(int64_t handle);
int64_t hl_file_read(int64_t handle, uint8_t *buf, size_t len);
int64_t hl_file_read_at(int64_t handle, uint8_t *buf, size_t len, int64_t offset);
int64_t hl_file_write(int64_t handle, const uint8_t *buf, size_t len);
int64_t hl_file_write_at(int64_t handle, const uint8_t *buf, size_t len, int64_t offset);
int64_t hl_file_seek(int64_t handle, int64_t offset, int32_t whence);
int32_t hl_file_sync(int64_t handle);
int64_t hl_file_handle_size(int64_t handle);
int32_t hl_file_truncate(int64_t handle, int64_t size);
int64_t hl_file_std_handle(int32_t which);
int32_t hl_file_is_pipe(int64_t handle);

/* Portable filesystem extras, CSPRNG, interrupt signal flag, and piped child process */
int32_t hl_fs_rename(const char *old_path, const char *new_path);
int32_t hl_fs_chmod(const char *path, int32_t mode);
int32_t hl_fs_symlink(const char *target, const char *link_path);
int64_t hl_fs_readlink(const char *path, char *buf, size_t cap);
int64_t hl_fs_realpath(const char *path, char *buf, size_t cap);
int32_t hl_fs_rmdir(const char *path);
int64_t hl_fs_temp_dir(char *buf, size_t cap);
int32_t hl_os_random_bytes(uint8_t *buf, size_t len);
void hl_signal_watch_interrupt(void);
int32_t hl_signal_interrupted(void);
void hl_signal_reset_interrupt(void);
int32_t hl_spawn_piped(
    const char *prog,
    const char *const *args,
    size_t argc,
    int64_t *out_stdin_h,
    int64_t *out_stdout_h,
    int64_t *out_stderr_h
);

/* Portable environment, clocks, and networking */
const char *hl_env_get(const char *name);
int32_t hl_env_set(const char *name, const char *val);
int32_t hl_env_unset(const char *name);
int32_t hl_env_cwd(char *buf, size_t cap);
int64_t hl_time_now_ns(void);
int64_t hl_time_monotonic_ns(void);
void hl_time_sleep_ms(int64_t ms);
int64_t hl_net_resolve(const char *host, char *out_buf, size_t out_cap);
int64_t hl_net_tcp_listen(const char *host, uint16_t port);
int64_t hl_net_tcp_connect(const char *host, uint16_t port);
int64_t hl_net_tcp_connect_ex(const char *host, uint16_t port, int64_t timeout_ms);
int32_t hl_net_set_timeout(int64_t handle, int64_t timeout_ms);
int64_t hl_net_tcp_accept(int64_t listen_handle);
int64_t hl_net_tcp_send(int64_t handle, const uint8_t *buf, size_t len);
int64_t hl_net_tcp_recv(int64_t handle, uint8_t *buf, size_t len);
int64_t hl_net_udp_bind(const char *host, uint16_t port);
int64_t hl_net_udp_send_to(
    int64_t handle,
    const char *host,
    uint16_t port,
    const uint8_t *buf,
    size_t len
);
int64_t hl_net_udp_recv(int64_t handle, uint8_t *buf, size_t len);
uint16_t hl_net_local_port(int64_t handle);
void hl_net_close(int64_t handle);

/* OS-verified TLS 1.2/1.3 client stream (dlopen OpenSSL on POSIX, Schannel on Win32) */
void *hl_tls_connect(
    int64_t tcp_handle,
    const char *server_name,
    int32_t insecure_skip_verify,
    char *err_buf,
    size_t err_cap
);
int64_t hl_tls_read(void *tls_conn, uint8_t *buf, size_t len);
int64_t hl_tls_write(void *tls_conn, const uint8_t *buf, size_t len);
void hl_tls_close(void *tls_conn);

/* Standalone H garbage collector API */
void hl_gc_init(void);
void *hl_gc_alloc(size_t size);
void *hl_gc_alloc_atomic(size_t size);
void *hl_gc_alloc_typed(size_t size, uint64_t ptr_mask);
void *hl_gc_alloc_small(size_t cls, size_t slot_sz);
void hl_gc_set_thread_tlab(HlGcTlabView *tv);
void hl_gc_unregister_tlab(HlGcTlabView *tv);
void hl_gc_notify_multithreaded(void);
void hl_gc_notify_multithreaded_locked(void);
void hl_gc_add_root(void *ptr, size_t size);
void hl_gc_add_thread_root(void *ptr, size_t size);
void hl_gc_register_tls_roots_fn(void (*cb)(void));
void hl_gc_remove_root(void *ptr);
void hl_gc_collect(void);
size_t hl_gc_live_bytes(void);
size_t hl_gc_total_collections(void);

/* Platform GC synchronization, TLAB, aligned slabs, and Stop-The-World hooks */
void hl_os_gc_init(void);
void hl_os_gc_set_multithreaded(void);
void hl_os_gc_lock(void);
void hl_os_gc_unlock(void);
void hl_os_gc_add_thread_root(void *ptr, size_t size);
void hl_os_gc_register_tls_roots_fn(void (*cb)(void));
void hl_os_gc_stop_and_scan(HlGcMarkFn mark_cb);
void hl_os_gc_stop_and_scan_ex(HlGcMarkFn mark_cb, HlGcMarkFn bump_cb);
size_t hl_os_gc_thread_count(void);
void hl_os_gc_resume_world(void);
HlGcTlabView *hl_os_gc_tlab(void);
void *hl_os_gc_alloc_slab(size_t size);
void hl_os_gc_free_slab(void *ptr, size_t size);
size_t hl_os_atomic_load_usize(size_t *p);
void hl_os_atomic_store_usize(size_t *p, size_t v);

/* Platform threading primitives (threads automatically register with GC) */
int32_t hl_thread_spawn(HlThreadStartFn fn, void *arg, uint64_t *out_handle);
int32_t hl_thread_join(uint64_t handle);
void *hl_mutex_new(void);
void hl_mutex_lock(void *mtx);
void hl_mutex_unlock(void *mtx);
void hl_mutex_destroy(void *mtx);
void *hl_cond_new(void);
void hl_cond_wait(void *cv, void *mtx);
void hl_cond_signal(void *cv);
void hl_cond_broadcast(void *cv);
void hl_cond_destroy(void *cv);

/* GC-managed growable Array[T] helpers */
HlArray *hl_array_new(size_t elem_size, size_t init_len);
HlArray *hl_array_new_atomic(size_t elem_size, size_t init_len);
void *hl_array_push_slot(HlArray *arr, size_t elem_size);
void *hl_array_push_slot_atomic(HlArray *arr, size_t elem_size);
void *hl_array_pop_slot(HlArray *arr, size_t elem_size);

/* Runtime bounds and slice range checks */
void hl_bounds_check(size_t index, size_t len);
void hl_slice_check(size_t start, size_t stop, size_t len);

/* Manual heap allocation */
void *hl_manual_alloc(size_t size);
void hl_manual_free(void *ptr);

/* Scoped bump arena allocator */
HlArena *hl_arena_create(size_t initial_cap);
void *hl_arena_alloc(HlArena *arena, size_t size, size_t align);
void hl_arena_destroy(HlArena *arena);

/* Runtime memory counters, attribution profiler, and pause/allocation tracing */
typedef struct HlMemStats {
    uint64_t gc_alloc_bytes;
    uint64_t gc_alloc_count;
    uint64_t gc_live_bytes;
    uint64_t gc_collections;
    uint64_t gc_pause_ns_total;
    uint64_t gc_pause_ns_max;
    uint64_t gc_pause_ns_last;
    uint64_t arena_alloc_bytes;
    uint64_t arena_alloc_count;
    uint64_t arena_blocks_created;
    uint64_t heap_alloc_bytes;
    uint64_t heap_alloc_count;
    uint64_t heap_free_count;
} HlMemStats;

void hl_mem_stats_snapshot(HlMemStats *out);
void hl_mem_stats_reset(void);
void hl_mem_profile_set_enabled(int32_t enabled);
int32_t hl_mem_profile_is_enabled(void);
void hl_mem_profile_set_trace(int32_t enabled);
int32_t hl_mem_profile_is_trace(void);
void hl_mem_profile_record_arena(size_t bytes, size_t count);
void hl_mem_profile_record_heap_alloc(size_t bytes);
void hl_mem_profile_record_heap_free(void);
void hl_mem_profile_dump_stderr(void);

/* { ptr, len } NUL-terminated base-pointer String helpers */
const char *hl_str_concat_len(
    const char *a_ptr,
    size_t a_len,
    const char *b_ptr,
    size_t b_len,
    size_t *out_len
);
const char *hl_i64_to_str_len(int64_t val, size_t *out_len);
const char *hl_u64_to_str_len(uint64_t val, size_t *out_len);
const char *hl_f64_to_str_len(double val, size_t *out_len);
const char *hl_bool_to_str_len(bool val, size_t *out_len);
const char *hl_str_from_bytes(const char *ptr, size_t len);
bool hl_str_eq_len(const char *a_ptr, size_t a_len, const char *b_ptr, size_t b_len);

int32_t hl_puts(const char *cstr);
int32_t hl_puts_len(const char *ptr, size_t len);
void hl_panic(const char *msg);

/* Cross-platform dynamic library loader (POSIX dlopen / Win32 LoadLibraryW) */
void *hl_dlopen(const char *path, int32_t flags);
void *hl_dlsym(void *handle, const char *symbol);
int32_t hl_dlclose(void *handle);
const char *hl_dlerror(void);
void hl_ffi_call_ptr_i32(void *fn_ptr, void *arg0, int32_t arg1);
void *hl_ffi_call_p6(void *fn_ptr, void *a0, void *a1, void *a2, void *a3, void *a4, void *a5);
void hl_nogc_set_args(int32_t argc, char **argv);

#endif
