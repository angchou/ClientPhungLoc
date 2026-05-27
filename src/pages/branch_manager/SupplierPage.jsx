import React, { useState, useEffect } from "react";
import {
  Plus,
  Save,
  Trash2,
  ArrowLeft,
  Truck,
  Package,
  Eye,
  Store,
} from "lucide-react";

import {
  getSuppliers,
  createSupplier,
  deleteSupplier,
  updateSupplier,
} from "../../services/supplierService";
import { getIngredientsOfSupplier } from "../../services/ingredientService";

import { useToast } from "../../contexts/ToastContext";

export default function SupllierPage() {
  const { addToast } = useToast();

  const [suppliers, setSuppliers] = useState([]);
  const [materials, setMaterials] = useState([]);

  // --- STATES ---
  const [currentView, setCurrentView] = useState("SUPPLIER_LIST"); // 'SUPPLIER_LIST' hoặc 'MATERIAL_VIEW'
  const [selectedSupplier, setSelectedSupplier] = useState(suppliers[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({});

  const fetchSuppliers = async () => {
    const data = await getSuppliers();
    setSuppliers(data);
    if (data && data.length > 0 && !selectedSupplier) {
      setSelectedSupplier(data[0]);
    }
  };
  const fetchIngredients = async () => {
    const data = await getIngredientsOfSupplier(selectedSupplier.maNcc);
    setMaterials(data);
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    if (isCreating) {
      setFormData({
        tenNcc: "",
        sdt: "",
        diaChi: "",
      });
    } else if (selectedSupplier) {
      setFormData(selectedSupplier);
    }
  }, [selectedSupplier, isCreating, suppliers.length]);

  const handleViewIngredients = async () => {
    setCurrentView("MATERIAL_VIEW");
    fetchIngredients(selectedSupplier.maNcc);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    const payload = {
      tenNcc: formData.tenNcc,
      sdt: formData.sdt,
      diaChi: formData.diaChi,
    };
    if (isCreating) {
      const response = await createSupplier(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      }
      fetchSuppliers();
      setIsCreating(false);
      setSelectedSupplier(null);

      addToast(response.message, "success");
    } else {
      const response = await updateSupplier(selectedSupplier.maNcc, payload);
      if (!response.success) {
        addToast(response.message, "error");
      } else {
        fetchSuppliers();
        setIsCreating(false);
        setSelectedSupplier(null);
        addToast(response.message, "success");
      }
    }
  };

  const handleDelete = async () => {
    const response = await deleteSupplier(selectedSupplier.maNcc);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchSuppliers();
    setSelectedSupplier(null);
    addToast(response.message, "success");
  };

  if (currentView === "MATERIAL_VIEW") {
    return (
      <div className="flex flex-col w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView("SUPPLIER_LIST")}
              className="w-10 h-10 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full transition-all"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-black text-[#2e946d]">
                Nguyên Liệu Cung Cấp
              </h1>
              <p className="text-sm font-semibold text-gray-500 mt-1 flex items-center gap-1">
                <Truck size={14} /> Nhà cung cấp:{" "}
                <span className="text-gray-800">
                  {selectedSupplier?.tenNcc} - {selectedSupplier?.maNcc}
                </span>
              </p>
            </div>
          </div>
        </header>

        {/* Bảng danh sách nguyên liệu (Chỉ xem) */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden p-6">
          <div className="overflow-y-auto h-full">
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
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-xl">
                    Giá / Đơn vị
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-100">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {materials.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-10 text-gray-400">
                      Nhà cung cấp này chưa cung cấp nguyên liệu nào.
                    </td>
                  </tr>
                ) : (
                  materials.map((nl) => (
                    <tr
                      key={nl.maNguyenLieu}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-medium text-gray-500 text-sm">
                        {nl.maNguyenLieu}
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-800">
                        {nl.tenNguyenLieu}
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-600">
                        {nl.donVi}
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#2e946d]">
                        {nl.giaBan.toLocaleString("vi-VN")} đ
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold ${
                            nl.trangThai === 1
                              ? "bg-green-100 text-green-700"
                              : "bg-red-50 text-red-500"
                          }`}
                        >
                          {nl.trangThai === 1
                            ? "Đang cung cấp"
                            : "Ngừng cung cấp"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // =======================================================================
  // RENDER: VIEW 1 - QUẢN LÝ NHÀ CUNG CẤP (Layout Trái - Phải quen thuộc)
  // =======================================================================
  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      {/* CỘT TRÁI: DANH SÁCH NCC */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white px-6 py-4 flex justify-between items-center border-b border-gray-200 shadow-sm z-10">
          <div>
            <h1 className="text-2xl font-black text-[#2e946d]">
              Quản Lý Nhà Cung Cấp
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Danh sách nhà cung cấp cung ứng nguyên vật liệu
            </p>
          </div>
          <button
            onClick={() => {
              setIsCreating(true);
              setSelectedSupplier(null);
            }}
            className="bg-[#2e946d] flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm hover:bg-[#257a59] active:scale-95 transition-all"
          >
            <Plus size={20} /> Thêm Nhà cung cấp
          </button>
        </header>

        <main className="flex-1 overflow-y-auto no-scrollbar p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-50">
                    Mã nhà cung cấp
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-xl">
                    Tên nhà Cung Cấp
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-xl">
                    Địa chỉ
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-xl">
                    Số điện thoại
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {suppliers.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-8 text-gray-400">
                      Chưa có nhà cung cấp nào
                    </td>
                  </tr>
                ) : (
                  suppliers.map((sup) => {
                    const isSelected =
                      !isCreating && selectedSupplier?.maNcc === sup.maNcc;
                    return (
                      <tr
                        key={sup.maNcc}
                        onClick={() => {
                          setIsCreating(false);
                          setSelectedSupplier(sup);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#2e946d]/10" : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="px-6 py-4">
                          <span
                            className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                          >
                            {sup.maNcc}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-800"}`}
                          >
                            {sup.tenNcc}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span>{sup.diaChi}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span>{sup.sdt}</span>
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

      {/* CỘT PHẢI: FORM CHI TIẾT */}
      <div
        className={`
        w-[420px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20
        ${isCreating || selectedSupplier ? "visible" : "invisible"}
      `}
      >
        <div className="p-5 border-b border-gray-200 bg-gray-50 shrink-0">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Truck className="text-[#2e946d]" />
            {isCreating ? "Thêm Nhà Cung Cấp Mới" : "Chi Tiết nhà cung cấp"}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
          {/* Mã NCC */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Mã Nhà Cung Cấp
            </label>
            <input
              type="text"
              value={formData.maNcc || ""}
              readOnly
              className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 font-medium outline-none"
            />
          </div>

          {/* Tên NCC */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Tên Nhà Cung Cấp <span className="text-red-500">*</span>
            </label>
            <textarea
              name="tenNcc"
              value={formData.tenNcc || ""}
              onChange={handleInputChange}
              placeholder="Nhập tên nhà cung cấp"
              rows="2"
              className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors responseize-none"
            />
          </div>

          {/* SDT */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Số điện thoại liên lạc <span className="text-red-500">*</span>
            </label>
            <input
              name="sdt"
              value={formData.sdt || ""}
              onChange={handleInputChange}
              placeholder="Số điện thoại liên lạc nhà cung cấp"
              className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors responseize-none"
            />
          </div>

          {/* địa chỉ */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Địa chỉ nhà cung cấp <span className="text-red-500">*</span>
            </label>
            <textarea
              name="diaChi"
              value={formData.diaChi || ""}
              onChange={handleInputChange}
              placeholder="Nhập địa chỉ nhà cung cấp"
              rows="3"
              className="w-full p-2.5 bg-white border-2 border-gray-200 focus:border-[#2e946d] rounded-lg text-gray-800 outline-none transition-colors responseize-none"
            />
          </div>

          {/* Nút Xem Nguyên Liệu (Chỉ hiện khi đang xem chi tiết, ko hiện lúc tạo mới) */}
          {!isCreating && selectedSupplier && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-xl flex flex-col items-center justify-center text-center gap-3">
              <Package className="text-blue-500 w-10 h-10" />
              <p className="text-sm text-blue-800 font-medium">
                Xem danh sách các mặt hàng nguyên vật liệu mà nhà cung cấp này
                đang phân phối cho công ty.
              </p>
              <button
                onClick={handleViewIngredients}
                className="w-full py-2 flex justify-center items-center gap-2 bg-blue-500 text-white rounded-lg font-bold hover:bg-blue-600 transition-colors shadow-sm"
              >
                <Eye size={18} /> Xem nguyên liệu
              </button>
            </div>
          )}
        </div>

        {/* NÚT THAO TÁC CỦA FORM */}
        <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button
            onClick={handleSave}
            className={`py-3 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] active:scale-95 transition-all shadow-md shadow-[#2e946d]/20 ${
              isCreating || !selectedSupplier ? "col-span-2" : ""
            }`}
          >
            <Save size={18} /> {isCreating ? "Thêm mới" : "Lưu thay đổi"}
          </button>
          {!isCreating && selectedSupplier && (
            <button
              onClick={handleDelete}
              className="py-3 px-4 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-semibold hover:bg-red-50 active:scale-95 transition-all"
            >
              Xóa nhà cung cấp
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
