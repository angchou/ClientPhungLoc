import { BASE_URL } from "../utils/apiConfig";
import { jwtDecode } from "jwt-decode";
import { request } from "../utils/apiResponse";

export const loginService = async (payload) => {
  const res = await request(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (res.success) {
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("role", res.data.roleName);
    localStorage.setItem("maChiNhanh", res.data.maChiNhanh);
    window.electronAPI.setToken(localStorage.getItem("token"));
  }
  return res;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("roleName");
  localStorage.removeItem("maChiNhanh");
};
