import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import path from "path";

// Helper to point to the root node_modules
const rootModules = path.resolve(__dirname, "../../node_modules");

export default defineConfig({
  plugins: [
    react(),
    nodePolyfills({
      globals: { Buffer: true, process: true },
    }),
  ],
  resolve: {
    // alias: {
    //   // 1. Map the sub-paths to the actual JS files in root node_modules
    //   "@noble/curves/secp256k1": `${rootModules}/@noble/curves/secp256k1.js`,
    //   "@noble/curves/ed25519": `${rootModules}/@noble/curves/ed25519.js`,
    //   "@noble/post-quantum/ml-kem": `${rootModules}/@noble/post-quantum/ml-kem.js`,
    //   // 2. Map the base packages if needed
    //   "@noble/curves": `${rootModules}/@noble/curves/index.js`,
    //   "@noble/post-quantum": `${rootModules}/@noble/post-quantum/index.js`,
    //   "js-ascon": `${rootModules}/js-ascon/ascon.js`,
    //   // 3. Keep your workspace source redirects
    //   "@adaptive/crypto-core": path.resolve(
    //     __dirname,
    //     "../../packages/crypto-core/src",
    //   ),
    //   "@adaptive/benchmarks": path.resolve(
    //     __dirname,
    //     "../../packages/benchmarks/src",
    //   ),
    // },
  },
  optimizeDeps: {
    // Force Vite to pre-bundle these so they are ready for the browser
    // include: [
    //   "@noble/curves/secp256k1",
    //   "@noble/curves/ed25519",
    //   "@noble/post-quantum/ml-kem",
    //   "js-ascon",
    // ],
  },
});
