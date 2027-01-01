# Contributing to H

The language is **H**. This repository is `h-lang`.

[SPEC.md](SPEC.md) is the blueprint. Do not edit it unless the task is a spec change that has already been agreed. When the compiler and the spec disagree, fix the compiler and add a test.

## Build

H is developed on Linux x86_64. You need GCC or Clang, and optionally LLVM 15 or newer. Boehm GC is not required.

```bash
make bootstrap
make test
```

`make bootstrap` builds `hlc` from `bootstrap/hlc_seed.c.gz` and checks that the compiler reproduces itself. `make test` runs the H tests, the examples, and the interop programs that this machine can build.

## License

All contributions to **H** (`hlangdev/h-lang`) are submitted under the [Apache License 2.0](LICENSE) (Section 5, Submission of Contributions). By opening a pull request, you confirm your changes are original work (or properly attributed permissive-licensed code) that you have the right to submit under the Apache License 2.0.

## Pull requests

All pull request commits must carry a GitHub-verified commit signature (SSH or GPG).

Build and test your changes locally before opening a pull request; untested AI-generated diffs will be closed.

Say what changed and which of those commands you ran. Keep the change to the files that task needs. Do not add personal names, home paths, or machine names. Email addresses are okay if you are comfortable with having them in the repo forever (otherwise use a noreply address).

Commit messages should say why the change was made, in a sentence or two.

Be nice and respectful. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Development note

Coding assistants are used for parts of this project; changes are reviewed and tested by humans.
