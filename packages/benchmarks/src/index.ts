import { performance } from "perf_hooks";
import { generateClientKeysWeb, encryptWeb } from "@adaptive/crypto-core/web"; // Your system
import { symmetricDecrypt } from "@adaptive/crypto-core/lib"; // Your system
import { DeviceProfile } from "@adaptive/crypto-core";

export interface BenchmarkResult {
  iteration: number;
  profile: DeviceProfile;
  handshakeTime: number;
  encryptionTime: number;
  decryptionTime: number;
  throughput: number; // bytes/ms
}

export async function runSystemBenchmark(
  profile: DeviceProfile,
  payloadSize: number = 1024,
  iterations: number = 50,
): Promise<BenchmarkResult[]> {
  const results: BenchmarkResult[] = [];
  const data = new Uint8Array(payloadSize).fill(1);

  for (let i = 0; i < iterations; i++) {
    // 1. Measure Handshake Efficiency (Prime-based vs Traditional sim)
    const t0 = performance.now();
    const clientKeys = await generateClientKeysWeb();
    const t1 = performance.now();

    // 2. Measure Encryption Throughput
    // This uses your specific implementation (AES-GCM or Ascon depending on profile)
    const t2 = performance.now();
    const encryptedData = await encryptWeb(
      clientKeys.publicKey.slice(0, 32),
      data,
    );
    const t3 = performance.now();

    // 3. Measure Decryption / Verification
    const t4 = performance.now();
    // Assuming tag/iv extraction logic from your crypto-core
    const tag = encryptedData?.encrypted?.slice(-16);
    const ciphertext = encryptedData?.encrypted?.slice(0, -16);
    await symmetricDecrypt(
      Buffer.from(clientKeys?.publicKey?.slice(0, 32)),
      {
        iv: encryptedData.iv,
        encrypted: ciphertext,
        tag: tag,
      },
      profile,
    );
    const t5 = performance.now();

    results.push({
      iteration: i,
      profile,
      handshakeTime: t1 - t0,
      encryptionTime: t3 - t2,
      decryptionTime: t5 - t4,
      throughput: payloadSize / (t3 - t2),
    });
  }

  return results;
}

// Add to packages/benchmarks/src/index.ts
export function benchmarkBehaviorAssessment(isSuspicious: boolean) {
  const start = performance.now();

  // Logic mimicking your "gradual whitelist/blacklist" system
  const score = isSuspicious ? 0.1 : 0.9;
  const decision = score < 0.5 ? "BLACKLIST" : "WHITELIST";

  const time = performance.now() - start;
  return { time, decision, score };
}
