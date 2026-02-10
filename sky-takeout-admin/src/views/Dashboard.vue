<template>
  <div class="p-4">
    <el-row :gutter="16">
      <el-col :span="8">
        <el-card>
          <div class="text-sm text-gray-400">今日订单数</div>
          <div class="text-3xl font-bold my-2">256</div>
          <div class="text-xs text-gray-300">模拟数据，用于展示卡片布局</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="text-sm text-gray-400">今日营业额（元）</div>
          <div class="text-3xl font-bold my-2">13,280</div>
          <div class="text-xs text-gray-300">实际项目中可接入图表组件</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <div class="text-sm text-gray-400">新增用户</div>
          <div class="text-3xl font-bold my-2">32</div>
          <div class="text-xs text-gray-300">本项目用于学习 Vue3 + TS + Element Plus</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
// 首页数据目前使用静态展示
// 如果后续接入真实后端，可以在这里通过 axios 请求接口
</script>
