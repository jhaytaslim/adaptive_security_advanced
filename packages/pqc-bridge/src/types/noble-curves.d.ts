declare module "@noble/curves/ed25519" {
  export const x25519: {
    utils: {
      randomPrivateKey: () => Uint8Array;
      randomSecretKey: () => Uint8Array;
    };
    getPublicKey(privateKey: Uint8Array): Uint8Array;
    getSharedSecret(privateKey: Uint8Array, publicKey: Uint8Array): Uint8Array;
  };
}

declare module "@noble/curves/secp256k1" {
  export const secp256k1: {
    utils: {
      randomPrivateKey: () => Uint8Array;
      randomBytes: (length: number) => Uint8Array;
    };
    getPublicKey(privateKey: Uint8Array, isCompressed?: boolean): Uint8Array;
    getSharedSecret(privateKey: Uint8Array, publicKey: Uint8Array, isCompressed?: boolean): Uint8Array;
    sign(
      messageHash: Uint8Array,
      privateKey: Uint8Array,
      options?: { der?: boolean; recovered?: boolean }
    ): Uint8Array | { signature: Uint8Array; recid: number };
    verify(signature: Uint8Array, messageHash: Uint8Array, publicKey: Uint8Array): boolean;
    recoverPublicKey(messageHash: Uint8Array, signature: Uint8Array, recovery: number, isCompressed?: boolean): Uint8Array;
  };

  export default secp256k1;
}