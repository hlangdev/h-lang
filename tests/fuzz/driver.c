#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <string.h>

extern void hl_gc_init(void);
extern void hl_gc_collect(void);
extern int32_t hlc_fuzz_run(const uint8_t *data, size_t len);

static int g_inited = 0;
static uint64_t g_iters = 0;

int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
    if (!g_inited) {
        hl_gc_init();
        g_inited = 1;
    }
    if (size > 65536) {
        return 0;
    }
    (void)hlc_fuzz_run(data, size);
    g_iters += 1;
    if ((g_iters & 255ULL) == 0ULL) {
        hl_gc_collect();
    }
    return 0;
}
