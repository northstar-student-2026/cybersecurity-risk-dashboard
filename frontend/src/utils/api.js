import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Add token to every request automatically
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const getQuestions = () => API.get("/questions");
export const submitAssessment = (data) => API.post("/assessment/submit", data);
export const getHistory = () => API.get("/assessment/history");
export const getAssessment = (id) => API.get(`/assessment/${id}`);

export default API;