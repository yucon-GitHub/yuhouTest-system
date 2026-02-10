<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-400"
  >
    <el-card class="w-[380px]">
      <h2 class="text-center mb-6 text-xl font-semibold text-gray-800">
        今晚吃什么 · 管理系统
      </h2>
      <!-- 登录表单 -->
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入账号"
            clearable
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            :loading="loading"
            class="w-full"
            @click="onSubmit"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
      <p class="mt-2 text-xs text-gray-400 text-center">
        使用后端用户表中的账号密码登录
      </p>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import type { FormInstance, FormRules } from "element-plus";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useAuthStore, type LoginForm } from "@/stores/auth";

// 获取路由实例和当前路由信息
const router = useRouter();
const route = useRoute();

// Pinia 中的登录 store
const authStore = useAuthStore();

// 表单引用，用于调用表单的 validate 方法
const formRef = ref<FormInstance>();

// 登录表单绑定的数据
const form = reactive<LoginForm>({
  username: "",
  password: ""
});

// 控制登录按钮 loading 状态
const loading = ref(false);

// 表单校验规则
const rules: FormRules<LoginForm> = {
  username: [{ required: true, message: "请输入账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }]
};

// 点击登录按钮时触发
const onSubmit = () => {
  if (!formRef.value) return;
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    loading.value = true;
    try {
      await authStore.login(form);
      ElMessage.success("登录成功");
      const redirect = (route.query.redirect as string) || "/";
      router.push(redirect);
    } catch (error) {
      ElMessage.error((error as Error).message || "登录失败");
    } finally {
      loading.value = false;
    }
  });
};
</script>
