import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const getBranches = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/branch/get`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((c) => ({
    maChiNhanh: c.maChiNhanh,
    tenChiNhanh: c.tenChiNhanh,
    diaChi: c.diaChi,
    trangThai: c.trangThai,
    ngayHoatDong: c.ngayHoatDong,
  }));
};

export const updateBranch = async (maChiNhanh, payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/branch/update/${maChiNhanh}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const createBranch = async (payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/branch/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const openBranch = async (maChiNhanh) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/branch/open/${maChiNhanh}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const closeBranch = async (maChiNhanh) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/branch/close/${maChiNhanh}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};
