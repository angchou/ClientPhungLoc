import { BASE_URL } from "../utils/apiConfig";

export const uploadImage = async (maSanPham, file) => {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`${BASE_URL}/api/image/upload/${maSanPham}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    return false;
  }
  return true;
};
