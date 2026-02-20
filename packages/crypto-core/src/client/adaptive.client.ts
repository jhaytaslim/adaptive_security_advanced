import { x25519 } from "@noble/curves/ed25519.js";
import * as crypto from "crypto";

export function generateClientKeys() {
  const priv = x25519.utils.randomSecretKey();
  const pub = x25519.getPublicKey(priv);
  return {
    priv: Buffer.from(priv),
    pub: Buffer.from(pub),
  };
}

// Hybrid KDF
export function hybridKDFOld(ecdh: Buffer, pqc: Buffer | null, ctx: string) {
  const h = crypto.createHmac("sha256", ctx);
  h.update(ecdh);
  if (pqc) h.update(pqc);
  return h.digest();
}

export function hybridKDF(ecdh: Buffer, pqc: Buffer | null, ctx: string): Buffer {
  // Combine entropy sources
  const ikm = pqc ? Buffer.concat([ecdh, pqc]) : ecdh;
  
  // HKDF parameters
  const salt = Buffer.alloc(0); // Standard empty salt
  const info = Buffer.from(ctx); // Context label (e.g., "session")
  const length = 32; // 256 bits for AES-256

  return Buffer.from(crypto.hkdfSync("sha256", ikm, salt, info, length));
}
