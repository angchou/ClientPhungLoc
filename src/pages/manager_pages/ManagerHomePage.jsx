import React, { useState, useEffect } from "react";
import {
  Plus,
  Eye,
  EyeOff,
  Save,
  UserX,
  User,
  Users,
  ChevronDown,
} from "lucide-react";

import { useToast } from "../../contexts/ToastContext";

import {
  activateEmployee,
  createEmployee,
  deactivateEmployee,
  getEmployees,
  updateEmployee,
} from "../../services/employeeService";

export default function ManagerHomePage() {
  const { addToast } = useToast();

  const [employees, setEmployees] = useState([]);

  const [selectedEmp, setSelectedEmp] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const [formData, setFormData] = useState({
    tenNhanVien: "",
    taiKhoan: "",
    matKhau: "",
    ngayLamViec: "",
    roleId: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const fetchEmployee = async () => {
    const data = await getEmployees();
    setEmployees(data);
    console.log(data);
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    if (employees.length > 0 && !selectedEmp && !isCreating) {
      handleSelectEmp(employees[0]);
    }
  }, []);

  // Nạp dữ liệu vào form
  useEffect(() => {
    if (isCreating) {
      setFormData({
        tenNhanVien: "",
        taiKhoan: "",
        matKhau: "",
        roleId: "",
        ngayLamViec: new Date().toISOString().split("T")[0],
      });
    } else if (selectedEmp) {
      setFormData({ ...selectedEmp });
    }
    setShowPassword(false);
  }, [selectedEmp, isCreating]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectEmp = (emp) => {
    setIsCreating(false);
    setSelectedEmp(emp);
  };

  const handleAddNew = () => {
    setIsCreating(true);
    setSelectedEmp(null);
  };

  const handleSave = async () => {
    const payload = {
      tenNhanVien: formData.tenNhanVien,
      taiKhoan: formData.taiKhoan,
      matKhau: formData.matKhau,
      ngayLamViec: formData.ngayLamViec,
      roleId: formData.roleId,
      maChiNhanh: localStorage.getItem("maChiNhanh"),
    };
    if (isCreating) {
      const response = await createEmployee(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      fetchEmployee();
      addToast(response.message, "success");
    } else {
      const response = await updateEmployee(selectedEmp.maNhanVien, payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      fetchEmployee();
      addToast(response.message, "success");
    }
    setEmployees(null);
    setIsCreating(false);
  };

  const handleActivateEmployee = async () => {
    const response = await activateEmployee(selectedEmp.maNhanVien);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchEmployee();
    setSelectedEmp(null);
    addToast(response.message, "success");
  };

  const handleDeactivateEmployee = async () => {
    const response = await deactivateEmployee(selectedEmp.maNhanVien);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchEmployee();
    setSelectedEmp(null);
    addToast(response.message, "success");
  };

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      {/* ================= CỘT TRÁI: DANH SÁCH ================= */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-black text-[#2e946d]">
              Quản Lý Nhân Viên
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Danh sách nhân viên thuộc chi nhánh
            </p>
          </div>
          <button
            onClick={handleAddNew}
            className="bg-[#2e946d] flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm hover:bg-[#257a59] active:scale-95 transition-all"
          >
            <Plus size={20} /> Thêm nhân viên
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-50">
                    Mã nhân viên
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Họ và Tên
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-200">
                    Tài Khoản
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-200 text-center">
                    Trạng Thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees?.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-gray-400">
                      Chưa có tài khoản nhân viên nào
                    </td>
                  </tr>
                ) : (
                  employees?.map((emp) => {
                    const isSelected =
                      !isCreating && selectedEmp?.maNhanVien === emp.maNhanVien;
                    return (
                      <tr
                        key={emp.maNhanVien}
                        onClick={() => handleSelectEmp(emp)}
                        className={`cursor-pointer transition-colors ${isSelected ? "bg-[#2e946d]/10" : "hover:bg-gray-50"}`}
                      >
                        <td className="px-6 py-4">
                          <span
                            className={`text-sm font-semibold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                          >
                            {emp.maNhanVien}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-gray-800">
                            <span
                              className={`text-sm font-semibold ${isSelected ? "text-[#2e946d]" : ""}`}
                            >
                              {emp.tenNhanVien}
                            </span>
                          </div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            Vào làm: {emp.ngayLamViec}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-600">
                          {emp.taiKhoan}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div
                            className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold ${emp.trangThai === 1 ? "bg-green-100 text-green-700" : "bg-red-50 text-red-500"}`}
                          >
                            {emp.trangThai === 1 ? "Đang làm" : "Đã nghỉ"}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* ================= CỘT PHẢI: FORM NHẬP LIỆU ================= */}
      {!selectedEmp && !isCreating ? (
        <div className="w-[450px] bg-white border-l border-gray-200 flex flex-col items-center justify-center text-gray-400 shadow-xl z-20">
          <Users size={48} className="mb-4 text-gray-300" />
          <p>Chưa có dữ liệu</p>
        </div>
      ) : (
        <div
          // ĐÂY LÀ BÙA CHÚ CHỐNG LỖI ELECTRON:
          // Ép React vẽ lại toàn bộ Form mỗi khi đổi nhân viên hoặc bấm thêm mới
          key={isCreating ? "creating-new" : formData.maNhanVien}
          className="w-[450px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20"
        >
          <div className="p-5 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <User className="text-[#2e946d]" />
              {isCreating ? "Thêm nhân viên mới" : "Chi tiết nhân viên"}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mã Nhân Viên
              </label>
              <input
                type="text"
                name="maNhanVien"
                value={formData.maNhanVien || ""}
                readOnly
                className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 font-medium outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Họ và Tên <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tenNhanVien"
                value={formData.tenNhanVien || ""}
                onChange={handleInputChange}
                placeholder="Nhập tên nhân viên..."
                className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Tài khoản <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="taiKhoan"
                  value={formData.taiKhoan || ""}
                  onChange={handleInputChange}
                  placeholder="Ví dụ: an.nguyen"
                  className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Ngày vào làm <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="ngayLamViec"
                  value={formData.ngayLamViec || ""}
                  onChange={handleInputChange}
                  className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mật khẩu đăng nhập
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="matKhau"
                  value={formData.matKhau || ""}
                  onChange={handleInputChange}
                  placeholder="Nhập mật khẩu..."
                  className="w-full p-2.5 pr-12 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2e946d] transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* ================= PHẦN CHỌN ROLE (CUSTOM DROPDOWN) ================= */}
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Vị trí <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <div
                  onClick={() => {
                    setIsRoleDropdownOpen(!isRoleDropdownOpen);
                  }}
                  className={`w-full p-2.5 px-3 flex justify-between items-center border-2 border-gray-200 rounded-lg outline-none font-medium transition-colors bg-white cursor-pointer focus-within:border-[#2e946d] hover:border-gray-300`}
                >
                  <span
                    className={
                      formData?.roleId ? "text-gray-700" : "text-gray-400"
                    }
                  >
                    {formData?.roleId
                      ? [
                          {
                            roleId: "R0000000001",
                            roleName: "Nhân viên pha chế",
                          },
                          {
                            roleId: "R0000000002",
                            roleName: "Nhân viên quản lý kho",
                          },
                        ].find((r) => r.roleId === formData.roleId)?.roleName ||
                        "-- Chọn vai trò --"
                      : "-- Chọn vai trò --"}
                  </span>
                  <ChevronDown
                    className={`text-gray-400 transition-transform ${isRoleDropdownOpen ? "rotate-180" : ""}`}
                    size={18}
                  />
                </div>
              </div>

              {/* Dropdown List */}
              {isRoleDropdownOpen && (
                <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-48 overflow-y-auto">
                  {[
                    { roleId: "R0000000001", roleName: "Nhân viên pha chế" },
                    {
                      roleId: "R0000000002",
                      roleName: "Nhân viên quản lý kho",
                    },
                  ].map((r) => (
                    <div
                      key={r.roleId}
                      onClick={() => {
                        handleInputChange({
                          target: { name: "roleId", value: r.roleId },
                        });
                        setIsRoleDropdownOpen(false);
                      }}
                      className={`p-3 hover:bg-[#2e946d]/10 cursor-pointer border-b border-gray-50 last:border-0 transition-colors ${
                        formData?.roleId === r.roleId
                          ? "bg-[#2e946d]/5 text-[#2e946d]"
                          : "text-gray-800"
                      }`}
                    >
                      <div
                        className={`font-bold text-sm ${formData?.roleId === r.roleId ? "text-[#2e946d]" : "text-gray-800"}`}
                      >
                        {r.roleName}
                      </div>
                      <div className="text-sm">{r.roleId}</div>
                    </div>
                  ))}
                </div>
              )}

              {isRoleDropdownOpen && (
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsRoleDropdownOpen(false)}
                ></div>
              )}
            </div>
            {/* ================================================================= */}

            {!isCreating && (
              <div className="mt-2 p-4 rounded-lg bg-gray-50 border border-gray-100 flex justify-between items-center">
                <span className="text-sm font-semibold text-gray-600">
                  Trạng thái hiện tại:
                </span>
                <span
                  className={`px-3 py-1 rounded-md text-sm font-semibold ${formData.trangThai === 1 ? "bg-green-100 text-green-700" : "bg-red-50 text-red-600"}`}
                >
                  {formData.trangThai === 1 ? "Đang làm việc" : "Đã nghỉ việc"}
                </span>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0">
            {!isCreating && formData.trangThai === 1 && (
              <button
                onClick={handleDeactivateEmployee}
                className="py-3 px-4 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-semibold hover:bg-red-50 transition-colors"
              >
                <UserX size={18} /> Cho nghỉ việc
              </button>
            )}
            {!isCreating && formData.trangThai === 0 && (
              <button
                onClick={handleActivateEmployee}
                className="py-3 px-4 flex justify-center items-center gap-2 bg-white border-1 text-blue-500 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
              >
                <UserX size={18} /> Làm việc lại
              </button>
            )}
            <button
              onClick={handleSave}
              className={`py-3 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] transition-colors shadow-md shadow-[#2e946d]/20 ${isCreating ? "col-span-2" : ""}`}
            >
              <Save size={18} /> {isCreating ? "Tạo nhân viên" : "Lưu thay đổi"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
