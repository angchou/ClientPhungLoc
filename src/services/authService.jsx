import { BASE_URL } from "../utils/apiConfig";
import { jwtDecode } from "jwt-decode";

export const loginService = async (payload) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    return "";
  }
  const data = await res.json();
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.roleName);
  localStorage.setItem("maChiNhanh", data.maChiNhanh);

  window.electronAPI.setToken(localStorage.getItem("token"));

  return localStorage.getItem("role");
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("roleName");
  localStorage.removeItem("maChiNhanh");
};
