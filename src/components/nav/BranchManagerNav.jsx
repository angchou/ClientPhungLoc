import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";

import { logout } from "../../services/authService";

export default function ManagerNav() {
  const navigate = useNavigate();

  const items = [
    {
      id: "chiNhanh",
      label: "Quản lý chi nhánh",
      path: "/branch_manager/home",
    },
    {
      id: "nhaCungCap",
      label: "Quản lý nhà cung cấp",
      path: "/branch_manager/supplier",
    },
    {
      id: "nguyenLieu",
      label: "Quản lý nguyên liệu",
      path: "/branch_manager/ingredient",
    },
    {
      id: "sanPham",
      label: "Quản lý sản phẩm",
      path: "/branch_manager/product",
    },
    {
      id: "congThuc",
      label: "Quản lý công thức",
      path: "/branch_manager/recipe",
    },
    {
      id: "baoCao",
      label: "Báo cáo doanh thu",
      path: "/branch_manager/report",
    },
  ];

  const [showConfirm, setShowConfirm] = useState(false);
  const handleConfirmLogout = () => {
    logout();
    setShowConfirm(false);
    navigate("/auth/login");
  };

  return (
    <>
      <nav className="bg-white shadow-md px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="font-black text-[#2e946d] text-xl flex items-center justify-center">
            PHỤNG LỘC COFFEE
          </div>
        </div>

        <div className="flex gap-6 text-gray-700 font-medium">
          {items.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `font-bold border-b-2 text-lg transition-all ${
                  isActive
                    ? "border-[#2e946d] text-[#2e946d]"
                    : "border-transparent hover:border-[#2e946d]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowConfirm(true)}
            className="bg-gray-200 p-3 rounded-xl flex items-center justify-center cursor-pointer hover:bg-red-400 hover:text-white transition"
          >
            <LogOut size={20} />
          </button>
        </div>
      </nav>
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-4 shadow-xl max-w-sm w-full mx-4 transform transition-all scale-100">
            <h3 className="text-xl text-[#2e946d] font-bold mb-2">
              Xác nhận đăng xuất
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn rời khỏi phiên làm việc này không?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleConfirmLogout}
                className="px-4 py-2 rounded-sm bg-[#bd3f3a] text-white hover:bg-[#ab3430] font-medium transition cursor-pointer"
              >
                Đăng xuất
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-sm border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium transition cursor-pointer"
              >
                Không, ở lại
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
