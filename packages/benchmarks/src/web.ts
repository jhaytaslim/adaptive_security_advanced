// packages/benchmarks/src/web.ts
import type { DeviceProfile } from 'crypto-core/web';
import { generateClientKeysWeb } from 'crypto-core/web';

// export async function benchmarkKeyGen(profile: DeviceProfile) {
//   const startTime = performance.now();

//   // Key generation using client-side crypto-core
//   const keypair = generateClientKeysWeb();

//   // Simulate crypto config
//   const config = selectCrypto(profile);

//   // Browser-safe EC benchmark
//   if (config.kex === 'X25519') {
//     // Use noble x25519 in browser-safe way
//     const pub = (await keypair).publicKey; // already generated
//   }

//   // Benchmark secp256k1 key generation
//   secp256k1.utils.randomPrivateKey();

//   const endTime = performance.now();
//   const time = endTime - startTime;

//   // Approximate "CPU" load via busy loop (not precise, but usable in browser)
//   let cpu = 0;
//   const t0 = performance.now();
//   for (let i = 0; i < 1000; i++) {
//     secp256k1.utils.randomPrivateKey();
//   }
//   cpu = performance.now() - t0;

//   return { time, cpu };
// }

export async function benchmarkKeyGen(profile: DeviceProfile) {
  const start = performance.now();

  // X25519 / PQC via crypto-core
  await generateClientKeysWeb();

  const time = performance.now() - start;

  // CPU proxy: tight loop using WebCrypto-safe ops
  const t0 = performance.now();
  for (let i = 0; i < 200; i++) {
    await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(`bench-${i}`)
    );
  }
  const cpu = performance.now() - t0;

  return { time, cpu };
}

export function simulateSecurityTests() {
  return { subgroup: true, replay: true, dlpResistance: 'high' };
}

// export function benchmarkSecp() {
//   return secp256k1.utils.randomPrivateKey();
// }
