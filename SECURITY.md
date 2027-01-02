# Security

Only supported branch is `main`. There is no security bounty.

Report a vulnerability in the compiler, the runtime, or the standard library through [GitHub private vulnerability reporting](https://github.com/hlangdev/H/security/advisories/new). Do not open a public issue for a vulnerability.

A crash or a wrong compile of a non-sensitive program is a normal bug. Use a public issue for that.

## Cryptography Notes

- Modules under `std/hash/` (`crc32`, `adler32`, `sha1`, `sha256`, `sha384`, `sha512`, `sha3`) are pure-H integrity and checksum implementations written from public specifications (FIPS 180-4, FIPS 202, IEEE 802.3, RFC 1950). `std/hash/sha1` is legacy and non-cryptographic only.
- H does not ship custom asymmetric, AEAD, ECC, or post-quantum cryptographic implementations in `std/` or `hlc`. Proof certificate signing and verification (`compiler/cert_crypto.hln`, `scripts/release_sign.hln`) and `std/tls` dynamically load the host system OpenSSL 3+ runtime (`libcrypto` / `libssl` on POSIX; `libcrypto-3-x64.dll` for certificates and Schannel for TLS on Windows). ML-DSA-87 requires OpenSSL 3.5+.
- For application cryptography (AEAD, HMAC, HKDF, PBKDF2, Ed25519, P-384, ML-KEM-1024, ML-DSA-87), use the dynamic OpenSSL 3+ binding `hllibs/hl_openssl` rather than hand-rolled primitives.
- On Windows, the CNSA 2.0 TLS profile enforces TLS 1.3 only and relies on OS policy for ciphersuite, group, and signature restrictions.
- FIPS 140-3 compliance depends strictly on the host OpenSSL / OS cryptographic module build and configuration; H itself is not FIPS validated.
