import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000",
  timeout: 15000,
});

export const fetchMetrics = async () => (await api.get("/metrics")).data;
export const fetchHistory = async () => (await api.get("/history")).data;
export const predictWithModel = async (model, payload) => (await api.post(`/predict/${model}`, payload)).data;
export const predictAllModels = async (payload) => (await api.post("/predict", payload)).data;
export const generateReport = async () => (await api.get("/report")).data;

export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return (await api.post("/upload-dataset", formData)).data;
};

export default api;
