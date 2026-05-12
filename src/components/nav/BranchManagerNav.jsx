import { NavLink, Link } from "react-router-dom";
import { User, LogOut } from "lucide-react";

import { logout } from "../../services/authService";

export default function ManagerNav() {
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

  return (
    <nav className="bg-white shadow-md px-6 py-3 flex items-center justify-between mb-5">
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
        <Link to={"/auth/login"}>
          <button
            onClick={logout}
            className="bg-gray-200 p-3 rounded-xl flex items-center justify-center cursor-pointer hover:bg-red-400 hover:text-white transition"
          >
            <LogOut size={20} />
          </button>
        </Link>
      </div>
    </nav>
  );
}
