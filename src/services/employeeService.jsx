import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const createManager = async (payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/emp/manager/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const createEmployee = async (payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/emp/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const getManagerOfBranch = async (maChiNhanh) => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/emp/get/manager/${maChiNhanh}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((emp) => ({
    maNhanVien: emp.maNhanVien,
    tenNhanVien: emp.tenNhanVien,
    taiKhoan: emp.taiKhoan,
    matKhau: emp.matKhau,
    ngayLamViec: emp.ngayLamViec,
    trangThai: emp.trangThai,
    maChiNhanh: emp.maChiNhanh,
    tenChiNhanh: emp.tenChiNhanh,
  }));
};

export const getEmployees = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/emp/get`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((emp) => ({
    maNhanVien: emp.maNhanVien,
    tenNhanVien: emp.tenNhanVien,
    taiKhoan: emp.taiKhoan,
    matKhau: emp.matKhau,
    ngayLamViec: emp.ngayLamViec,
    trangThai: emp.trangThai,
    maChiNhanh: emp.maChiNhanh,
    tenChiNhanh: emp.tenChiNhanh,
    roleId: emp.roleId,
  }));
};

export const updateEmployee = async (maNhanVien, payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/emp/update/${maNhanVien}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const activateEmployee = async (maNhanVien) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/emp/activate/${maNhanVien}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const deactivateEmployee = async (maNhanVien) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/emp/deactivate/${maNhanVien}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};
