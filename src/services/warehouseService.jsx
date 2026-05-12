import { BASE_URL } from "../utils/apiConfig";

export const getWarehouseDetail = async () => {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE_URL}/api/warehouse/get`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    return [];
  }
  const data = await res.json();
  return data.map((w) => ({
    maTonKho: w.maTonKho,
    soLuong: w.soLuong,
    maNguyenLieu: w.maNguyenLieu,
    tenNguyenLieu: w.tenNguyenLieu,
    donVi: w.donVi,
    giaBan: w.giaBan,
    trangThai: w.trangThai,
    maNcc: w.maNcc,
    tenNcc: w.tenNcc,
    diaChi: w.diaChi,
    sdt: w.sdt,
  }));
};

export const createStockReceipt = async (payload) => {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE_URL}/api/warehouse/stock_in/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    return false;
  }
  return true;
};

export const createStockOutReceipt = async (maChiNhanh, payload) => {
  const token = localStorage.getItem("token");
  const res = await fetch(
    `${BASE_URL}/api/warehouse/stock_out/${maChiNhanh}/create`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    },
  );
  if (!res.ok) {
    return false;
  }
  return true;
};
