import { client } from "./client";

export const downloadExport = async (format: "csv" | "xlsx" | "pdf") => {
  const response = await client.get(`/export?format=${format}`, {
    responseType: "blob",
  });
  
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `spendtracker_export.${format}`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
