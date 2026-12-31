#!/usr/bin/env sh
# Bidirectional OpenSSL 3.5+ black-box interoperability tests for pure-H
# std/crypto/ml_dsa_87, std/crypto/ml_kem_1024, and std/crypto/p384.
# Gracefully skips algorithms unavailable in the host OpenSSL installation.
set -eu

HLC="${1:-hlc}"
REPO_ROOT="${2:-$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)}"

if ! command -v openssl >/dev/null 2>&1 || ! command -v python3 >/dev/null 2>&1; then
  echo "  pqc_openssl_interop: skipped (openssl or python3 not found)"
  exit 0
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

cat << 'EOF' > "$TMP_DIR/interop.hln"
import "std/crypto/ml_kem_1024" as mlkem
import "std/crypto/ml_dsa_87" as mldsa
import "std/crypto/p384" as p384
import "std/hash/sha384" as sha384
import "std/hex" as hex
import "std/fs" as fs
import "std/process" as proc

def must_read(path: String) -> Array[U8]
  match fs.read_bytes(path)
  when .ok(bs)
    bs
  when .err(e)
    proc.eputs("read error #{path}: #{e}")
    Array[U8].new()
  end
end

def main() -> I32
  args = proc.args()
  if args.len < 3
    return 2
  end
  mode = args[1]
  dir = args[2]

  if mode == "gen_mldsa"
    xi = StaticArray[U8, 32].zero()
    i: Usize = 0
    while i < 32
      xi[i] = (0x30 + i).to_u8
      i += 1
    end
    pk = StaticArray[U8, 2592].zero()
    sk = StaticArray[U8, 4896].zero()
    sig = StaticArray[U8, 4627].zero()
    msg = "H-OpenSSL-MLDSA87-interop"
    if !mldsa.keygen_internal(xi.as_slice, pk.as_slice, sk.as_slice)
      return 1
    end
    if !mldsa.sign_deterministic(sk.as_slice, msg.slice(0, msg.len), sig.as_slice)
      return 1
    end
    _ = fs.write_bytes("#{dir}/h_mldsa_pk.bin", pk.as_slice)
    _ = fs.write_bytes("#{dir}/h_mldsa_sig.bin", sig.as_slice)
    _ = fs.write_bytes("#{dir}/msg.bin", msg.slice(0, msg.len))
    return 0
  end

  if mode == "ver_mldsa"
    pk = must_read("#{dir}/ossl_mldsa_pk.bin")
    sig = must_read("#{dir}/ossl_mldsa_sig.bin")
    msg = must_read("#{dir}/msg.bin")
    if pk.len != 2592 or sig.len != 4627
      return 1
    end
    if !mldsa.verify(pk.as_slice, msg.as_slice, sig.as_slice)
      return 1
    end
    sig[100] = sig[100] ^ 0x01
    if mldsa.verify(pk.as_slice, msg.as_slice, sig.as_slice)
      return 1
    end
    return 0
  end

  if mode == "gen_mlkem"
    d = StaticArray[U8, 32].zero()
    z = StaticArray[U8, 32].zero()
    i: Usize = 0
    while i < 32
      d[i] = (0x01 + i).to_u8
      z[i] = (0x41 + i).to_u8
      i += 1
    end
    ek = StaticArray[U8, 1568].zero()
    dk = StaticArray[U8, 3168].zero()
    if !mlkem.keygen_internal(d.as_slice, z.as_slice, ek.as_slice, dk.as_slice)
      return 1
    end
    _ = fs.write_bytes("#{dir}/h_mlkem_ek.bin", ek.as_slice)
    _ = fs.write_bytes("#{dir}/h_mlkem_dk.bin", dk.as_slice)
    return 0
  end

  if mode == "dec_mlkem"
    dk = must_read("#{dir}/h_mlkem_dk.bin")
    ct = must_read("#{dir}/ossl_mlkem_ct.bin")
    ss = must_read("#{dir}/ossl_mlkem_ss.bin")
    if dk.len != 3168 or ct.len != 1568 or ss.len != 32
      return 1
    end
    ss_out = StaticArray[U8, 32].zero()
    if !mlkem.decaps(dk.as_slice, ct.as_slice, ss_out.as_slice)
      return 1
    end
    if hex.encode(ss_out.as_slice) != hex.encode(ss.as_slice)
      return 1
    end
    ct[0] = ct[0] ^ 0xFF
    ss_bad = StaticArray[U8, 32].zero()
    if !mlkem.decaps(dk.as_slice, ct.as_slice, ss_bad.as_slice)
      return 1
    end
    if hex.encode(ss_bad.as_slice) == hex.encode(ss.as_slice)
      return 1
    end
    return 0
  end

  if mode == "enc_mlkem"
    ek = must_read("#{dir}/ossl_mlkem_ek.bin")
    if ek.len != 1568
      return 1
    end
    m = StaticArray[U8, 32].zero()
    i: Usize = 0
    while i < 32
      m[i] = (0x81 + i).to_u8
      i += 1
    end
    ct = StaticArray[U8, 1568].zero()
    ss = StaticArray[U8, 32].zero()
    if !mlkem.encaps_internal(ek.as_slice, m.as_slice, ct.as_slice, ss.as_slice)
      return 1
    end
    _ = fs.write_bytes("#{dir}/h_mlkem_ct.bin", ct.as_slice)
    _ = fs.write_bytes("#{dir}/h_mlkem_ss.bin", ss.as_slice)
    return 0
  end

  if mode == "gen_p384"
    priv = StaticArray[U8, 48].zero()
    k = StaticArray[U8, 48].zero()
    i: Usize = 0
    while i < 48
      priv[i] = (0x11 + i).to_u8
      k[i] = (0x55 + i).to_u8
      i += 1
    end
    pk = StaticArray[U8, 96].zero()
    sig = StaticArray[U8, 96].zero()
    msg = "H-OpenSSL-P384-interop"
    dig = sha384.digest(msg.slice(0, msg.len))
    if !p384.public_key(priv.as_slice, pk.as_slice)
      return 1
    end
    if !p384.sign_digest_with_k(priv.as_slice, dig.as_slice, k.as_slice, sig.as_slice)
      return 1
    end
    _ = fs.write_bytes("#{dir}/h_p384_pk.bin", pk.as_slice)
    _ = fs.write_bytes("#{dir}/h_p384_sig.bin", sig.as_slice)
    _ = fs.write_bytes("#{dir}/p384_msg.bin", msg.slice(0, msg.len))
    return 0
  end

  if mode == "ver_p384"
    pk = must_read("#{dir}/ossl_p384_pk.bin")
    sig = must_read("#{dir}/ossl_p384_sig.der")
    msg = must_read("#{dir}/p384_msg.bin")
    if !p384.verify_der_sha384(pk.as_slice, msg.as_slice, sig.as_slice)
      return 1
    end
    sig[sig.len - 1] = sig[sig.len - 1] ^ 0xFF
    if p384.verify_der_sha384(pk.as_slice, msg.as_slice, sig.as_slice)
      return 1
    end
    return 0
  end

  2
