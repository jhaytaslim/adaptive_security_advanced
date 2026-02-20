import { DeviceProfile } from "../types";
import JsAscon from "js-ascon";
import * as crypto from "crypto";

export function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
  return new Uint8Array(u8).buffer;
}

export function selectCrypto(profile: DeviceProfile) {
  switch (profile) {
    case "low_power":
      return { kex: "X25519", sym: "Ascon-128", pqc: false };
    case "standard":
      return { kex: "X25519", sym: "AES-256-GCM", pqc: false };
    case "high_security":
      return { kex: "X25519", sym: "AES-256-GCM", pqc: "ML-KEM-768" };
  }
}

export async function symmetricEncrypt(
  key: Buffer,
  data: Uint8Array,
  profile: DeviceProfile,
) {
  if (profile === "low_power") {
    const nonce = crypto.randomBytes(16);
    const { ciphertext, tag } = JsAscon.encrypt(
      key,
      nonce,
      data,
      new Uint8Array(0),
    );
    return {
      iv: nonce,
      encrypted: Buffer.from(ciphertext),
      tag: Buffer.from(tag),
    };
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
  return { iv, encrypted, tag: cipher.getAuthTag() };
}

export async function symmetricDecryptOld(
  key: Buffer,
  encrypted: any,
  profile: DeviceProfile,
) {
  console.log("Crypto-core symmetricDecrypt:", { key, encrypted, profile });
  if (profile === "low_power") {
    return Buffer.from(
      JsAscon.decrypt(
        key,
        encrypted.iv,
        encrypted.encrypted,
        new Uint8Array(0),
        encrypted.tag,
      ),
    );
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, encrypted.iv);
  decipher.setAuthTag(encrypted.tag);
  return Buffer.concat([
    decipher.update(encrypted.encrypted),
    decipher.final(),
  ]);
}

export async function symmetricDecrypt(
  key: Buffer,
  encrypted: any,
  profile: DeviceProfile,
) {
  if (profile === "low_power") {
    // 1. Force Key to exactly 16 bytes Uint8Array
    const asconKey = new Uint8Array(key.subarray(0, 16));

    // 2. Force Nonce to exactly 16 bytes Uint8Array
    // Note: Use a standard approach to pad a 12-byte IV to 16-bytes
    const asconNonce = new Uint8Array(16);
    asconNonce.set(encrypted.iv.subarray(0, Math.min(encrypted.iv.length, 16)));

    // 3. Ensure other inputs are Uint8Arrays
    const ciphertext = new Uint8Array(encrypted.encrypted);
    const tag = new Uint8Array(encrypted.tag);
    const associatedData = new Uint8Array(0);

    return Buffer.from(
      JsAscon.decrypt(asconKey, asconNonce, ciphertext, associatedData, tag),
    );
  }

  // Standard AES-256-GCM path
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, encrypted.iv);
  decipher.setAuthTag(encrypted.tag);
  return Buffer.concat([
    decipher.update(encrypted.encrypted),
    decipher.final(),
  ]);
}
