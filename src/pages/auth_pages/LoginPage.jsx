import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import { useToast } from "../../contexts/ToastContext";

import { loginService } from "../../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    taiKhoan: "",
    matKhau: "",
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    const payload = {
      taiKhoan: form.taiKhoan,
      matKhau: form.matKhau,
    };
    const response = await loginService(payload);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    const role = localStorage.getItem("role");
    if (role === "region_manager") {
      navigate("/branch_manager/home");
    } else if (role === "manager") {
      navigate("/manager/home");
    } else if (role === "cashier") {
      navigate("/cashier/home");
    } else if (role === "warehouse") {
      navigate("/warehouse/home");
    }
    addToast("Đăng nhập thành công!", "success");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-5">
      <div className="bg-white p-8 shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-10">CAFE PHỤNG LỘC</h2>

        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            <label className="block mb-1 text-sm font-medium">
              Tên đăng nhập
            </label>
            <input
              type="text"
              name="taiKhoan"
              value={form.taiKhoan}
              onChange={(e) =>
                setForm({ ...form, [e.target.name]: e.target.value })
              }
              placeholder="Tên tài khoản"
              className="w-full px-4 py-2 border-b-1 outline-none"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Mật khẩu</label>
            <input
              type="password"
              name="matKhau"
              value={form.matKhau}
              onChange={(e) =>
                setForm({ ...form, [e.target.name]: e.target.value })
              }
              placeholder="Nhập mật khẩu"
              className="w-full px-4 py-2 border-b-1 outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full mt-2 bg-[#2e946d] text-white py-2 hover:bg-[#257858] transition"
          >
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
}
