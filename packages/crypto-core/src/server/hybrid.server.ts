import { x25519 } from "@noble/curves/ed25519.js";
import { mlkemEncapsulate } from "./adaptive.server";
import { DeviceProfile } from "../types";
import { generateClientKeys, hybridKDF } from "../client";
import { selectCrypto, symmetricEncrypt } from "../lib";

export async function hybridEncryptData(
  data: Buffer,
  serverPub: Buffer,
  profile: DeviceProfile,
  serverPqcPk?: Uint8Array,
) {
  const client = generateClientKeys();
  const config = selectCrypto(profile);
  // const ecdh = x25519.getSharedSecret(client.priv, serverPub);
  const ecdh = Buffer.from(x25519.getSharedSecret(client.priv, serverPub));

  let pqcShared: Buffer | null = null;
  let pqcCt: Buffer | null = null;

  if (config.pqc && serverPqcPk) {
    const { cipherText, sharedSecret } = mlkemEncapsulate(serverPqcPk);
    pqcShared = Buffer.from(sharedSecret);
    pqcCt = Buffer.from(cipherText);
  }

  const session = hybridKDF(ecdh, pqcShared, "session");
  const key = session.slice(0, config.sym === "Ascon-128" ? 16 : 32);
  const enc = await symmetricEncrypt(key, data, profile);

  return { ...enc, clientPub: client.pub, pqcCt };
}
