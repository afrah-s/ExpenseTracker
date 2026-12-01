import { client } from "./client";

export type Category = {
  _id: string;
  name: string;
  icon: string;
  color: string;
  type: "expense" | "income";
  isCollegePreset: boolean;
};

export const getCategories = async (): Promise<Category[]> => {
  const { data } = await client.get("/categories");
  return data.data;
};
