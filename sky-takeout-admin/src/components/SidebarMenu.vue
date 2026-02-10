<template>
  <!-- 使用 Element Plus 的 Menu 组件来实现侧边栏导航 -->
  <el-menu
    class="border-r-0"
    background-color="#001529"
    text-color="#bfcbd9"
    active-text-color="#409eff"
    :default-active="activeMenu"
    router
  >
    <!-- 数据概览 -->
    <el-menu-item index="/">
      <el-icon><PieChart /></el-icon>
      <span>数据概览</span>
    </el-menu-item>

    <!-- 菜品管理 -->
    <el-menu-item index="/dish">
      <el-icon><Dish /></el-icon>
      <span>菜品管理</span>
    </el-menu-item>

    <!-- 菜品分类 -->
    <el-menu-item index="/menu_catagroy">
      <el-icon><CollectionTag /></el-icon>
      <span>菜品分类</span>
    </el-menu-item>
  </el-menu>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { PieChart, Dish, CollectionTag } from "@element-plus/icons-vue";

// 当前路由对象，用于高亮当前菜单
const route = useRoute();

// 计算当前选中的菜单 index
const activeMenu = computed(() => {
  // 如果是根路径，则返回 "/"
  if (route.path === "/") {
    return "/";
  }
  // 其它路径直接返回自身
  return route.path;
});
</script>
