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
