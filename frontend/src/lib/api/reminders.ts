import { client } from "./client";

export type Reminder = {
  _id: string;
  title: string;
  amount?: number;
  dueDate: string;
  type: "bill" | "custom" | "log_nudge";
  recurrence: "none" | "daily" | "weekly" | "monthly";
  sent: boolean;
};

export type CreateReminderPayload = {
  title: string;
  amount?: number;
  dueDate: string;
  type: "bill" | "custom" | "log_nudge";
  recurrence: "none" | "daily" | "weekly" | "monthly";
};

export const getReminders = async (): Promise<Reminder[]> => {
  const { data } = await client.get("/reminders");
  return data.data;
};

export const createReminder = async (payload: CreateReminderPayload): Promise<Reminder> => {
  const { data } = await client.post("/reminders", payload);
  return data.data;
};

export const deleteReminder = async (id: string): Promise<void> => {
  await client.delete(`/reminders/${id}`);
};
