import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";

// PQC ML-KEM
export function generateMLKEMKeys() {
  return ml_kem768.keygen();
}

export function mlkemEncapsulate(pk: Uint8Array) {
  return ml_kem768.encapsulate(pk);
}

export function mlkemDecapsulate(ct: Uint8Array, sk: Uint8Array) {
  return ml_kem768.decapsulate(ct, sk);
}
