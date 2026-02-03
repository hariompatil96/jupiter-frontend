import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 7000,
    hmr: {
      overlay: false,
    },
    allowedHosts: [
      "imprecatory-grady-biophysically.ngrok-free.dev",
    ],
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
