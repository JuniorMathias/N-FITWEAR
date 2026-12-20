import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // Teste local do e-mail: /api/*.php vai para o PHP rodando em
    // "npm run dev:email" (porta 8787). Em produção quem responde é a HostGator.
    proxy: {
      "/api": "http://localhost:8787",
    },
  },
});
