import { createRouter, createWebHistory, RouteRecordRaw } from "vue-router";
import { useAuthStore } from "@/stores/auth";

// 使用路由懒加载，只有访问时才会真正加载对应页面组件
const Login = () => import("@/views/Login.vue");
const MainLayout = () => import("@/layouts/MainLayout.vue");
const Dashboard = () => import("@/views/Dashboard.vue");
const DishList = () => import("@/views/dish/DishList.vue");
const MenuCategoryList = () =>
  import("@/views/menu_catagroy/MenuCategoryList.vue");

// 定义每个路由的类型信息
// meta 字段用来存放额外信息，例如：是否需要登录、允许访问的角色等
export type AppRouteMeta = {
  title: string;
  requiresAuth?: boolean;
  roles?: string[];
};

export type AppRouteRecordRaw = RouteRecordRaw & {
  meta: AppRouteMeta;
};

// 定义路由表
const routes: AppRouteRecordRaw[] = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: {
      title: "登录"
    }
  },
  {
    path: "/",
    component: MainLayout,
    meta: {
      title: "首页",
      requiresAuth: true
    },
    children: [
      {
        path: "",
        name: "Dashboard",
        component: Dashboard,
        meta: {
          title: "数据概览",
          requiresAuth: true
        }
      },
      {
        path: "dish",
        name: "DishList",
        component: DishList,
        meta: {
          title: "菜品管理",
          requiresAuth: true,
          roles: ["admin", "staff"]
        }
      },
      {
        path: "menu_catagroy",
        name: "MenuCategoryList",
        component: MenuCategoryList,
        meta: {
          title: "菜品分类",
          requiresAuth: true,
          roles: ["admin", "staff"]
        }
      }
    ]
  }
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
});

// 全局前置守卫：在每次路由跳转前执行
router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore();

  // 设置浏览器标签页标题
  if (to.meta?.title) {
    document.title = `今晚吃什么 · ${to.meta.title}`;
  }

  // 不需要登录的页面（比如登录页）直接放行
  if (!to.meta?.requiresAuth) {
    next();
    return;
  }

  // 需要登录的页面，如果没有 token，则跳转到登录页
  if (!authStore.isLoggedIn) {
    next({ path: "/login", query: { redirect: to.fullPath } });
    return;
  }

  // 如果路由配置了 roles，则判断当前用户是否拥有访问权限
  if (to.meta.roles && to.meta.roles.length > 0) {
    const userRole = authStore.role;
    if (!userRole || !to.meta.roles.includes(userRole)) {
      // 没有权限时，跳转到首页或者显示一个简单的无权限提示
      next({ name: "Dashboard" });
      return;
    }
  }

  // 通过校验，放行
  next();
});

export default router;
