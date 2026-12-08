import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

api.interceptors.response.use(
  (response) => response,
  (error: any) => {
    const detail = error?.response?.data?.detail;
    let message = "Something went wrong. Please try again.";

    if (Array.isArray(detail)) {
      message = detail.map((d: any) => d?.msg ?? "Invalid input").join(", ");
    } else if (typeof detail === "string") {
      message = detail;
    } else if (error?.message) {
      message = error.message;
    }

    return Promise.reject(new Error(message));
  }
);

export const getHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

export const uploadDataset = async (file: File) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post("/datasets/upload", formData);

  return response.data;
};

export default api;