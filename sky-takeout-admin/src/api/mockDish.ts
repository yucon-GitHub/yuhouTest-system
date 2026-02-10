import { del, get, post, put } from "@/api/request";

export type DishStatus = "ON" | "OFF";

export interface Dish {
  id: number;
  name: string;
  price: number;
  menuCategoryId: number;
  menuCategoryName?: string;
  status: DishStatus;
}

export interface MenuCategory {
  id: number;
  name: string;
}

export interface DishPage {
  items: Dish[];
  total: number;
  page: number;
  pageSize: number;
}

export const fetchDishes = async (
  page: number,
  pageSize: number
): Promise<DishPage> => {
  return get<DishPage>("/dishes", { params: { page, pageSize } });
};

export const fetchMenuCategories = async (): Promise<MenuCategory[]> => {
  return get<MenuCategory[]>("/menu-categories");
};

export const createMenuCategory = async (
  payload: Pick<MenuCategory, "name">
): Promise<MenuCategory> => {
  return post<MenuCategory>("/menu-categories", payload);
};

export const updateMenuCategory = async (
  payload: MenuCategory
): Promise<MenuCategory> => {
  return put<MenuCategory>(`/menu-categories/${payload.id}`, payload);
};

export const deleteMenuCategory = async (id: number): Promise<void> => {
  await del<void>(`/menu-categories/${id}`);
};

export const createDish = async (
  payload: Omit<Dish, "id" | "menuCategoryName">
): Promise<Dish> => {
  return post<Dish>("/dishes", payload);
};

export const updateDish = async (payload: Dish): Promise<Dish> => {
  return put<Dish>(`/dishes/${payload.id}`, payload);
};

export const deleteDish = async (id: number): Promise<void> => {
  await del<void>(`/dishes/${id}`);
};
