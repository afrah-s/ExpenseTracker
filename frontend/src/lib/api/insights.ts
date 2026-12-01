import { client } from "./client";

export type Insight = {
  _id: string;
  type: "warning" | "praise" | "tip" | "info" | "achievement";
  title: string;
  message: string;
  severity?: "low" | "medium" | "high";
  category?: string;
  createdAt: string;
};

export const getInsights = async (): Promise<Insight[]> => {
  const { data } = await client.get("/insights");
  return data.data;
};
