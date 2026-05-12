import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const getSuppliers = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/supplier/all`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((ncc) => ({
    maNcc: ncc.maNcc,
    tenNcc: ncc.tenNcc,
    diaChi: ncc.diaChi,
    sdt: ncc.sdt,
  }));
};

export const createSupplier = async (payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/supplier/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const deleteSupplier = async (maNcc) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/supplier/delete/${maNcc}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateSupplier = async (maNcc, payload) => {
  const token = localStorage.getItem("token");
  return await request(`${BASE_URL}/api/supplier/update/${maNcc}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};
