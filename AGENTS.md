# H (`hlangdev/H`) — Agent & Contributor Guide

Short guide for contributors and coding agents working in **H** (`hlangdev/H`). Always refer to the language as **H** (never `"H-lang"`).

Full reference: [SPEC.md](SPEC.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [agent-quickstart.md](https://h-lang.dev/agent-quickstart.md)

## Core Rules
- **Frozen syntax:** Do not edit `SPEC.md` or change H's grammar/syntax unless explicitly agreed. When the compiler disagrees with `SPEC.md`, fix the compiler and add a regression test.
- **Static `README.md`:** Leave `README.md` evergreen; record version changes in `CHANGELOG.md`.
- **Licensing:** Strictly OSI-permissive and corporate-friendly (Apache-2.0, MIT, BSD-2/3-Clause, ISC, Zlib, Unlicense). Contributions are under Apache-2.0 (Section 5).
- **Hygiene:** Keep changes scoped to the task. Never add personal names, local home paths, hostnames, secrets, or AI meta-commentary to files or commit messages. Email addresses are okay if you are comfortable with having them in the repo forever (otherwise use a noreply address).

## Build & Verify
```sh
make bootstrap   # builds hlc from bootstrap/hlc_seed.c.gz and checks self-hosting
make self        # run twice after codegen changes (Stage 2 == Stage 3)
make test        # H tests, examples, and interop checks
```
Pass `NO_LLVM=1 ./scripts/bootstrap.sh` for a zero-LLVM C11 build. Update bootstrap seeds (`make snapshot && make bootstrap`) when compiler codegen changes.

## Installing H
- Linux / macOS / FreeBSD: `curl -fsSL https://h-lang.dev/install.sh | sh`
- Windows (PowerShell): `irm https://h-lang.dev/install.ps1 | iex`
- Homebrew: `brew tap hlangdev/hlang && brew install h-lang`
- Ubuntu PPA (`x86_64`): `sudo add-apt-repository ppa:hlanguage/ppa && sudo apt update && sudo apt install h-lang`

## Writing H (`.hln`)
- **Casing:** Types start with `[A-Z]`; functions, methods, variables, `const` bindings, parameters, and fields start with `[a-z_]`.
- **Nil safety:** Non-nullable by default (`T?` for nullable). Narrow with `if x != nil` or `??`; `Bool?` conditions require `== true` or `?? false`.
- **Memory tiers:** Default stop-the-world GC (`runtime/hl_gc.hln`), opt-in `@[nogc]` functions with `with_arena`, whole-target `--no-gc`, and zero-libc `--freestanding`.
- **Useful commands:** `hlc run file.hln`, `hlc check file.hln`, `hlc test [path]`, `hlfmt file.hln`, `hlc --backend c file.hln -o out`, `hlc --no-gc -O3 file.hln -o out`, `hlc --mcp --mcp-root .`.
