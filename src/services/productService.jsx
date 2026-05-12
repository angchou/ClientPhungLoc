import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const getProductTypes = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/product/type/get`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.data || !res.success) {
    return [];
  }
  return res.data.map((t) => ({
    maLoai: t.maLoai,
    tenLoai: t.tenLoai,
    soLuong: t.soLuong,
  }));
};

export const createProductType = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/type/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const updateProductType = async (maLoai, payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/type/update/${maLoai}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const deleteProductType = async (maLoai) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/type/delete/${maLoai}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getEnabledProducts = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/product/get_enabled`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.data || !res.success) {
    return [];
  }
  return res.data.map((p) => ({
    maSanPham: p.maSanPham,
    tenSanPham: p.tenSanPham,
    moTa: p.moTa,
    giaBan: p.giaBan,
    maLoai: p.maLoai,
    tenLoai: p.tenLoai,
    trangThai: p.trangThai,
    hinhAnh: p.hinhAnh,
  }));
};

export const getDisabledProducts = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/product/get_disabled`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.data || !res.success) {
    return [];
  }
  return res.data.map((p) => ({
    maSanPham: p.maSanPham,
    tenSanPham: p.tenSanPham,
    moTa: p.moTa,
    giaBan: p.giaBan,
    tenLoai: p.tenLoai,
    maLoai: p.maLoai,
    trangThai: p.trangThai,
    hinhAnh: p.hinhAnh,
  }));
};

export const createProduct = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const updateProduct = async (maSanPham, payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/update/${maSanPham}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const disableProduct = async (maSanPham) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/disable/${maSanPham}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const enableProduct = async (maSanPham) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/product/enable/${maSanPham}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};
