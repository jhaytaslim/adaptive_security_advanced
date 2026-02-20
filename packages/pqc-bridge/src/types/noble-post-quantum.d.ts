declare module "@noble/post-quantum/ml-kem" {
  export interface MLKEMKeys {
    publicKey: Uint8Array;
    secretKey: Uint8Array;
  }

  export interface MLKEMEncaps {
    cipherText: Uint8Array;
    sharedSecret: Uint8Array;
  }

  export const ml_kem768: {
    keygen(): MLKEMKeys;
    encapsulate(pk: Uint8Array): MLKEMEncaps;
    decapsulate(ct: Uint8Array, sk: Uint8Array): Uint8Array;
  };
}
