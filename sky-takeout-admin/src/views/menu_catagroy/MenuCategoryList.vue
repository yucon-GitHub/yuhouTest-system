<template>
  <div class="p-4">
    <div class="mb-3 flex items-center gap-3">
      <el-button
        type="primary"
        :icon="Plus"
        @click="openCreateDialog"
        :disabled="!canEdit"
      >
        新增分类
      </el-button>
      <span v-if="!canEdit" class="text-xs text-gray-400">
        当前角色：{{ roleLabel }}，只有管理员可以新增 / 编辑 / 删除
      </span>
    </div>

    <el-table :data="tableData" border style="width: 100%" v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="分类名称" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="openEditDialog(row)" :disabled="!canEdit">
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

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新增分类'" width="420px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="onSave">确定</el-button>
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
  fetchMenuCategories,
  createMenuCategory,
  updateMenuCategory,
  deleteMenuCategory,
  type MenuCategory,
} from "@/api/mockDish";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();
const canEdit = computed(() => authStore.role === "admin");

const roleLabel = computed(() => {
  if (authStore.role === "admin") return "管理员";
  if (authStore.role === "staff") return "员工";
  return "未登录";
});

const tableData = ref<MenuCategory[]>([]);
const loading = ref(false);
const saving = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const formRef = ref<FormInstance>();

type MenuCategoryForm = {
  id?: number;
  name: string;
};

const form = reactive<MenuCategoryForm>({
  id: undefined,
  name: "",
});

const rules: FormRules<MenuCategoryForm> = {
  name: [{ required: true, message: "请输入分类名称", trigger: "blur" }],
};

const loadData = async () => {
  loading.value = true;
  try {
    tableData.value = await fetchMenuCategories();
  } catch (error) {
    ElMessage.error((error as Error).message || "加载数据失败");
  } finally {
    loading.value = false;
  }
};

const openCreateDialog = () => {
  isEdit.value = false;
  form.id = undefined;
  form.name = "";
  dialogVisible.value = true;
};

const openEditDialog = (row: MenuCategory) => {
  isEdit.value = true;
  form.id = row.id;
  form.name = row.name;
  dialogVisible.value = true;
};

const onSave = () => {
  if (!formRef.value) return;
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      if (isEdit.value && form.id != null) {
        await updateMenuCategory({ id: form.id, name: form.name });
        ElMessage.success("更新成功");
      } else {
        await createMenuCategory({ name: form.name });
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

const handleDelete = (row: MenuCategory) => {
  ElMessageBox.confirm(`确认要删除【${row.name}】吗？`, "提示", {
    type: "warning",
  })
    .then(async () => {
      try {
        await deleteMenuCategory(row.id);
        ElMessage.success("删除成功");
        await loadData();
      } catch (error) {
        ElMessage.error((error as Error).message || "删除失败");
      }
    })
    .catch(() => {});
};

onMounted(() => {
  loadData();
});
</script>
