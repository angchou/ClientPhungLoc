import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const getWarehouseDetail = async (params = {}) => {
  const token = localStorage.getItem("token");

  const queryString = new URLSearchParams(
    Object.entries(params).filter(([_, v]) => v != null),
  ).toString();

  const url = `${BASE_URL}/api/warehouse/get${queryString ? `?${queryString}` : ""}`;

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

export const createStockReceipt = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/warehouse/stock_in/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const createStockOutReceipt = async (maChiNhanh, payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/warehouse/stock_out/${maChiNhanh}/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};
