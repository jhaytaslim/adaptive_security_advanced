import { toArrayBuffer } from "../lib";

export async function deriveSharedSecretWeb(
  clientPriv: CryptoKey,
  serverPub: Uint8Array,
) {
  const serverKey = await crypto.subtle.importKey(
    "raw",
    toArrayBuffer(serverPub),
    { name: "X25519" },
    false,
    [],
  );

  const bits = await crypto.subtle.deriveBits(
    { name: "X25519", public: serverKey },
    clientPriv,
    256,
  );

  return new Uint8Array(bits);
}

export async function encryptWeb(keyBytes: Uint8Array, data: Uint8Array) {
  try {
    const key = await crypto.subtle.importKey(
      "raw",
      toArrayBuffer(keyBytes),
      { name: "AES-GCM" },
      false,
      ["encrypt"],
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      toArrayBuffer(data),
    );

    return {
      iv,
      encrypted: new Uint8Array(encrypted),
    };
  } catch (err) {
    console.log({ err });
    return {
      iv: null,
      encrypted: null,
      err,
    };
  }
}
