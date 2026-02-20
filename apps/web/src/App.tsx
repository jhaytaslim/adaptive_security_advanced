import React, { useState, useEffect } from "react";
import type { DeviceProfile } from "@adaptive/crypto-core/web";
import {
  deriveSharedSecretWeb,
  encryptWeb,
  generateClientKeysWeb,
  hkdfWeb,
} from "@adaptive/crypto-core/web";
// import { benchmarkKeyGen } from "@adaptive/benchmarks";

const App: React.FC = () => {
  const BASE_URL = "http://localhost:3000";
  // const id = crypto.randomUUID();

  const [profile, setProfile] = useState<DeviceProfile>("standard");
  const [serverPub, setServerPub] = useState<Uint8Array | null>(null);
  const [serverPqcPk, setServerPqcPk] = useState<Uint8Array | null>(null);
  const [bench, setBench] = useState<any>(null);
  const [id] = useState(crypto.randomUUID());

  useEffect(() => {
    if ("getBattery" in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        if (battery.level < 0.2) setProfile("low_power");
      });
    }
  }, []);

  const connect = async () => {
    const res = await fetch(`${BASE_URL}/connect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deviceId: "web",
        profile,
        id,
      }),
    });
    const data = await res.json();

    if (data.serverPub) {
      const pubBytes = new Uint8Array(Object.values(data.serverPub));
      setServerPub(pubBytes);
    }

    if (data.serverPqcPk) {
      setServerPqcPk(new Uint8Array(Object.values(data.serverPqcPk)));
    }
    console.log("Connected to server, received public keys.", {
      serverPqcPk,
      serverPub,
      data,
      udata: new Uint8Array(data.serverPub),
    });
  };

  const sendDataOld = async (retries = 3) => {
    try {
      const data = new TextEncoder().encode("test"); // Uint8Array
      console.log({ serverPub, data });
      const enc: Record<string, any> = await encryptWeb(serverPub!, data); // use web-safe encryption
      console.log({ enc, profile, timestamp: Date.now() });
      const toBase64 = (buf: Uint8Array) => btoa(String.fromCharCode(...buf));

      // Web Crypto GCM tags are 16 bytes by default and appended to the ciphertext
      const tag = enc.encrypted.slice(-16);
      const ciphertext = enc.encrypted.slice(0, -16);

      // In sendData:
      const body = JSON.stringify({
        iv: toBase64(enc.iv),
        encrypted: toBase64(ciphertext),
        tag: toBase64(tag),
        profile,
        timestamp: Date.now(),
        id,
      });
      await fetch(`${BASE_URL}/data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
    } catch (e) {
      console.log({ e });
      if (retries > 0) {
        await new Promise((res) => setTimeout(res, 1000 * (4 - retries)));
        sendData(retries - 1);
      }
    }
  };

  const sendData = async (retries = 3) => {
    try {
      // 1. Generate a temporary X25519 key pair for the client
      const clientKeyPair = await generateClientKeysWeb();

      // // 2. ECDH: Combine Client Private + Server Public = Shared Secret
      // const rawSharedSecret = await deriveSharedSecretWeb(
      //   clientKeyPair.privateKey,
      //   serverPub!,
      // );

      // // 3. KDF: Derive the actual AES key from the Shared Secret
      // // Use the same context/label ("session") that the server uses
      // const sessionKey = await hkdfWeb(rawSharedSecret, "session");

      // // 3. Encrypt using the SHARED SECRET, not the server's public key
      // const data = new TextEncoder().encode("test");
      // const enc = await encryptWeb(sessionKey, data);
      // const enc = await hkdfWeb(new Uint8Array(sharedSecret), data);

      // Inside sendData in App.tsx
      const rawSharedSecret = await deriveSharedSecretWeb(
        clientKeyPair.privateKey,
        serverPub!,
      );

      // Pass 'null' for the pqc parameter in standard profile
      const sessionKey = await hkdfWeb(rawSharedSecret, null, "session");

      const data = new TextEncoder().encode("test");
      const enc = await encryptWeb(sessionKey, data);

      if (enc.err) {
        console.error("Encryption error:", enc.err);
        throw new Error("Encryption failed");
      }
      const toBase64 = (buf: Uint8Array) => btoa(String.fromCharCode(...buf));
      const tag = enc?.encrypted?.slice(-16);
      const ciphertext = enc?.encrypted?.slice(0, -16);

      // 4. Export client public key to send to the server
      // const clientPubRaw = await window.crypto.subtle.exportKey("raw", clientKeyPair.publicKey);

      if (!enc.iv || !ciphertext || !tag) {
        console.error("Encryption error:", enc.err);
        throw new Error("Encryption failed");
      }
      const body = JSON.stringify({
        iv: toBase64(enc.iv),
        encrypted: toBase64(ciphertext),
        tag: toBase64(tag),
        clientPub: toBase64(clientKeyPair.publicKey), // Server NEEDS this
        profile,
        timestamp: Date.now(),
        id,
      });

      await fetch(`${BASE_URL}/data`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
    } catch (e) {
      // ... retry logic
    }
  };

  const runBench = async () => {
    // const clientBench = await benchmarkKeyGen(profile);
    const serverBench = await fetch(`${BASE_URL}/benchmark`).then((res) =>
      res.json(),
    );
    setBench({
      // client: clientBench,
      server: serverBench,
    });
  };

  const runTests = async () => {
    await fetch("/test/lighthouse");
    await fetch("/test/load");
  };

  return (
    <div>
      <select
        value={profile}
        onChange={(e) => setProfile(e.target.value as DeviceProfile)}
      >
        <option value="low_power">Low Power</option>
        <option value="standard">Standard</option>
        <option value="high_security">High Security</option>
      </select>
      <button onClick={connect}>Connect</button>
      <button onClick={() => sendData()}>Send Data</button>
      <button onClick={runBench}>Benchmark</button>
      <button onClick={runTests}>Run Tests</button>
      {bench && <pre>{JSON.stringify(bench, null, 2)}</pre>}
    </div>
  );
};

export default App;
