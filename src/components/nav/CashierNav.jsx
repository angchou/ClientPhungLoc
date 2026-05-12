import { NavLink, Link } from "react-router-dom";
import { User, LogOut } from "lucide-react";

import { logout } from "../../services/authService";
import { useState, useEffect } from "react";

export default function LearnerNavigationBar() {
  const items = [];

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
                  ? "border-blue-500 text-blue-500"
                  : "border-transparent hover:border-blue-400"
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
