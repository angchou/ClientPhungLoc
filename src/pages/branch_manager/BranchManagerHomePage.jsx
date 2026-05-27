import React, { useState, useEffect } from "react";
import {
  Plus,
  Store,
  Save,
  MapPin,
  CalendarDays,
  Box,
  Users,
  ArrowLeft,
  KeySquare,
  UserCircle,
  Eye,
} from "lucide-react";

import { useToast } from "../../contexts/ToastContext";
import {
  getBranches,
  createBranch,
  openBranch,
  closeBranch,
  updateBranch,
} from "../../services/branchService";
import {
  createManager,
  getManagerOfBranch,
  activateEmployee,
  deactivateEmployee,
  updateEmployee,
} from "../../services/employeeService";

export default function BranchManagerHomePage() {
  const { addToast } = useToast();

  // ================= STATE CHI NHÁNH (GỐC) =================
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({});

  // ================= STATE QUẢN LÝ NHÂN VIÊN (MỚI) =================
  const [pageView, setPageView] = useState("branches"); // "branches" | "managers"
  const [managers, setManagers] = useState([]); // Dữ liệu giả lập danh sách nhân viên
  const [selectedManager, setSelectedManager] = useState(null);
  const [isCreatingManager, setIsCreatingManager] = useState(false);
  const [managerFormData, setManagerFormData] = useState({});

  // Fake API lưu trữ nhân viên theo mã chi nhánh để test UI
  const [mockDbManagers, setMockDbManagers] = useState({});

  // --- LOGIC CHI NHÁNH (GỐC) ---
  const fetchBranches = async () => {
    const res = await getBranches();
    setBranches(res);
    if (res && res.length > 0 && !selectedBranch) {
      setSelectedBranch(res[0]);
    }
  };
  const fetchManagers = async () => {
    const res = await getManagerOfBranch(selectedBranch?.maChiNhanh);
    setManagers(res);
    if (res && res.length > 0 && !selectedManager) {
      setSelectedManager(res[0]);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    if (isCreating) {
      setFormData({
        tenChiNhanh: "",
        diaChi: "",
        ngayHoatDong: new Date().toISOString().split("T")[0],
      });
    } else if (selectedBranch) {
      setFormData(selectedBranch);
    }
  }, [selectedBranch, isCreating]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const payload = {
      tenChiNhanh: formData.tenChiNhanh,
      diaChi: formData.diaChi,
      ngayHoatDong: formData.ngayHoatDong,
    };
    if (isCreating) {
      const response = await createBranch(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      fetchBranches();
      setIsCreating(false);
      setSelectedBranch(null);
      addToast(response.message, "success");
    } else {
      const response = await updateBranch(selectedBranch.maChiNhanh, payload);
      console.log(response);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      fetchBranches();
      setIsCreating(false);
      setSelectedBranch(null);
      addToast(response.message, "success");
    }
  };

  const handleCloseBranch = async () => {
    const response = await closeBranch(selectedBranch.maChiNhanh);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchBranches();
    setSelectedBranch(null);
    addToast(response.message, "success");
  };

  const handleOpenBranch = async () => {
    const response = await openBranch(selectedBranch.maChiNhanh);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchBranches();
    setSelectedBranch(null);
    addToast(response.message, "success");
  };

  // --- LOGIC QUẢN LÝ NHÂN VIÊN ---
  const handleOpenManagerPage = async () => {
    setPageView("managers");
    fetchManagers();
    setIsCreatingManager(false);
    setSelectedManager(null);
  };

  useEffect(() => {
    if (isCreatingManager) {
      setManagerFormData({
        tenNhanVien: "",
        taiKhoan: "",
        matKhau: "",
        ngayLamViec: new Date().toISOString().split("T")[0],
      });
    } else if (selectedManager) {
      setManagerFormData(selectedManager);
    }
  }, [selectedManager, isCreatingManager]);

  const handleManagerInputChange = (e) => {
    const { name, value } = e.target;
    setManagerFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveManager = async () => {
    const payload = {
      tenNhanVien: managerFormData.tenNhanVien,
      taiKhoan: managerFormData.taiKhoan,
      matKhau: managerFormData.matKhau,
      ngayLamViec: managerFormData.ngayLamViec,
      maChiNhanh: selectedBranch.maChiNhanh,
      roleId: "R0003",
    };
    if (isCreatingManager) {
      const response = await createManager(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      addToast("Tạo tài khoản quản lý thành công", "success");
      fetchManagers();
    } else {
      const response = await updateEmployee(
        selectedManager.maNhanVien,
        payload,
      );
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      addToast(response.message, "success");
      fetchManagers();
    }
    setIsCreatingManager(false);
    setSelectedManager(null);
  };

  const handleActivateEmployee = async () => {
    const response = await activateEmployee(selectedManager.maNhanVien);
    fetchManagers();
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    addToast(response.message, "success");
    setSelectedManager(null);
  };

  const handleDeactivateEmployee = async () => {
    const response = await deactivateEmployee(selectedManager.maNhanVien);
    fetchManagers();
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    addToast(response.message, "success");
    setSelectedManager(null);
  };

  // ================= VIEW 1: TRANG CHI NHÁNH (GỐC) =================
  if (pageView === "branches") {
    return (
      <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
        <div className="flex-1 flex flex-col">
          <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10 border-b border-gray-200">
            <div>
              <h1 className="text-2xl font-black text-[#2e946d]">
                Hệ Thống Chi Nhánh
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Quản lý thông tin và trạng thái các cửa hàng
              </p>
            </div>
            <button
              onClick={() => {
                setIsCreating(true);
                setSelectedBranch(null);
              }}
              className="bg-[#2e946d] flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm hover:bg-[#257a59] active:scale-95 transition-all"
            >
              <Plus size={20} /> Thêm chi nhánh
            </button>
          </header>

          <main className="flex-1 overflow-y-auto no-scrollbar p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-50">
                      Mã chi nhánh
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-xl">
                      Tên chi nhánh
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-xl">
                      Địa chỉ
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-50">
                      Trạng Thái
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {branches.length === 0 ? (
                    <tr>
                      <td
                        colSpan="4"
                        className="text-center py-8 text-gray-400"
                      >
                        Chưa có chi nhánh nào
                      </td>
                    </tr>
                  ) : (
                    branches.map((branch) => {
                      const isSelected =
                        !isCreating &&
                        selectedBranch?.maChiNhanh === branch.maChiNhanh;
                      return (
                        <tr
                          key={branch.maChiNhanh}
                          onClick={() => {
                            setIsCreating(false);
                            setSelectedBranch(branch);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? "bg-[#2e946d]/10" : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="px-6 py-4">
                            <span
                              className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                            >
                              {branch.maChiNhanh}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div
                              className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-800"}`}
                            >
                              {branch.tenChiNhanh}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-md inline-block">
                              {branch.diaChi}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div
                              className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                                branch.trangThai === 1
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-50 text-red-500"
                              }`}
                            >
                              {branch.trangThai === 1
                                ? "Hoạt động"
                                : "Đóng cửa"}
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

        <div
          className={`w-[420px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20 ${selectedBranch || isCreating ? "visible" : "invisible"}`}
        >
          <div className="p-5 border-b border-gray-200 bg-gray-50 shrink-0">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Store className="text-[#2e946d]" />
              {isCreating ? "Thêm Chi Nhánh Mới" : "Chi Tiết Chi Nhánh"}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mã Chi Nhánh
              </label>
              <input
                type="text"
                value={formData.maChiNhanh || ""}
                readOnly
                className={`w-full p-2.5 border border-gray-200 rounded-lg font-medium outline-none bg-gray-100 text-gray-500`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Tên Chi Nhánh <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tenChiNhanh"
                value={formData.tenChiNhanh || ""}
                onChange={handleInputChange}
                placeholder="Nhập tên chi nhánh"
                className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Địa chỉ chi tiết <span className="text-red-500">*</span>
              </label>
              <textarea
                name="diaChi"
                value={formData.diaChi || ""}
                onChange={handleInputChange}
                placeholder="Nhập địa chỉ đầy đủ"
                rows="3"
                className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors resize-none"
              ></textarea>
            </div>

            <div className="gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-1">
                  <CalendarDays size={16} className="text-[#2e946d]" /> Ngày mở
                  cửa <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="ngayHoatDong"
                  value={formData.ngayHoatDong || ""}
                  onChange={handleInputChange}
                  className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors"
                />
              </div>
            </div>

            {/* NÚT CHUYỂN SANG QUẢN LÝ NHÂN VIÊN */}
            {!isCreating && selectedBranch && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-xl flex flex-col items-center justify-center text-center gap-3">
                <Users className="text-blue-500 w-10 h-10" />
                <p className="text-sm text-blue-800 font-medium">
                  Quản lý các tài khoản nhân viên quản lý của chi nhánh{" "}
                  <span>
                    {selectedBranch.tenChiNhanh} - {selectedBranch.maChiNhanh}
                  </span>
                </p>
                <button
                  onClick={handleOpenManagerPage}
                  className="w-full py-2 flex justify-center items-center gap-2 bg-blue-500 text-white rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-sm"
                >
                  <Eye size={18} /> Xem nhân viên
                </button>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0">
            <button
              onClick={handleSave}
              className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] active:scale-95 transition-all shadow-md shadow-[#2e946d]/20 ${isCreating ? "col-span-2" : ""}`}
            >
              <Save size={18} /> {isCreating ? "Tạo chi nhánh" : "Lưu thay đổi"}
            </button>
            {!isCreating && formData.trangThai === 1 && (
              <button
                onClick={handleCloseBranch}
                className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border border-red-500 text-red-500 rounded-xl font-semibold hover:bg-red-50 active:scale-95 transition-all"
              >
                Đóng cửa
              </button>
            )}
            {!isCreating && formData.trangThai === 0 && (
              <button
                onClick={handleOpenBranch}
                className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border border-blue-500 text-blue-500 rounded-xl font-semibold hover:bg-blue-50 active:scale-95 transition-all"
              >
                Mở cửa chi nhánh
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ================= VIEW 2: TRANG QUẢN LÝ NHÂN VIÊN CHI NHÁNH =================
  if (pageView === "managers") {
    return (
      <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
        {/* CỘT TRÁI: DANH SÁCH NHÂN VIÊN */}
        <div className="flex-1 flex flex-col">
          <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setPageView("branches")}
                className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition-all"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-2xl font-black text-blue-600">
                  Tài Khoản Quản Lý
                </h1>
                <p className="text-sm font-semibold text-gray-500 mt-1 flex items-center gap-1">
                  <Store size={14} /> Chi nhánh:{" "}
                  <span className="text-gray-800">
                    {selectedBranch?.tenChiNhanh} - {selectedBranch?.maChiNhanh}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setIsCreatingManager(true);
                setSelectedManager(null);
              }}
              className="bg-blue-600 flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm hover:bg-blue-700 active:scale-95 transition-all"
            >
              <Plus size={20} /> Thêm tài khoản
            </button>
          </header>

          <main className="flex-1 overflow-y-auto p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-50">
                      Mã nhân viên
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Tên Nhân Viên
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Tài Khoản
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                      Ngày Làm Việc
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-50">
                      Trạng Thái
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {managers.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-6 py-8 text-center w-full text-gray-400 font-medium"
                      >
                        Chi nhánh này chưa có tài khoản quản lý nào.
                      </td>
                    </tr>
                  )}
                  {managers.map((manager) => {
                    const isSelected =
                      !isCreatingManager &&
                      selectedManager?.maNhanVien === manager.maNhanVien;
                    return (
                      <tr
                        key={manager.maNhanVien}
                        onClick={() => {
                          setIsCreatingManager(false);
                          setSelectedManager(manager);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-blue-50/50" : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div
                            className={`text-sm font-bold ${isSelected ? "text-blue-600" : "text-gray-800"}`}
                          >
                            {manager.maNhanVien}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div
                            className={`text-sm font-bold ${isSelected ? "text-blue-600" : "text-gray-800"}`}
                          >
                            {manager.tenNhanVien}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-gray-600 bg-gray-100 px-2 py-1 rounded-md inline-block">
                            {manager.taiKhoan}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-600 font-medium">
                            {manager.ngayLamViec}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div
                            className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                              manager.trangThai === 1
                                ? "bg-green-100 text-green-700"
                                : "bg-red-50 text-red-500"
                            }`}
                          >
                            {manager.trangThai === 1
                              ? "Đang làm việc"
                              : "Đã nghỉ việc"}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </main>
        </div>

        {/* CỘT PHẢI: FORM THÔNG TIN NHÂN VIÊN */}
        <div
          className={`w-[420px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20 ${selectedManager || isCreatingManager ? "visible" : "invisible"}`}
        >
          <div className="p-5 border-b border-gray-200 bg-gray-50 shrink-0">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <UserCircle className="text-blue-600" />
              {isCreatingManager
                ? "Thêm Tài Khoản Quản Lý Mới"
                : "Thông Tin Quản Lý"}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mã nhân viên
              </label>
              <input
                type="text"
                value={managerFormData.maNhanVien || ""}
                readOnly
                className={`w-full p-2.5 border border-gray-200 rounded-lg font-medium outline-none bg-gray-100 text-gray-500`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Tên nhân viên <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tenNhanVien"
                value={managerFormData.tenNhanVien || ""}
                onChange={handleManagerInputChange}
                placeholder="Nhập họ và tên"
                className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-blue-500 rounded-lg text-gray-800 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Tài khoản đăng nhập <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="taiKhoan"
                value={managerFormData.taiKhoan || ""}
                onChange={handleManagerInputChange}
                placeholder="Nhập tên tài khoản"
                className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-blue-500 rounded-lg text-gray-800 outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <KeySquare
                  size={18}
                  className={`transition absolute left-3 top-3 text-gray-400 mt-1 group-hover:text-blue-500`}
                />
                <input
                  type="text"
                  name="matKhau"
                  value={managerFormData.matKhau || ""}
                  onChange={handleManagerInputChange}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-10 p-2.5 bg-white border-2 border-gray-200 focus:border-blue-500 rounded-lg text-gray-800 outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-1">
                <CalendarDays size={16} className="text-blue-600" /> Ngày bắt
                đầu làm việc <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="ngayLamViec"
                value={managerFormData.ngayLamViec || ""}
                onChange={handleManagerInputChange}
                className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-blue-500 rounded-lg text-gray-800 outline-none transition-colors"
              />
            </div>

            {!isCreatingManager && (
              <div
                className={`mt-2 p-4 rounded-xl border flex justify-between items-center ${managerFormData.trangThai === 1 ? "bg-green-50 border-green-100" : "bg-gray-50 border-gray-200"}`}
              >
                <span className="text-sm font-semibold text-gray-700">
                  Tình trạng:
                </span>
                <span
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold border ${managerFormData.trangThai === 1 ? "border-green-200 text-green-700" : "border-gray-300 text-gray-600"}`}
                >
                  {managerFormData.trangThai === 1
                    ? "Đang làm việc"
                    : "Đã nghỉ việc"}
                </span>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0">
            <button
              onClick={handleSaveManager}
              className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-600/20 ${isCreatingManager ? "col-span-2" : ""}`}
            >
              <Save size={18} />{" "}
              {isCreatingManager ? "Tạo tài khoản" : "Cập nhật"}
            </button>

            {!isCreatingManager && managerFormData.trangThai === 1 && (
              <button
                onClick={handleDeactivateEmployee}
                className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border border-red-400 text-red-500 rounded-xl font-semibold hover:bg-red-50 active:scale-95 transition-all"
              >
                Nghỉ làm
              </button>
            )}

            {!isCreatingManager && managerFormData.trangThai === 0 && (
              <button
                onClick={handleActivateEmployee}
                className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border border-green-500 text-green-600 rounded-xl font-semibold hover:bg-green-50 active:scale-95 transition-all"
              >
                Đi làm lại
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
