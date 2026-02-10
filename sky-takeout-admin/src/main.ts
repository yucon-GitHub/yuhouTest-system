import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import "./styles/tailwind.css";

// 导入根组件和路由
import App from "./App.vue";
import router from "./router";

// 创建 Vue 应用实例
const app = createApp(App);

// 创建 Pinia 状态管理实例
const pinia = createPinia();

// 挂载 Pinia
app.use(pinia);

// 挂载路由
app.use(router);

// 挂载 Element Plus 组件库
app.use(ElementPlus);

// 全局注册 Element Plus 图标组件，便于在模版中直接使用 <ElIconXXX />
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 将应用挂载到 index.html 中 id 为 app 的 DOM 节点上
app.mount("#app");
