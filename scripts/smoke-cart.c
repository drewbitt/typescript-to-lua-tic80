#include "tic80.h"

#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

static u64 frame;
static int failed;

static void report_error(const char* message) {
    fprintf(stderr, "TIC-80 Lua error on frame %llu: %s\n", (unsigned long long)frame, message);
    failed = 1;
}

static u64 ticks(void* unused) {
    (void)unused;
    return frame;
}

static u64 frequency(void* unused) {
    (void)unused;
    return TIC80_FRAMERATE;
}

int main(int argc, char** argv) {
    if (argc != 2) {
        fprintf(stderr, "Usage: smoke-cart PATH_TO_CART\n");
        return 2;
    }

    FILE* file = fopen(argv[1], "rb");
    if (!file) {
        perror(argv[1]);
        return 1;
    }
    int seek_failed = fseek(file, 0, SEEK_END);
    long size = seek_failed ? -1 : ftell(file);
    if (size <= 0 || size > INT_MAX || fseek(file, 0, SEEK_SET)) {
        fprintf(stderr, "Unable to read cartridge size for %s\n", argv[1]);
        fclose(file);
        return 1;
    }

    void* cart = malloc((size_t)size);
    int read_failed = !cart || fread(cart, 1, (size_t)size, file) != (size_t)size;
    fclose(file);
    if (read_failed) {
        fprintf(stderr, "Unable to read cartridge %s\n", argv[1]);
        free(cart);
        return 1;
    }

    tic80* tic = tic80_create(44100, TIC80_PIXEL_COLOR_RGBA8888);
    tic->callback.error = report_error;
    tic80_load(tic, cart, (int)size);
    free(cart);

    for (frame = 0; frame < 12 && !failed; ++frame) {
        tic80_input input = {0};
        input.gamepads.first.a = frame == 3;
        tic80_tick(tic, input, ticks, frequency);
    }
    tic80_delete(tic);
    if (!failed) puts("TIC-80 ran 12 frames of the exported cartridge.");
    return failed;
}
