import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";

// Vite 配置文件，使用 TypeScript 编写
// defineConfig 可以提供类型提示，避免写错配置项
export default defineConfig({
  plugins: [
    // 挂载 Vue 插件，让 Vite 能够正确处理 .vue 单文件组件
    vue(),
  ],
  resolve: {
    alias: {
      // 配置路径别名，将 @ 映射到 src 目录
      // 这样在项目中可以使用 import xx from "@/xxx"
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});
