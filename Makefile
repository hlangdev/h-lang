.PHONY: all bootstrap self test snapshot windows sbom install clean

BUILD_DIR ?= build

all: bootstrap

bootstrap:
	OUT_DIR="$(BUILD_DIR)" ./scripts/bootstrap.sh

self:
	HLC="$(BUILD_DIR)/bin/hlc" OUT_DIR="$(BUILD_DIR)" ./scripts/build-self.sh

test:
	BUILD_DIR="$(BUILD_DIR)" ./scripts/test-all.sh

snapshot:
	"$(BUILD_DIR)/bin/hlc" --emit-c compiler/ -o "$(BUILD_DIR)/hlc_seed.c"
	gzip -n -9 -c "$(BUILD_DIR)/hlc_seed.c" > bootstrap/hlc_seed.c.gz
	rm -f "$(BUILD_DIR)/hlc_seed.c"
	"$(BUILD_DIR)/bin/hlc" --cfg no_llvm --emit-c compiler/ -o "$(BUILD_DIR)/hlc_seed_nollvm.c"
	gzip -n -9 -c "$(BUILD_DIR)/hlc_seed_nollvm.c" > bootstrap/hlc_seed_nollvm.c.gz
	rm -f "$(BUILD_DIR)/hlc_seed_nollvm.c"

windows:
	HLC="$(BUILD_DIR)/bin/hlc" ./scripts/build-win.sh

sbom:
	BUILD_DIR="$(BUILD_DIR)" ./scripts/generate-sbom.sh --out-dir "$(BUILD_DIR)/sbom"

install:
	./scripts/install.sh

clean:
	rm -rf "$(BUILD_DIR)" build-self build-win
