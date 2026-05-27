import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const viewMenu = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/menu/view`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((p) => ({
    maCtMenu: p.maCtMenu,
    maSanPham: p.maSanPham,
    tenSanPham: p.tenSanPham,
    moTa: p.moTa,
    giaBan: p.giaBan,
    hinhAnh: p.hinhAnh,
    maLoai: p.maLoai,
    trangThai: p.trangThai,
    tenLoai: p.tenLoai,
    sizes: p.sizes.map((s) => ({
      maKichCo: s.maKichCo,
      tenKichCo: s.tenKichCo,
      giaUpsize: s.giaUpsize,
    })),
  }));
};

export const addProductToMenu = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/menu/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const removeProductFromMenu = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/menu/delete`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};
