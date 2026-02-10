<template>
  <!-- 整体采用 Element Plus 的布局容器 -->
  <el-container class="h-screen">
    <!-- 左侧菜单区域 -->
    <el-aside width="220px" class="bg-slate-900 text-white">
      <div
        class="h-[60px] flex items-center justify-center font-bold text-base border-b border-white/10"
      >
        今晚吃什么 · 后台
      </div>
      <!-- 侧边菜单组件 -->
      <SidebarMenu />
    </el-aside>

    <!-- 右侧主区域 -->
    <el-container>
      <!-- 顶部区域：显示用户信息、退出按钮等 -->
      <el-header
        class="flex items-center justify-between border-b border-gray-200"
      >
        <div>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item>首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-gray-500">当前用户：{{ username }}</span>
          <el-button type="text" @click="onLogout">退出登录</el-button>
        </div>
      </el-header>

      <!-- 主内容区域：用于渲染子路由页面 -->
      <el-main class="bg-gray-100">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import SidebarMenu from "@/components/SidebarMenu.vue";

// 拿到当前路由对象
const route = useRoute();
// 路由实例，用于编程式导航
const router = useRouter();
// Pinia 中的登录状态
const authStore = useAuthStore();

// 计算当前页面标题：优先使用路由 meta 中的 title
const title = computed(() => {
  return (route.meta?.title as string) || "数据概览";
});

// 当前登录用户名
const username = computed(() => authStore.username || "未登录");

// 退出登录逻辑
const onLogout = async () => {
  await authStore.logout();
  router.push("/login");
};
</script>
