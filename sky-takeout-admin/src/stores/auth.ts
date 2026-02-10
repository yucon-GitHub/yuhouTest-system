import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { post } from "@/api/request";

// 定义允许的角色类型
export type UserRole = "admin" | "staff";

// 登录表单数据类型
export interface LoginForm {
  username: string;
  password: string;
}

export interface LoginUserProfile {
  id: number;
  name: string;
  account: string;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: LoginUserProfile;
}

export const useAuthStore = defineStore("auth", () => {
  // 当前登录用户的名字
  const username = ref<string | null>(null);
  // 当前登录用户的角色
  const role = ref<UserRole | null>(null);
  // 简单的 token 字符串，这里只是做演示
  const token = ref<string | null>(null);

  // 计算属性：是否已登录
  const isLoggedIn = computed(() => !!token.value);

  // 尝试从本地存储中恢复登录状态（页面刷新后仍然保持登录）
  const restoreFromLocalStorage = () => {
    const raw = localStorage.getItem("sky-admin-auth");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as {
        username: string;
        role: UserRole;
        token: string;
      };
      username.value = parsed.username;
      role.value = parsed.role;
      token.value = parsed.token;
    } catch {
      // 如果解析失败，直接清除本地缓存
      localStorage.removeItem("sky-admin-auth");
    }
  };

  // 将当前登录状态持久化到本地存储
  const persistToLocalStorage = () => {
    if (!token.value || !username.value || !role.value) {
      localStorage.removeItem("sky-admin-auth");
      return;
    }
    localStorage.setItem(
      "sky-admin-auth",
      JSON.stringify({
        username: username.value,
        role: role.value,
        token: token.value
      })
    );
  };

  // 登录方法：接收表单数据，返回一个 Promise，方便在组件中使用 async/await
  const login = async (form: LoginForm) => {
    const response = await post<LoginResponse>("/users/login", {
      account: form.username,
      password: form.password
    });
    username.value = response.user.name || response.user.account;
    role.value = "admin";
    token.value = response.token;
    persistToLocalStorage();
  };

  const logout = async () => {
    try {
      await post<void>("/users/logout");
    } catch {}
    username.value = null;
    role.value = null;
    token.value = null;
    persistToLocalStorage();
  };

  // 初始化时自动尝试恢复登录态
  restoreFromLocalStorage();

  // 将需要在组件中使用的状态和方法暴露出去
  return {
    username,
    role,
    token,
    isLoggedIn,
    login,
    logout
  };
});
