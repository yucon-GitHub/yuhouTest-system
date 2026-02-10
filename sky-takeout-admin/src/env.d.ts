/// <reference types="vite/client" />

// 让 TypeScript 认识 .vue 文件的类型定义
declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