end
EOF

"$HLC" -O2 -I "$REPO_ROOT" "$TMP_DIR/interop.hln" -o "$TMP_DIR/interop"

python3 - "$TMP_DIR" << 'PY'
import subprocess, sys

td = sys.argv[1]

def der_len(n):
    if n < 0x80:
        return bytes([n])
    if n < 0x100:
        return bytes([0x81, n])
    return bytes([0x82, (n >> 8) & 0xFF, n & 0xFF])

def der_int(raw):
    raw = raw.lstrip(b"\x00") or b"\x00"
    if raw[0] & 0x80:
        raw = b"\x00" + raw
    return b"\x02" + der_len(len(raw)) + raw

def wrap_spki(oid_bytes, raw_pk):
    alg = b"\x30" + der_len(len(oid_bytes)) + oid_bytes
    bs_payload = b"\x00" + raw_pk
    bs = b"\x03" + der_len(len(bs_payload)) + bs_payload
    body = alg + bs
    return b"\x30" + der_len(len(body)) + body

def run_ok(cmd):
    subprocess.run(cmd, check=True, capture_output=True)

sig_list = subprocess.run(["openssl", "list", "-signature-algorithms"], capture_output=True, text=True).stdout
kem_list = subprocess.run(["openssl", "list", "-kem-algorithms"], capture_output=True, text=True).stdout

# 1. ML-DSA-87 bidirectional
if "ML-DSA-87" in sig_list:
    run_ok([f"{td}/interop", "gen_mldsa", td])
    oid = bytes.fromhex("0609608648016503040313")
    pk = open(f"{td}/h_mldsa_pk.bin", "rb").read()
    open(f"{td}/h_mldsa_pk.der", "wb").write(wrap_spki(oid, pk))
    run_ok([
        "openssl", "pkeyutl", "-verify", "-pubin", "-keyform", "DER",
        "-inkey", f"{td}/h_mldsa_pk.der", "-rawin",
        "-in", f"{td}/msg.bin", "-sigfile", f"{td}/h_mldsa_sig.bin",
    ])
    bad_sig = bytearray(open(f"{td}/h_mldsa_sig.bin", "rb").read())
    bad_sig[100] ^= 0x01
    open(f"{td}/h_mldsa_sig_bad.bin", "wb").write(bad_sig)
    r_bad = subprocess.run([
        "openssl", "pkeyutl", "-verify", "-pubin", "-keyform", "DER",
        "-inkey", f"{td}/h_mldsa_pk.der", "-rawin",
        "-in", f"{td}/msg.bin", "-sigfile", f"{td}/h_mldsa_sig_bad.bin",
    ], capture_output=True)
    assert r_bad.returncode != 0, "OpenSSL accepted tampered ML-DSA-87 sig"

    run_ok(["openssl", "genpkey", "-algorithm", "ML-DSA-87", "-out", f"{td}/ossl_mldsa_sk.pem"])
    run_ok(["openssl", "pkey", "-in", f"{td}/ossl_mldsa_sk.pem", "-pubout", "-outform", "DER", "-out", f"{td}/ossl_mldsa_pk.der"])
    open(f"{td}/ossl_mldsa_pk.bin", "wb").write(open(f"{td}/ossl_mldsa_pk.der", "rb").read()[-2592:])
    run_ok([
        "openssl", "pkeyutl", "-sign", "-inkey", f"{td}/ossl_mldsa_sk.pem", "-rawin",
        "-in", f"{td}/msg.bin", "-out", f"{td}/ossl_mldsa_sig.bin",
    ])
    run_ok([f"{td}/interop", "ver_mldsa", td])
    print("  ML-DSA-87 OpenSSL interop passed")
