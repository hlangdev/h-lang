# Security

Only supported branch is `main`. There is no security bounty.

Report a vulnerability in the compiler, the runtime, or the standard library through [GitHub private vulnerability reporting](https://github.com/hlangdev/h-lang/security/advisories/new). Do not open a public issue for a vulnerability.

A crash or a wrong compile of a non-sensitive program is a normal bug. Use a public issue for that.

## Cryptography Notes

- Modules under `std/crypto/` and `std/hash/` are pure-H implementations of public standards (FIPS 180-4, FIPS 186-5, FIPS 197, FIPS 202, FIPS 203, FIPS 204, NIST SP 800-38D, and NIST SP 800-208 / RFC 8554). They are not FIPS 140-3 validated and have not undergone a third-party formal cryptographic audit.
- Constant-time textbook arithmetic, branchless conditional selects, an algebraic GF(2^8) AES S-box (no secret-indexed lookup tables), a P-384 Montgomery ladder, and volatile scratch zeroization are used in `std/crypto/`. Statistical timing and fault-injection resistance depend on the host CPU and compiler output, and software AES-256-GCM is slower than hardware AES-NI.
- Callers of `std/crypto/ml_dsa_87.sign_internal` should pass 32 bytes from an OS CSPRNG for hedged signing when fault resistance matters; callers of `std/crypto/lms.sign_m24_h5_w8` must persist leaf index `q` and never reuse it; callers of `std/crypto/p384.sign_digest_with_k` must supply a fresh unpredictable nonce per signature.
- `std/tls` dynamically loads the host OpenSSL runtime (`libssl.so.3` / `libssl.dylib`) on POSIX and uses Schannel on Windows. On Windows, the CNSA 2.0 TLS profile enforces TLS 1.3 only and relies on OS policy for ciphersuite, group, and signature restrictions.
- Commercial deployments should conduct their own security and legal/patent review (including for post-quantum standards such as FIPS 204 ML-DSA) before relying on these modules in regulated environments.
