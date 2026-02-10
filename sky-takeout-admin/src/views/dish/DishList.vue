<template>
  <div class="p-4">
    <!-- 顶部操作区域：新增按钮 -->
    <div class="mb-3 flex items-center gap-3">
      <el-button
        type="primary"
        :icon="Plus"
        @click="openCreateDialog"
        :disabled="!canEdit"
      >
        新增菜品
      </el-button>
      <span v-if="!canEdit" class="text-xs text-gray-400">
        当前角色：{{ roleLabel }}，只有管理员可以新增 / 编辑 / 删除
      </span>
    </div>

    <!-- 菜品列表表格 -->
    <el-table :data="tableData" border style="width: 100%" v-loading="loading">
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="name" label="菜品名称" />
      <el-table-column prop="menuCategoryName" label="分类" width="120" />
      <el-table-column prop="price" label="价格（元）" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'ON' ? 'success' : 'info'">
            {{ row.status === "ON" ? "上架" : "下架" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button
            size="small"
            @click="openEditDialog(row)"
            :disabled="!canEdit"
          >
            编辑
          </el-button>
          <el-button
            size="small"
            type="danger"
            @click="handleDelete(row)"
            :disabled="!canEdit"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="mt-4 flex justify-end">
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        :page-sizes="[5, 10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <!-- 新增 / 编辑 菜品的弹窗对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑菜品' : '新增菜品'"
      width="460px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="菜品名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number
            v-model="form.price"
            :precision="2"
            :min="0"
            :step="1"
          />
        </el-form-item>
        <el-form-item label="分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类">
            <el-option
              v-for="item in menuCategories"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio-button label="ON">上架</el-radio-button>
            <el-radio-button label="OFF">下架</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="onSave">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, computed } from "vue";
import type { FormInstance, FormRules } from "element-plus";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import {
  fetchDishes,
  fetchMenuCategories,
  createDish,
  updateDish,
  deleteDish,
  type Dish,
  type DishStatus,
  type MenuCategory,
} from "@/api/mockDish";
import { useAuthStore } from "@/stores/auth";

// Pinia 中的登录状态，主要用于判断当前角色是否有编辑权限
const authStore = useAuthStore();

// 当前角色是否可以编辑（这里只允许 admin）
const canEdit = computed(() => authStore.role === "admin");

// 用于展示给用户看的角色文案
const roleLabel = computed(() => {
  if (authStore.role === "admin") return "管理员";
  if (authStore.role === "staff") return "员工";
  return "未登录";
});

const menuCategories = ref<MenuCategory[]>([]);
const tableData = ref<Dish[]>([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
// 页面加载状态
const loading = ref(false);
// 保存按钮的 loading 状态
const saving = ref(false);

// 弹窗是否可见
const dialogVisible = ref(false);
// 当前是否处于编辑模式（否则为新增模式）
const isEdit = ref(false);

// 表单引用
const formRef = ref<FormInstance>();

// 表单数据类型，使用 Omit 去掉 id 字段，方便新增时使用
type DishForm = {
  id?: number;
  name: string;
  price: number;
  categoryId: number | null;
  status: DishStatus;
};

// 表单绑定的数据
const form = reactive<DishForm>({
  id: undefined,
  name: "",
  price: 0,
  categoryId: null,
  status: "ON"
});

// 表单校验规则
const rules: FormRules<DishForm> = {
  name: [{ required: true, message: "请输入菜品名称", trigger: "blur" }],
  price: [
    { required: true, message: "请输入价格", trigger: "blur" },
    {
      type: "number",
      min: 0,
      message: "价格不能为负数",
      trigger: "blur"
    }
  ],
  categoryId: [{ required: true, message: "请选择分类", trigger: "change" }]
};

// 从“假接口”加载菜品列表
const loadData = async () => {
  loading.value = true;
  try {
    const pageData = await fetchDishes(currentPage.value, pageSize.value);
    tableData.value = pageData.items;
    total.value = pageData.total;
  } catch (error) {
    ElMessage.error((error as Error).message || "加载数据失败");
  } finally {
    loading.value = false;
  }
};

const loadCategories = async () => {
  try {
    menuCategories.value = await fetchMenuCategories();
  } catch (error) {
    ElMessage.error((error as Error).message || "加载分类失败");
  }
};

// 打开新增对话框
const openCreateDialog = () => {
  isEdit.value = false;
  form.id = undefined;
  form.name = "";
  form.price = 0;
  form.categoryId = null;
  form.status = "ON";
  dialogVisible.value = true;
};

// 打开编辑对话框
const openEditDialog = (row: Dish) => {
  isEdit.value = true;
  form.id = row.id;
  form.name = row.name;
  form.price = row.price;
  form.categoryId = row.menuCategoryId;
  form.status = row.status;
  dialogVisible.value = true;
};

// 保存（新增或编辑）菜品
const onSave = () => {
  if (!formRef.value) return;
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      if (isEdit.value && form.id != null) {
        await updateDish({
          id: form.id,
          name: form.name,
          price: form.price,
          menuCategoryId: form.categoryId as number,
          status: form.status
        });
        ElMessage.success("更新成功");
      } else {
        await createDish({
          name: form.name,
          price: form.price,
          menuCategoryId: form.categoryId as number,
          status: form.status
        });
        ElMessage.success("新增成功");
      }
      dialogVisible.value = false;
      await loadData();
    } catch (error) {
      ElMessage.error((error as Error).message || "保存失败");
    } finally {
      saving.value = false;
    }
  });
};

// 删除菜品
const handleDelete = (row: Dish) => {
  ElMessageBox.confirm(`确认要删除【${row.name}】吗？`, "提示", {
    type: "warning"
  })
    .then(async () => {
      try {
        await deleteDish(row.id);
        ElMessage.success("删除成功");
        if (tableData.value.length === 1 && currentPage.value > 1) {
          currentPage.value -= 1;
        }
        await loadData();
      } catch (error) {
        ElMessage.error((error as Error).message || "删除失败");
      }
    })
    .catch(() => {
      // 用户取消删除，不做任何处理
    });
};

// 组件挂载时，加载一次数据
onMounted(() => {
  loadData();
  loadCategories();
});

const handlePageChange = (page: number) => {
  currentPage.value = page;
  loadData();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  loadData();
};
</script>
