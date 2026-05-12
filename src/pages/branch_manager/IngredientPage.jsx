import React, { useState, useEffect, use } from "react";
import {
  Plus,
  Save,
  Trash2,
  Package,
  Truck,
  Search,
  CheckCircle,
  XCircle,
  ChevronDown,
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
import Toast from "../../components/Toast";

export default function IngredientPage() {
  const { addToast } = useToast();

  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [selectedMat, setSelectedMat] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({});
  const [searchTermNcc, setSearchTermNcc] = useState("");
  const [isNccDropdownOpen, setIsNccDropdownOpen] = useState(false);

  // --- FETCH DATA ---
  const fetchSuppliers = async () => {
    const data = await getSuppliers();
    setSuppliers(data);
  };
  const fetchIngredients = async () => {
    const data = await getIngredients();
    setMaterials(data);
    if (data && data.length > 0 && !selectedMat) {
      setSelectedMat(data[0]);
    }
  };

  useEffect(() => {
    fetchSuppliers();
    fetchIngredients();
  }, []);

  useEffect(() => {
    if (isCreating) {
      setFormData({
        tenNguyenLieu: "",
        donVi: "",
        giaBan: 0,
        maNcc: "",
      });
      setSearchTermNcc("");
    } else if (selectedMat) {
      setFormData(selectedMat);
      const ncc = suppliers.find((s) => s.maNcc === selectedMat.maNcc);
      setSearchTermNcc(ncc ? ncc.tenNcc : "");
    }
  }, [selectedMat, isCreating, materials.length, suppliers]);

  // --- EVENT ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectNcc = (ncc) => {
    setFormData((prev) => ({ ...prev, maNcc: ncc.maNcc }));
    setSearchTermNcc(ncc.tenNcc);
    setIsNccDropdownOpen(false);
  };

  const handleSave = async () => {
    const payload = {
      tenNguyenLieu: formData.tenNguyenLieu,
      donVi: formData.donVi,
      giaBan: formData.giaBan,
      maNcc: formData.maNcc,
    };
    if (isCreating) {
      const response = await createIngredient(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      } else {
        fetchIngredients();
        setIsCreating(false);
        setSelectedMat(null);

        addToast(response.message, "success");
      }
    } else {
      const response = await updateIngredient(
        selectedMat.maNguyenLieu,
        payload,
      );
      if (!response.success) {
        addToast(response.message, "error");
        return;
      } else {
        fetchIngredients();
        setIsCreating(false);
        setSelectedMat(null);

        addToast(response.message, "success");
      }
    }
  };

  const handleDisable = async () => {
    const response = await disableIngredient(selectedMat.maNguyenLieu);
    fetchIngredients();
    setIsCreating(false);
    setSelectedMat(null);

    if (!response.success) {
      addToast(response.message, "error");
    } else {
      addToast(response.message, "success");
    }
  };

  const handleEnable = async () => {
    const response = await enableIngredient(selectedMat.maNguyenLieu);
    fetchIngredients();
    setIsCreating(false);
    setSelectedMat(null);

    if (!response.success) {
      addToast(response.message, "error");
    } else {
      addToast(response.message, "success");
    }
  };

  const filteredSuppliers = suppliers.filter(
    (s) =>
      s.tenNcc.toLowerCase().includes(searchTermNcc.toLowerCase()) ||
      s.maNcc.toLowerCase().includes(searchTermNcc.toLowerCase()),
  );

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      <div className="flex-1 flex flex-col border-r border-gray-50">
        <header className="bg-white px-6 py-4 flex justify-between items-center border-b border-gray-200 shadow-sm z-10">
          <div>
            <h1 className="text-2xl font-black text-[#2e946d]">
              Kho Nguyên Liệu
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Quản lý định giá và nguồn cung ứng
            </p>
          </div>
          <button
            onClick={() => {
              setIsCreating(true);
              setSelectedMat(null);
            }}
            className="bg-[#2e946d] flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#257a59] transition-all active:scale-95"
          >
            <Plus size={20} /> Thêm nguyên liệu
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-50">
                    Mã nguyên liệu
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-xl">
                    Tên nguyên liệu
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-xl">
                    Đơn vị
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right w-xl">
                    Giá / Đơn vị
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center w-100">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {materials.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-gray-400">
                      Chưa có nguyên liệu nào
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
                            className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-800"}`}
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
                          <div
                            className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                              m.trangThai === 1
                                ? "bg-green-100 text-green-700"
                                : "bg-red-50 text-red-500"
                            }`}
                          >
                            {m.trangThai === 1
                              ? "Đang sử dụng"
                              : "Ngừng sử dụng"}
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

      {/* CỘT PHẢI: CHI TIẾT & FORM */}
      <div
        className={`
          w-[420px] bg-white flex flex-col shadow-2xl z-20
          ${selectedMat || isCreating ? "visisble" : "invisible"}
        `}
      >
        <div className="p-5 border-b border-gray-200 bg-gray-50 shrink-0">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Package className="text-[#2e946d]" />
            {isCreating ? "Thêm mới nguyên liệu" : "Chi tiết nguyên liệu"}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
          {/* Thông tin thêm & Trạng thái */}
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

          {/* Tên Nguyên Liệu */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Tên nguyên liệu <span className="text-red-500">*</span>
            </label>
            <input
              disabled={selectedMat?.trangThai == 0}
              type="text"
              name="tenNguyenLieu"
              value={formData.tenNguyenLieu || ""}
              onChange={handleInputChange}
              className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none transition-all"
              placeholder="Ví dụ: Sữa đặc có đường"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Đơn vị */}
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
                Giá / Đơn vị (đồng) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="giaBan"
                value={
                  formData?.giaBan
                    ? formData.giaBan.toLocaleString("vi-VN")
                    : ""
                }
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/\D/g, "");
                  setFormData((prev) => ({
                    ...prev,
                    giaBan: rawValue ? parseInt(rawValue, 10) : 0,
                  }));
                }}
                className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none"
                placeholder="Giá nhập"
              />
            </div>
          </div>

          {/* NHÀ CUNG CẤP (Searchable Dropdown) */}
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
                placeholder="Tìm tên hoặc mã nhà cung cấp"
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

            {/* Dropdown List */}
            {isNccDropdownOpen && (
              <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-100 overflow-y-auto">
                {filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map((s) => (
                    <div
                      key={s.maNcc}
                      onClick={() => handleSelectNcc(s)}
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
                    Không tìm thấy nhà cung cấp nào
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

        {/* CÁC NÚT THAO TÁC */}
        <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button
            onClick={handleSave}
            className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] active:scale-95 transition-all shadow-md shadow-[#2e946d]/20 ${isCreating ? "col-span-2" : ""}`}
          >
            <Save size={18} /> {isCreating ? "Xác nhận thêm" : "Lưu thay đổi"}
          </button>

          {!isCreating && formData?.trangThai === 1 && (
            <button
              onClick={handleDisable}
              className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-semibold hover:bg-red-50 active:scale-95 transition-all"
            >
              <Trash2 size={18} /> Ngừng sử dụng
            </button>
          )}

          {!isCreating && formData?.trangThai === 0 && (
            <button
              onClick={handleEnable}
              className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-1 border-blue-500 text-blue-500 rounded-xl font-semibold hover:bg-blue-50 active:scale-95 transition-all"
            >
              <Trash2 size={18} /> Sử dụng
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
