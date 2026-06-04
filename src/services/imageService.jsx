import { BASE_URL } from "../utils/apiConfig";
import { request } from "../utils/apiResponse";

export const uploadImage = async (maSanPham, file) => {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("image", file);

  return await request(`${BASE_URL}/api/image/upload/${maSanPham}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
};
