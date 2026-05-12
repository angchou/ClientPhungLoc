import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const getSizes = async () => {
  const token = localStorage.getItem("token");
  const res = await request(`${BASE_URL}/api/recipe/size/all`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.success || !res.data) {
    return [];
  }
  return res.data.map((s) => ({
    maKichCo: s.maKichCo,
    tenKichCo: s.tenKichCo,
  }));
};

export const getRecipe = async (maSanPham, maKichCo) => {
  const token = localStorage.getItem("token");
  const res = await request(
    `${BASE_URL}/api/recipe/get/${maSanPham}/${maKichCo}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return {
    maCongThuc: res.data.maCongThuc,
    ngayTao: res.data.ngayTao,
    giaUpsize: res.data.giaUpsize,
    danhSachDinhMuc: res.data.danhSachChiTiet.map((dm) => ({
      maDinhMuc: dm.maDinhMuc,
      soLuong: dm.soLuong,
      maNguyenLieu: dm.maNguyenLieu,
      tenNguyenLieu: dm.tenNguyenLieu,
      donVi: dm.donVi,
      giaBan: dm.giaBan,
      trangThai: dm.trangThai,
      maNcc: dm.maNcc,
      tenNcc: dm.tenNcc,
    })),
  };
};

export const createRecipe = async (payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/recipe/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const updateRecipe = async (maCongThuc, payload) => {
  const token = localStorage.getItem("token");
  return request(`${BASE_URL}/api/recipe/update/${maCongThuc}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
};

export const deleteRecipe = async (maCongThuc) => {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE_URL}/api/recipe/delete/${maCongThuc}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    return false;
  }
  return true;
};
