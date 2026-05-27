import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  Save,
  Ban,
  RefreshCcw,
  Image as ImageIcon,
  Upload,
  Coffee,
  Tag,
  Trash2,
  Layers,
  ChevronDown,
} from "lucide-react";

import { useToast } from "../../contexts/ToastContext";

import {
  createProductType,
  getProductTypes,
  updateProductType,
  deleteProductType,
  createProduct,
  updateProduct,
  disableProduct,
  enableProduct,
  getEnabledProducts,
  getDisabledProducts,
} from "../../services/productService";
import { uploadImage } from "../../services/imageService";
import { BASE_URL } from "../../utils/apiConfig";

export default function ProductPage() {
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);

  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);

  // --- STATES ---
  const [activeTab, setActiveTab] = useState(1); // 1: Đang bán, 0: Ngừng bán, 2: Loại sản phẩm
  const [selectedItem, setSelectedItem] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState(null);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [showDisableConfirm, setShowDisableConfirm] = useState(false);
  const [showEnableConfirm, setShowEnableConfirm] = useState(false);

  const selectedCategory = categories.find(
    (c) => c.maLoai === formData?.maLoai,
  );

  const fetchProductType = async () => {
    const data = await getProductTypes();
    setCategories(data);
  };
  const fetchEnabledProduct = async () => {
    const data = await getEnabledProducts();
    setProducts(data);
  };
  const fetchDisabledProduct = async () => {
    const data = await getDisabledProducts();
    setProducts(data);
  };

  useEffect(() => {
    fetchProductType();
    fetchEnabledProduct();
  }, []);

  // --- HANDLERS ĐIỀU HƯỚNG GIAO DIỆN (Thay thế hoàn toàn cho useEffect cũ) ---
  const handleTabChange = async (tabIndex) => {
    setActiveTab(tabIndex);
    setIsCreating(false);
    setSelectedItem(null);
    setFormData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      setFile(null);
    }
    if (tabIndex == 1) {
      await fetchEnabledProduct();
    } else if (tabIndex == 0) {
      await fetchDisabledProduct();
    } else if (tabIndex == 2) {
      await fetchProductType();
    }
  };

  const handleSelectItem = (item) => {
    setIsCreating(false);
    setSelectedItem(item);
    setFormData(item);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddNew = () => {
    setIsCreating(true);
    setSelectedItem(null);
    if (activeTab === 2) {
      setFormData({
        tenLoai: "",
      });
    } else {
      setFormData({
        tenSanPham: "",
        moTa: "",
        maLoai: categories.length > 0 ? categories[0].maLoai : "",
        giaBan: 0,
        hinhAnh: "",
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- HANDLERS XỬ LÝ NHẬP LIỆU ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.size > 5 * 1024 * 1024) {
      addToast("Dung lượng ảnh quá lớn! Tối đa 5MB", "error");
      return;
    }

    // 1. Lưu file vào state để tí nữa gửi API (Multipart)
    setFile(selectedFile);

    // 2. Tạo URL tạm để hiển thị preview (Xịn hơn Base64)
    const previewUrl = URL.createObjectURL(selectedFile);

    // Dọn dẹp URL cũ nếu có để tránh rò rỉ bộ nhớ
    if (formData.hinhAnh && formData.hinhAnh.startsWith("blob:")) {
      URL.revokeObjectURL(formData.hinhAnh);
    }

    setFormData((prev) => ({ ...prev, hinhAnh: previewUrl }));
  };

  // --- HANDLERS CHO SẢN PHẨM (TAB 1 & 0) ---
  const handleSaveProduct = async () => {
    const payload = {
      tenSanPham: formData.tenSanPham,
      moTa: formData.moTa,
      maLoai: selectedCategory.maLoai,
      giaBan: Number(formData.giaBan),
    };
    if (isCreating) {
      const response = await createProduct(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      } else {
        if (file) {
          const res = await uploadImage(data, file);
          if (!res) {
            addToast("Tải ảnh bìa sản phẩm thất bại!", "error");
          }
        }
        if (activeTab == 0) {
          fetchDisabledProduct();
        }
        setIsCreating(false);
        setSelectedItem(null);
        addToast(response.message, "success");
      }
    } else {
      const response = await updateProduct(selectedItem.maSanPham, payload);
      if (!response.success && !file) {
        addToast(response.message, "error");
        return;
      } else {
        if (file) {
          const res = await uploadImage(selectedItem.maSanPham, file);
          if (!res) {
            addToast("Cập nhật ảnh bìa sản phẩm thất bại!", "error");
          }
        }
        if (activeTab === 1) {
          fetchEnabledProduct();
        } else {
          fetchDisabledProduct();
        }
        setIsCreating(false);
        setSelectedItem(null);
        addToast("Cập nhật sản phẩm thành công!", "success");
      }
    }
    setFile(null);
  };

  const handleEnableProduct = async () => {
    const response = await enableProduct(selectedItem.maSanPham);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchDisabledProduct();
    setSelectedItem(null);
    setFile(null);
    setShowEnableConfirm(false);

    addToast(response.message, "success");
  };

  const handleDisableProduct = async () => {
    const response = await disableProduct(selectedItem.maSanPham);
    if (!response) {
      addToast(response.message, "error");
      return;
    }
    fetchEnabledProduct();
    setSelectedItem(null);
    setFile(null);
    setShowDisableConfirm(false);

    addToast(response.message, "success");
  };

  const handleSaveCategory = async () => {
    const payload = {
      tenLoai: formData.tenLoai,
    };
    if (isCreating) {
      const response = await createProductType(payload);
      if (!response.success) {
        addToast(response.message, "error");
        return;
      } else {
        setIsCreating(false);
        setSelectedItem(null);
        fetchProductType();

        addToast(response.message, "success");
      }
    } else {
      const response = await updateProductType(selectedItem.maLoai, payload);
      if (!response) {
        addToast(response.message, "error");
        return;
      } else {
        setIsCreating(false);
        fetchProductType();

        addToast(response.message, "success");
      }
    }
  };

  const handleDeleteCategory = async () => {
    const response = await deleteProductType(selectedItem.maLoai);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    } else {
      fetchProductType();
      setSelectedItem(null);
      addToast(response.message, "success");
    }
  };

  // Lọc sản phẩm theo Tab hiện tại
  const filteredProducts = products.filter((p) => p.trangThai === activeTab);

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      <div className="flex-1 flex flex-col border-r border-gray-50">
        <header className="bg-white px-6 pt-4 flex flex-col justify-between  border-b border-gray-200 shadow-sm z-10">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-black text-[#2e946d]">
                Quản Lý Sản Phẩm
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Quản lý sản phẩm, danh mục và giá bán
              </p>
            </div>
            <button
              onClick={handleAddNew}
              className="bg-[#2e946d] flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-[#257a59] transition-all active:scale-95"
            >
              <Plus size={20} /> Thêm{" "}
              {activeTab === 2 ? "Loại mới" : "Sản phẩm"}
            </button>
          </div>

          <div className="flex gap-6 mt-2">
            <button
              onClick={() => handleTabChange(1)}
              className={`pb-3 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${activeTab === 1 ? "border-[#2e946d] text-[#2e946d]" : "border-transparent text-gray-400 hover:text-gray-600"}`}
            >
              <Coffee size={18} /> Đang bán
              <span className="w-[10px]">
                {activeTab === 1 ? `(${products.length})` : ""}
              </span>
            </button>
            <button
              onClick={() => handleTabChange(0)}
              className={`pb-3 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${activeTab === 0 ? "border-red-500 text-red-500" : "border-transparent text-gray-400 hover:text-gray-600"}`}
            >
              <Ban size={18} /> Ngừng bán
              <span className="w-[10px]">
                {activeTab === 0 ? `(${products.length})` : ""}
              </span>
            </button>
            <button
              onClick={() => handleTabChange(2)}
              className={`pb-3 px-2 font-bold transition-all border-b-2 flex items-center gap-2 ${activeTab === 2 ? "border-blue-500 text-blue-500" : "border-transparent text-gray-400 hover:text-gray-600"}`}
            >
              <Layers size={18} /> Loại sản phẩm ({categories.length})
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto no-scrollbar p-6">
          {/* HIỂN THỊ DANH SÁCH SẢN PHẨM (Tab 1 & 0) */}
          {activeTab !== 2 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.length === 0 ? (
                <div className="col-span-full text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
                  <Coffee size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-400 font-medium">
                    Chưa có sản phẩm nào trong mục này
                  </p>
                </div>
              ) : (
                products.map((p) => {
                  const isSelected =
                    !isCreating && selectedItem?.maSanPham === p.maSanPham;
                  const categoryName =
                    categories.find((c) => c.maLoai === p.maLoai)?.tenLoai ||
                    "Khác";
                  return (
                    <div
                      key={p.maSanPham}
                      onClick={() => handleSelectItem(p)}
                      className={`bg-white rounded-xl border-2 p-4 cursor-pointer transition-all ${isSelected ? "border-[#2e946d] shadow-md" : "border-gray-100 shadow-sm hover:border-gray-300"}`}
                    >
                      <div className="flex gap-4 items-center">
                        <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200">
                          {p.hinhAnh ? (
                            <img
                              src={`${BASE_URL}${p.hinhAnh}`}
                              alt={p.tenSanPham}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-gray-300 m-auto mt-4" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-0.5">
                            <div className="text-[10px] font-bold text-gray-400 uppercase">
                              {categoryName}
                            </div>
                            <div className="text-sm font-bold text-[#2e946d]">
                              {p.giaBan?.toLocaleString("vi-VN")}đ
                            </div>
                          </div>
                          <h3
                            className="text-sm font-bold text-gray-800 truncate"
                            title={p.tenSanPham}
                          >
                            {p.tenSanPham}
                          </h3>
                          <h3
                            className="text-sm font-semibold text-gray-800 truncate"
                            title={p.maSanPham}
                          >
                            {p.maSanPham}
                          </h3>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* HIỂN THỊ DANH SÁCH LOẠI SẢN PHẨM (Tab 2) */}
          {activeTab === 2 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-50">
                      Mã Loại
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">
                      Tên Loại Sản Phẩm
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-100">
                      Số Sản Phẩm
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.length === 0 ? (
                    <tr>
                      <td
                        colSpan="3"
                        className="text-center py-8 text-gray-400"
                      >
                        Chưa có loại sản phẩm nào
                      </td>
                    </tr>
                  ) : (
                    categories.map((c) => {
                      const isSelected =
                        !isCreating && selectedItem?.maLoai === c.maLoai;
                      return (
                        <tr
                          key={c.maLoai}
                          onClick={() => handleSelectItem(c)}
                          className={`cursor-pointer transition-colors ${isSelected ? "bg-blue-50" : "hover:bg-gray-50"}`}
                        >
                          <td className="px-6 py-4">
                            <span
                              className={`text-sm font-bold ${isSelected ? "text-blue-500" : "text-gray-500"}`}
                            >
                              {c.maLoai}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`text-sm font-bold ${isSelected ? "text-blue-500" : "text-gray-800"}`}
                            >
                              {c.tenLoai}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-medium text-sm text-gray-600">
                            {c.soLuong} món
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      <div
        className={`
        w-[420px] bg-white flex flex-col shadow-2xl z-20
        ${isCreating || selectedItem ? "visible" : "invisible"}
        `}
      >
        <div className="p-5 border-b border-gray-200 bg-gray-50 shrink-0">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            {activeTab === 2 ? (
              <Layers className="text-blue-500" />
            ) : (
              <Coffee
                className={activeTab === 1 ? "text-[#2e946d]" : "text-red-500"}
              />
            )}
            {isCreating
              ? activeTab === 2
                ? "Thêm Loại Sản Phẩm"
                : "Thêm Sản Phẩm Mới"
              : activeTab === 2
                ? "Chi Tiết Loại SP"
                : activeTab === 1
                  ? "Chi Tiết Sản Phẩm"
                  : "Sản Phẩm Đã Ngừng Bán"}
          </h2>
        </div>

        {formData ? (
          <>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 relative">
              {activeTab === 2 && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Mã Loại sản phẩm
                    </label>
                    <input
                      type="text"
                      value={formData?.maLoai || ""}
                      readOnly
                      className="w-full p-2.5 bg-gray-100 border border-gray-200 rounded-lg text-gray-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Tên Loại sản phẩm <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="tenLoai"
                      value={formData?.tenLoai || ""}
                      onChange={handleInputChange}
                      className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none font-semibold text-gray-800"
                      placeholder="Tên loại sản phẩm"
                    />
                  </div>
                </>
              )}

              {/* ================= FORM CHO SẢN PHẨM (TAB 1 & 0) ================= */}
              {activeTab !== 2 && (
                <>
                  <div>
                    <div className="mb-5">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Mã sản phẩm
                      </label>
                      <input
                        type="text"
                        value={formData.maSanPham || ""}
                        readOnly
                        className={`w-full p-2.5 border border-gray-200 rounded-lg font-medium outline-none bg-gray-100 text-gray-500`}
                      />
                    </div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Tên sản phẩm <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="tenSanPham"
                      value={formData?.tenSanPham || ""}
                      onChange={handleInputChange}
                      className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none font-semibold text-gray-800"
                      placeholder="Nhập tên sản phẩm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Chọn Danh Mục (Custom Dropdown - No Search) */}
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Loại sản phẩm <span className="text-red-500">*</span>
                      </label>

                      {/* Nút bấm để mở dropdown */}
                      <div className="relative">
                        <div
                          onClick={() => {
                            setIsCategoryDropdownOpen(!isCategoryDropdownOpen);
                          }}
                          className={`w-full p-2.5 px-3 flex justify-between items-center border-2 border-gray-200 rounded-lg outline-none font-medium transition-colors bg-white cursor-pointer focus-within:border-[#2e946d] hover:border-gray-300"
                          `}
                        >
                          <span
                            className={
                              formData?.maLoai
                                ? "text-gray-700"
                                : "text-gray-400"
                            }
                          >
                            {selectedCategory
                              ? selectedCategory.tenLoai
                              : "-- Chọn loại --"}
                          </span>
                          <ChevronDown
                            className={`text-gray-400 transition-transform ${isCategoryDropdownOpen ? "rotate-180" : ""}`}
                            size={18}
                          />
                        </div>
                      </div>

                      {/* Dropdown List */}
                      {isCategoryDropdownOpen && (
                        <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-30 max-h-48 overflow-y-auto">
                          {categories.length > 0 ? (
                            categories.map((c) => (
                              <div
                                key={c.maLoai}
                                onClick={() => {
                                  // Fake event để tái sử dụng hàm handleInputChange cũ của bạn
                                  handleInputChange({
                                    target: { name: "maLoai", value: c.maLoai },
                                  });
                                  setIsCategoryDropdownOpen(false);
                                }}
                                className={`p-3 hover:bg-[#2e946d]/10 cursor-pointer border-b border-gray-50 last:border-0 transition-colors ${
                                  formData?.maLoai === c.maLoai
                                    ? "bg-[#2e946d]/5 text-[#2e946d]"
                                    : "text-gray-800"
                                }`}
                              >
                                <div
                                  className={`font-bold text-sm ${formData?.maLoai === c.maLoai ? "text-[#2e946d]" : "text-gray-800"}`}
                                >
                                  {c.tenLoai}
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-3 text-sm text-gray-400 italic text-center">
                              Không có dữ liệu
                            </div>
                          )}
                        </div>
                      )}

                      {/* Overlay ẩn để click ra ngoài thì đóng dropdown */}
                      {isCategoryDropdownOpen && (
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setIsCategoryDropdownOpen(false)}
                        ></div>
                      )}
                    </div>

                    {/* Giá Bán (Có format dấu chấm) */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Giá cơ bản (VNĐ) <span className="text-red-500">*</span>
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
                        className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none font-bold text-[#2e946d]"
                        placeholder="35.000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Mô tả sản phẩm
                    </label>
                    <textarea
                      type="text"
                      name="moTa"
                      value={formData?.moTa || ""}
                      onChange={handleInputChange}
                      className="w-full p-2.5 border-2 border-gray-200 rounded-lg focus:border-[#2e946d] outline-none font-semibold text-gray-800"
                      placeholder="Nhập mô tả"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Hình ảnh (tối đa 5MB)
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 relative">
                        {file ? (
                          <img
                            src={formData.hinhAnh}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="text-gray-300 w-8 h-8" />
                        )}
                      </div>
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          ref={fileInputRef}
                          className="hidden"
                          id="upload-img"
                        />
                        <label
                          htmlFor="upload-img"
                          className={`inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer`}
                        >
                          <Upload size={16} /> Chọn ảnh mới
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* ================= NÚT THAO TÁC ================= */}
            <div className="p-5 border-t border-gray-200 bg-white grid grid-cols-2 gap-3 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
              {/* Tab 2: Loại sản phẩm */}
              {activeTab === 2 && (
                <>
                  {!isCreating && (
                    <button
                      onClick={handleDeleteCategory}
                      className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-bold hover:bg-red-50 active:scale-95 transition-all"
                    >
                      Xóa loại sản phẩm
                    </button>
                  )}
                  <button
                    onClick={handleSaveCategory}
                    className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 active:scale-95 transition-all shadow-md shadow-blue-500/20 ${isCreating ? "col-span-2" : ""}`}
                  >
                    <Save size={18} />{" "}
                    {isCreating ? "Lưu loại mới" : "Lưu thay đổi"}
                  </button>
                </>
              )}

              {/* Tab 1: Đang bán */}
              {activeTab === 1 && (
                <>
                  <button
                    onClick={handleSaveProduct}
                    className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] active:scale-95 transition-all shadow-md shadow-[#2e946d]/20 ${isCreating ? "col-span-2" : ""}`}
                  >
                    <Save size={18} />{" "}
                    {isCreating ? "Xác nhận tạo" : "Lưu thay đổi"}
                  </button>
                  {!isCreating && (
                    <button
                      onClick={() => setShowDisableConfirm(true)}
                      className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-bold hover:bg-red-50 active:scale-95 transition-all"
                    >
                      <Ban size={18} /> Ngừng bán
                    </button>
                  )}
                </>
              )}

              {/* Tab 0: Ngừng bán */}
              {activeTab === 0 && (
                <>
                  <button
                    onClick={handleSaveProduct}
                    className={`py-3.5 px-4 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-bold hover:bg-[#257a59] active:scale-95 transition-all shadow-md shadow-[#2e946d]/20 ${isCreating ? "col-span-2" : ""}`}
                  >
                    <Save size={18} />{" "}
                    {isCreating ? "Xác nhận tạo" : "Lưu thay đổi"}
                  </button>
                  {!isCreating && (
                    <button
                      onClick={() => setShowEnableConfirm(true)}
                      className="py-3.5 px-4 flex justify-center items-center gap-2 bg-white border-2 border-blue-500 text-blue-500 rounded-xl font-bold hover:bg-blue-50 active:scale-95 transition-all"
                    >
                      <RefreshCcw size={18} /> Mở bán
                    </button>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
            <Tag size={48} className="mb-4 text-gray-300" />
            <p>Chọn một mục bên trái để xem chi tiết</p>
          </div>
        )}
      </div>
      {showDisableConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-4 shadow-xl max-w-sm w-full mx-4 transform transition-all scale-100">
            <h3 className="text-xl text-[#2e946d] font-bold mb-2">
              Xác nhận ngừng bán sản phẩm
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn yêu cầu ngừng bán sản phẩm?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleDisableProduct}
                className="px-4 py-2 rounded-sm bg-[#bd3f3a] text-white hover:bg-[#ab3430] font-medium transition cursor-pointer"
              >
                Xác nhận
              </button>
              <button
                onClick={() => setShowDisableConfirm(false)}
                className="px-4 py-2 rounded-sm border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium transition cursor-pointer"
              >
                Hủy thao tác
              </button>
            </div>
          </div>
        </div>
      )}
      {showEnableConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-4 shadow-xl max-w-sm w-full mx-4 transform transition-all scale-100">
            <h3 className="text-xl text-[#2e946d] font-bold mb-2">
              Xác nhận mở bán sản phẩm
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn bắt đầu mở bán sản phẩm này?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleEnableProduct}
                className="px-4 py-2 rounded-sm bg-[#bd3f3a] text-white hover:bg-[#ab3430] font-medium transition cursor-pointer"
              >
                Xác nhận
              </button>
              <button
                onClick={() => setShowEnableConfirm(false)}
                className="px-4 py-2 rounded-sm border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium transition cursor-pointer"
              >
                Hủy thao tác
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
