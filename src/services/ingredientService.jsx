import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const getIngredients = async (params = {}) => {
  const token = localStorage.getItem("token");

  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null),
  ).toString();

  const url = `${BASE_URL}/api/ingredient/get${queryString ? `?${queryString}` : ""}`;

  const res = await request(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.success || !res.data) {
    return { content: [], totalElements: 0, totalPages: 0 };
  }
  return {
    ...res.data,
    currentPage: res.data.currentPage,
    totalElements: res.data.totalElements,
    totalPages: res.data.totalPages,
  };
};

export const getIngredientsOfSupplier = async (maNcc) => {
  const token = localStorage.getItem("token");
  const res = await request(
    `${BASE_URL}/api/ingredient/get/supplier/${maNcc}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((i) => ({
    maNguyenLieu: i.maNguyenLieu,
    tenNguyenLieu: i.tenNguyenLieu,
    donVi: i.donVi,
    giaBan: i.giaBan,
    trangThai: i.trangThai,
    maNcc: i.maNcc,
    tenNcc: i.tenNcc,
  }));
};

export const getEnabledIngredients = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/ingredient/get/enabled`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((i) => ({
    maNguyenLieu: i.maNguyenLieu,
    tenNguyenLieu: i.tenNguyenLieu,
    donVi: i.donVi,
    giaBan: i.giaBan,
    trangThai: i.trangThai,
    maNcc: i.maNcc,
    tenNcc: i.tenNcc,
  }));
};

export const getDisabledIngredients = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/ingredient/get/disabled`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((i) => ({
    maNguyenLieu: i.maNguyenLieu,
    tenNguyenLieu: i.tenNguyenLieu,
    donVi: i.donVi,
    giaBan: i.giaBan,
    trangThai: i.trangThai,
    maNcc: i.maNcc,
    tenNcc: i.tenNcc,
  }));
};

export const updateIngredient = async (maNguyenLieu, payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/ingredient/update/${maNguyenLieu}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const disableIngredient = async (maNguyenLieu) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/ingredient/disable/${maNguyenLieu}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const enableIngredient = async (maNguyenLieu) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/ingredient/enable/${maNguyenLieu}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const createIngredient = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/ingredient/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};
