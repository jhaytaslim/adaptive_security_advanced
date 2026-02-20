import { DeviceProfile } from "@adaptive/crypto-core/server";
import { ml_kem768 } from "@noble/post-quantum/ml-kem.js";
import { x25519 } from "@noble/curves/ed25519.js";
import { symmetricDecrypt } from "@adaptive/crypto-core/lib";
import * as crypto from "crypto";
import { hybridKDF } from "@adaptive/crypto-core/client";

// Server keys
// const serverPriv = x25519.utils.randomSecretKey();
// export const serverPub = x25519.getPublicKey(serverPriv);
// const { publicKey: serverPqcPk, secretKey: serverPqcSk } = ml_kem768.keygen();
// export { serverPqcPk };

export function getServerKeys() {
  const serverPriv = x25519.utils.randomSecretKey();
  const serverPub = x25519.getPublicKey(serverPriv);
  const { publicKey: serverPqcPk, secretKey: serverPqcSk } = ml_kem768.keygen();

  return {
    serverPub,
    serverPriv,

    // For decryption
    serverPqcPk,
    serverPqcSk,
  };
}

// Process incoming with retry logic stub
export async function processIncoming(
  data: {
    iv: Buffer | null;
    encrypted: Buffer;
    tag?: Buffer;
    clientPub: Buffer;
    serverPriv: Buffer;
    pqcCt?: Buffer;
    serverPqcSk?: Buffer;
  },
  profile: DeviceProfile,
  timestamp: number,
) {
  const { iv, encrypted, tag, clientPub, serverPriv, pqcCt, serverPqcSk } =
    data;

  // Check timestamp for expiry (e.g., < 5min)
  if (Date.now() - timestamp > 300000) throw new Error("Key expired");
  console.log({ data, serverPriv, clientPub: data?.clientPub });
  const ecdhShared = x25519.getSharedSecret(serverPriv, data.clientPub);
  let pqcShared = null;
  if (data?.pqcCt && data?.serverPqcSk) {
    pqcShared = ml_kem768.decapsulate(data.pqcCt, data.serverPqcSk);
  }

  const ecdhSharedBuf = Buffer.from(ecdhShared);
  let pqcSharedBuf: Buffer | null = pqcShared ? Buffer.from(pqcShared) : null;

  const sessionKey = hybridKDF(ecdhSharedBuf, pqcSharedBuf, "session");
  const symKey = sessionKey.slice(0, profile === "low_power" ? 16 : 32);
  return await symmetricDecrypt(symKey, data, profile);
}
