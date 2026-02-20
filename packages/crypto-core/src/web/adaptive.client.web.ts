import { toArrayBuffer } from "../lib";

export async function generateClientKeysWeb() {
  const keyPair = (await crypto.subtle.generateKey({ name: "X25519" }, true, [
    "deriveBits",
  ])) as CryptoKeyPair;

  const pub = await crypto.subtle.exportKey("raw", keyPair.publicKey);

  return {
    privateKey: keyPair.privateKey,
    publicKey: new Uint8Array(pub),
  };
}

export async function hkdfWebOld(secret: Uint8Array, ctx: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(secret),
    "HKDF",
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new TextEncoder().encode(ctx),
      info: new Uint8Array(),
    },
    key,
    256,
  );

  return new Uint8Array(bits);
}

export async function hkdfWebOld1(secret: Uint8Array, ctx: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(secret),
    "HKDF",
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      // CHANGE: Salt should typically be empty
      salt: new Uint8Array(),
      // CHANGE: Use the context string as 'info'
      info: new TextEncoder().encode(ctx),
    },
    key,
    256,
  );

  return new Uint8Array(bits);
}

export async function hkdfWeb(
  ecdh: Uint8Array,
  pqc: Uint8Array | null,
  ctx: string,
) {
  // 1. Combine entropy sources exactly like the server
  let ikm: Uint8Array;
  if (pqc) {
    ikm = new Uint8Array(ecdh.length + pqc.length);
    ikm.set(ecdh);
    ikm.set(pqc, ecdh.length);
  } else {
    ikm = ecdh;
  }

  // 2. Import the IKM
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(ikm),
    "HKDF",
    false,
    ["deriveBits"],
  );

  // 3. Derive bits using HKDF (Extract and Expand)
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(0), // Must match server (empty)
      info: new TextEncoder().encode(ctx), // Must match server ("session")
    },
    keyMaterial,
    256, // 32 bytes
  );

  return new Uint8Array(derivedBits);
}
