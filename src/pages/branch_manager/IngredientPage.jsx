import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Save,
  Trash2,
  Package,
  Truck,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  ArrowDown01,
} from "lucide-react";

import {
  getIngredients,
  updateIngredient,
  createIngredient,
  disableIngredient,
  enableIngredient,
} from "../../services/ingredientService";
import { getSuppliers } from "../../services/supplierService";
import { useToast } from "../../contexts/ToastContext";

export default function IngredientPage() {
  const { addToast } = useToast();

  // --- UI & Data State ---
  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [totalPages, setTotalPages] = useState([]);
  const [totalItems, setTotalItems] = useState(0); // Tổng số bản ghi từ Server để tính paging
  const [selectedMat, setSelectedMat] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({});

  // --- UI Interaction State ---
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isNccDropdownOpen, setIsNccDropdownOpen] = useState(false);
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);
  const [showEnableConfirm, setShowEnableConfirm] = useState(false);
  const [searchTermNcc, setSearchTermNcc] = useState("");

  // --- Pagination & Filter State ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [filterCriteria, setFilterCriteria] = useState({
    trangThai: "all",
    giaNhoNhat: "",
    giaLonNhat: "",
    donVi: "all",
    nhaCungCap: "all",
  });

  const [appliedFilter, setAppliedFilter] = useState({ ...filterCriteria });

  // --- API Functions ---
  const fetchSuppliers = async () => {
    const data = await getSuppliers();
    setSuppliers(data || []);
  };

  const fetchIngredients = useCallback(async () => {
    const params = {
      page: currentPage,
      size: itemsPerPage,
      trangThai:
        appliedFilter.trangThai === "all" ? null : appliedFilter.trangThai,
      donVi: appliedFilter.donVi === "all" ? null : appliedFilter.donVi,
      maNcc:
        appliedFilter.nhaCungCap === "all" ? null : appliedFilter.nhaCungCap,
      giaMin: appliedFilter.giaNhoNhat || null,
      giaMax: appliedFilter.giaLonNhat || null,
    };

    const response = await getIngredients(params);

    if (response) {
      setMaterials(response.content || []);
      setTotalItems(response.totalElements || 0);
      setTotalPages(response.totalPages || 0);

      if (response.content?.length > 0 && !selectedMat && !isCreating) {
        setSelectedMat(response.content[0]);
      }
    }
  }, [currentPage, appliedFilter]);

  // --- Initial Fetch ---
  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    fetchIngredients();
  }, [fetchIngredients]);

  // --- Sync Form Data ---
  useEffect(() => {
    if (isCreating) {
      setFormData({ tenNguyenLieu: "", donVi: "", giaBan: 0, maNcc: "" });
      setSearchTermNcc("");
    } else if (selectedMat) {
      setFormData(selectedMat);
      const ncc = suppliers.find((s) => s.maNcc === selectedMat.maNcc);
      setSearchTermNcc(ncc ? ncc.tenNcc : "");
    }
  }, [selectedMat, isCreating, suppliers]);

  // --- Handlers ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilter = () => {
    setAppliedFilter(filterCriteria);
    setCurrentPage(1);
    setIsFilterOpen(false);
  };

  const handleResetFilter = () => {
    const resetValue = {
      trangThai: "all",
      giaNhoNhat: "",
      giaLonNhat: "",
      donVi: "all",
      nhaCungCap: "all",
    };
    setFilterCriteria(resetValue);
    setAppliedFilter(resetValue);
    setCurrentPage(1);
  };

  const handleSave = async () => {
    const payload = {
      tenNguyenLieu: formData.tenNguyenLieu,
      donVi: formData.donVi,
      giaBan: formData.giaBan,
      maNcc: formData.maNcc,
    };

    const action = isCreating
      ? createIngredient(payload)
      : updateIngredient(selectedMat.maNguyenLieu, payload);

    const response = await action;
    if (response.success) {
      addToast(response.message, "success");
      setIsCreating(false);
      setSelectedMat(null);
      fetchIngredients();
    } else {
      addToast(response.message, "error");
    }
  };

  const handleToggleStatus = async (type) => {
    const action =
      type === "disable"
        ? disableIngredient(selectedMat.maNguyenLieu)
        : enableIngredient(selectedMat.maNguyenLieu);

    const response = await action;
    if (response.success) {
      addToast(response.message, "success");
      setIsCreating(false);
      setSelectedMat(null);
      fetchIngredients();
    } else {
      addToast(response.message, "error");
    }
  };

  const filteredSuppliers = React.useMemo(() => {
    if (!searchTermNcc) return suppliers;

    const searchLower = searchTermNcc.toLowerCase();
    return suppliers.filter(
      (s) =>
        s.tenNcc.toLowerCase().includes(searchLower) ||
        s.maNcc.toLowerCase().includes(searchLower),
    );
  }, [suppliers, searchTermNcc]);

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      <div className="flex-1 flex flex-col border-r border-gray-50 overflow-hidden">
        <header className="bg-white px-6 py-4 flex justify-between items-center border-b border-gray-200 shadow-sm z-10">
          <div>
            <h1 className="text-2xl font-black text-[#2e946d]">
              Kho Nguyên Liệu
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Quản lý định giá và nguồn cung ứng
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`
                flex items-center gap-2 border-2 px-4 py-2.5 rounded-lg font-semibold hover:border-[#2e946d] hover:text-[#2e946d] transition-all
                ${isFilterOpen ? "border-[#2e946d] text-[#2e946d]" : "border-gray-200 bg-white text-gray-600"}
                `}
            >
              <Filter size={20} /> Bộ lọc
            </button>
            <button
              onClick={() => {
                setIsCreating(true);
                setSelectedMat(null);
              }}
              className="bg-[#2e946d] flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#257a59] transition-all active:scale-95"
            >
              <Plus size={20} /> Thêm nguyên liệu
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 relative">
          {/* FILTER DROPDOWN */}
          {isFilterOpen && (
            <div className="absolute top-4 right-6 w-120 bg-white border border-gray-200 shadow-2xl rounded-xl z-30 p-5 animate-in fade-in slide-in-from-top-2">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Filter size={16} /> Lọc danh sách
              </h3>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Trạng thái
                    </label>
                    <select
                      value={filterCriteria.trangThai}
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          trangThai: e.target.value,
                        })
                      }
                      className="w-full mt-1 p-2 border-2 border-gray-100 rounded-lg focus:border-[#2e946d] outline-none"
                    >
                      <option value="all">Tất cả</option>
                      <option value="1">Đang sử dụng</option>
                      <option value="0">Ngừng sử dụng</option>
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Đơn vị
                    </label>
                    <input
                      type="text"
                      value={
                        filterCriteria.donVi === "all"
                          ? ""
                          : filterCriteria.donVi
                      }
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          donVi: e.target.value || "all",
                        })
                      }
                      className="w-full mt-1 p-2 border-2 border-gray-100 rounded-lg outline-none focus:border-[#2e946d]"
                      placeholder="Tất cả"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">
                    Nhà cung cấp
                  </label>
                  <select
                    value={filterCriteria.nhaCungCap}
                    onChange={(e) =>
                      setFilterCriteria({
                        ...filterCriteria,
                        nhaCungCap: e.target.value,
                      })
                    }
                    className="w-full mt-1 p-2 border-2 border-gray-100 rounded-lg focus:border-[#2e946d] outline-none"
                  >
                    <option value="all">Tất cả</option>
                    {suppliers.map((s) => (
                      <option key={s.maNcc} value={s.maNcc}>
                        {s.maNcc} - {s.tenNcc}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Giá từ (đ)
                    </label>
                    <input
                      type="text"
                      value={
                        filterCriteria.giaNhoNhat
                          ? Number(filterCriteria.giaNhoNhat).toLocaleString(
                              "vi-VN",
                            )
                          : ""
                      }
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          giaNhoNhat: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      className="w-full mt-1 p-2 border-2 border-gray-100 rounded-lg outline-none focus:border-[#2e946d]"
                      placeholder="0 đ"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs font-bold text-gray-400 uppercase">
                      Đến giá (đ)
                    </label>
                    <input
                      type="text"
                      value={
                        filterCriteria.giaLonNhat
                          ? Number(filterCriteria.giaLonNhat).toLocaleString(
                              "vi-VN",
                            )
                          : ""
                      }
                      onChange={(e) =>
                        setFilterCriteria({
                          ...filterCriteria,
                          giaLonNhat: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      className="w-full mt-1 p-2 border-2 border-gray-100 rounded-lg outline-none focus:border-[#2e946d]"
                      placeholder="Vô hạn"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleApplyFilter}
                    className="flex-1 py-2 text-sm font-semibold bg-[#2e946d] text-white rounded-lg hover:bg-[#257a59] transition"
                  >
                    Áp dụng
                  </button>
                  <button
                    onClick={handleResetFilter}
                    className="flex-1 py-2 text-sm font-semibold border-2 border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition"
                  >
                    Xóa lọc
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm border-b border-gray-200 z-10">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-50">
                      Mã Nguyên liệu
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                      Tên nguyên liệu
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                      Đơn vị
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">
                      Giá / Đơn vị
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center w-40">
                      Trạng thái
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {materials.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-8 text-gray-400"
                      >
                        Không tìm thấy dữ liệu
                      </td>
                    </tr>
                  ) : (
                    materials.map((m) => {
                      const isSelected =
                        !isCreating &&
                        selectedMat?.maNguyenLieu === m.maNguyenLieu;
                      return (
                        <tr
                          key={m.maNguyenLieu}
                          onClick={() => {
                            setIsCreating(false);
                            setSelectedMat(m);
                          }}
                          className={`cursor-pointer transition-colors ${isSelected ? "bg-[#2e946d]/10" : "hover:bg-gray-50"}`}
                        >
                          <td className="px-6 py-4">
                            <span
                              className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                            >
                              {m.maNguyenLieu}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                            >
                              {m.tenNguyenLieu}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                            {m.donVi}
                          </td>
                          <td className="px-6 py-4 text-right font-bold text-sm text-[#2e946d]">
                            {m.giaBan.toLocaleString()}đ
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold ${m.trangThai === 1 ? "bg-green-100 text-green-700" : "bg-red-50 text-red-500"}`}
                            >
                              {m.trangThai === 1
                                ? "Đang sử dụng"
                                : "Ngừng sử dụng"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center shrink-0">
              <span className="text-sm text-gray-500 font-medium">
                Hiển thị{" "}
                <span className="text-gray-800">{materials.length}</span> /{" "}
                <span className="text-gray-800">{totalItems}</span> nguyên liệu
              </span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="flex items-center px-4 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-lg">
                  Trang {currentPage} / {totalPages || 1}
                </div>

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className="p-2 border border-gray-200 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* RIGHT SIDEBAR (DETAILS) */}
      <div
        className={`w-[420px] bg-white flex flex-col shadow-2xl z-20 ${selectedMat || isCreating ? "visible" : "invisible"}`}
      >
        <div className="p-5 border-b border-gray-200 bg-gray-50 shrink-0">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Package className="text-[#2e946d]" />
            {isCreating ? "Thêm mới nguyên liệu" : "Chi tiết nguyên liệu"}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
          {!isCreating && (
            <div className="mt-2 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-500 font-medium">
                  Mã nguyên liệu:
                </span>
                <span className="text-sm font-bold text-gray-700">
                  {formData.maNguyenLieu}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 font-medium">
                  Trạng thái:
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${formData?.trangThai === 1 ? "bg-green-100 text-green-700" : "bg-red-50 text-red-500"}`}
                >
                  {formData?.trangThai === 1
                    ? "Đang cung cấp"
                    : "Ngừng cung cấp"}
                </span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Tên nguyên liệu <span className="text-red-500">*</span>
            </label>
            <input
              disabled={selectedMat?.trangThai === 0}
              type="text"
              name="tenNguyenLieu"
              value={formData.tenNguyenLieu || ""}
              onChange={handleInputChange}
              className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none transition-all"
              placeholder="Ví dụ: Sữa đặc có đường"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Đơn vị <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="donVi"
                value={formData.donVi || ""}
                onChange={handleInputChange}
                className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none"
                placeholder="Lít, Kg, Túi"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Giá / Đơn vị (đ) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={
                  formData?.giaBan
                    ? formData.giaBan.toLocaleString("vi-VN")
                    : ""
                }
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    giaBan:
                      parseInt(e.target.value.replace(/\D/g, ""), 10) || 0,
                  }))
                }
                className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none"
                placeholder="Giá nhập"
              />
            </div>
          </div>

          <div className="relative">
            <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <Truck size={14} /> Nhà cung cấp{" "}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchTermNcc}
                onChange={(e) => {
                  setSearchTermNcc(e.target.value);
                  setIsNccDropdownOpen(true);
                }}
                onFocus={() => setIsNccDropdownOpen(true)}
                className="w-full p-2.5 pl-10 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none"
                placeholder="Tìm tên hoặc mã NCC"
              />
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <ChevronDown
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
            </div>

            {isNccDropdownOpen && (
              <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-60 overflow-y-auto scrollbar">
                {filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map((s) => (
                    <div
                      key={s.maNcc}
                      onClick={() => {
                        setFormData((p) => ({ ...p, maNcc: s.maNcc }));
                        setSearchTermNcc(s.tenNcc);
                        setIsNccDropdownOpen(false);
                      }}
                      className="p-3 hover:bg-[#2e946d]/10 cursor-pointer border-b border-gray-50 last:border-0"
                    >
                      <div className="font-bold text-sm text-gray-800">
                        {s.tenNcc}
                      </div>
                      <div className="text-xs text-gray-500">{s.maNcc}</div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 text-sm text-gray-400 italic text-center">
                    Không tìm thấy NCC
                  </div>
                )}
              </div>
            )}
            {isNccDropdownOpen && (
              <div
                className="fixed inset-0 z-20"
                onClick={() => setIsNccDropdownOpen(false)}
              ></div>
            )}
          </div>
        </div>

        <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button
            onClick={handleSave}
            className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] active:scale-95 transition-all shadow-md shadow-[#2e946d]/20 ${isCreating ? "col-span-2" : ""}`}
          >
            <Save size={18} /> {isCreating ? "Xác nhận thêm" : "Lưu thay đổi"}
          </button>
          {!isCreating &&
            (formData?.trangThai === 1 ? (
              <button
                onClick={() => handleToggleStatus("disable")}
                className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-semibold hover:bg-red-50 active:scale-95 transition-all"
              >
                <Trash2 size={18} /> Ngừng sử dụng
              </button>
            ) : (
              <button
                onClick={() => handleToggleStatus("enable")}
                className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-1 border-blue-500 text-blue-500 rounded-xl font-semibold hover:bg-blue-50 active:scale-95 transition-all"
              >
                <RefreshCw size={18} /> Sử dụng lại
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
