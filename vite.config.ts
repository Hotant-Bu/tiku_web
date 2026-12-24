import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite 配置：开发服务器代理
// 原理：浏览器受同源策略限制不能直接跨域请求 :3000，
// 开发时让 Vite dev server 把 /api/** 转发到 Rust 后端，规避跨域问题
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000", // Rust axum 后端地址
        changeOrigin: true,
      },
    },
  },
});