else:
    print("  ML-DSA-87 OpenSSL interop skipped (not supported by host OpenSSL)")

# 2. ML-KEM-1024 bidirectional
if "ML-KEM-1024" in kem_list:
    run_ok([f"{td}/interop", "gen_mlkem", td])
    oid = bytes.fromhex("0609608648016503040403")
    ek = open(f"{td}/h_mlkem_ek.bin", "rb").read()
    open(f"{td}/h_mlkem_ek.der", "wb").write(wrap_spki(oid, ek))
    run_ok([
        "openssl", "pkeyutl", "-encap", "-pubin", "-keyform", "DER",
        "-inkey", f"{td}/h_mlkem_ek.der",
        "-secret", f"{td}/ossl_mlkem_ss.bin", "-out", f"{td}/ossl_mlkem_ct.bin",
    ])
    run_ok([f"{td}/interop", "dec_mlkem", td])

    run_ok(["openssl", "genpkey", "-algorithm", "ML-KEM-1024", "-out", f"{td}/ossl_mlkem_dk.pem"])
    run_ok(["openssl", "pkey", "-in", f"{td}/ossl_mlkem_dk.pem", "-pubout", "-outform", "DER", "-out", f"{td}/ossl_mlkem_ek.der"])
    open(f"{td}/ossl_mlkem_ek.bin", "wb").write(open(f"{td}/ossl_mlkem_ek.der", "rb").read()[-1568:])
    run_ok([f"{td}/interop", "enc_mlkem", td])
    run_ok([
        "openssl", "pkeyutl", "-decap", "-inkey", f"{td}/ossl_mlkem_dk.pem",
        "-in", f"{td}/h_mlkem_ct.bin", "-secret", f"{td}/ossl_mlkem_ss2.bin",
    ])
    assert open(f"{td}/h_mlkem_ss.bin", "rb").read() == open(f"{td}/ossl_mlkem_ss2.bin", "rb").read(), "ML-KEM-1024 shared secret mismatch"
    print("  ML-KEM-1024 OpenSSL interop passed")
else:
    print("  ML-KEM-1024 OpenSSL interop skipped (not supported by host OpenSSL)")

# 3. P-384 ES384 bidirectional
run_ok([f"{td}/interop", "gen_p384", td])
p384_alg = bytes.fromhex("301006072a8648ce3d020106052b81040022")
h_pk = b"\x00\x04" + open(f"{td}/h_p384_pk.bin", "rb").read()
spki = b"\x30" + der_len(len(p384_alg) + len(b"\x03" + der_len(len(h_pk)) + h_pk)) + p384_alg + b"\x03" + der_len(len(h_pk)) + h_pk
open(f"{td}/h_p384_pk.der", "wb").write(spki)
h_sig = open(f"{td}/h_p384_sig.bin", "rb").read()
der_body = der_int(h_sig[:48]) + der_int(h_sig[48:])
open(f"{td}/h_p384_sig.der", "wb").write(b"\x30" + der_len(len(der_body)) + der_body)
run_ok([
    "openssl", "dgst", "-sha384", "-verify", f"{td}/h_p384_pk.der",
    "-keyform", "DER", "-signature", f"{td}/h_p384_sig.der", f"{td}/p384_msg.bin",
])
run_ok(["openssl", "ecparam", "-name", "secp384r1", "-genkey", "-noout", "-out", f"{td}/ossl_p384.pem"])
run_ok(["openssl", "ec", "-in", f"{td}/ossl_p384.pem", "-pubout", "-outform", "DER", "-out", f"{td}/ossl_p384_pk.der"])
open(f"{td}/ossl_p384_pk.bin", "wb").write(open(f"{td}/ossl_p384_pk.der", "rb").read()[-97:])
run_ok(["openssl", "dgst", "-sha384", "-sign", f"{td}/ossl_p384.pem", "-out", f"{td}/ossl_p384_sig.der", f"{td}/p384_msg.bin"])
run_ok([f"{td}/interop", "ver_p384", td])
print("  P-384 ES384 OpenSSL interop passed")
PY
