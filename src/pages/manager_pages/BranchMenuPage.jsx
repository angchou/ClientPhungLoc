import React, { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Trash2,
  Image as ImageIcon,
  Beaker,
  FileText,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useToast } from "../../contexts/ToastContext";

import { getEnabledProducts } from "../../services/productService";
import { getSizes, getRecipe } from "../../services/recipeService";
import {
  viewMenu,
  addProductToMenu,
  removeProductFromMenu,
} from "../../services/menuService";

import { BASE_URL } from "../../utils/apiConfig";

export default function BranchMenuPage() {
  const { addToast } = useToast();

  const [inMenuProducts, setInMenuProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [recipeData, setRecipeData] = useState([]);
  const [currentList, setCurrentList] = useState([]);

  // --- STATES ---
  const [recipe, setRecipe] = useState({
    maCongThuc: "",
    ngayTao: "",
  });
  const [activeTab, setActiveTab] = useState("IN_MENU"); // 'IN_MENU' hoặc 'NOT_IN_MENU'
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [isLoadingRecipe, setIsLoadingRecipe] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // --- FETCHING APIs ---
  const fetchMenu = async () => {
    const data = await viewMenu();
    setInMenuProducts(data);
  };
  const fetchEnableProducts = async () => {
    const data = await getEnabledProducts();
    setAllProducts(data);
  };
  const fetchSizes = async () => {
    const data = await getSizes();
    setSizes(data);
  };
  const fetchRecipe = async (size) => {
    const data = await getRecipe(selectedProduct.maSanPham, size.maKichCo);
    setRecipe({
      maCongThuc: data.maCongThuc,
      ngayTao: data.ngayTao,
      giaUpsize: data.giaUpsize,
    });
    setRecipeData(data.danhSachDinhMuc);
  };

  useEffect(() => {
    fetchMenu();
    fetchEnableProducts();
    fetchSizes();
  }, []);

  const notInMenuProducts = useMemo(() => {
    return allProducts.filter(
      (p) => !inMenuProducts.some((m) => m.maSanPham === p.maSanPham),
    );
  }, [allProducts, inMenuProducts]);

  useEffect(() => {
    if (activeTab === "IN_MENU") {
      setCurrentList(inMenuProducts);
    } else {
      setCurrentList(notInMenuProducts);
    }
  }, [activeTab, inMenuProducts, notInMenuProducts]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedProduct(null);
    setSelectedSize(null);
    setRecipeData(null);
    if (tab === "IN_MENU") {
      setCurrentList(inMenuProducts);
    } else {
      setCurrentList(notInMenuProducts);
    }
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSelectedSize(null);
    setRecipeData(null);
  };

  const handleSelectSize = async (size) => {
    fetchRecipe(size);
    setSelectedSize(size);
  };

  const handleAddToMenu = async () => {
    if (!selectedProduct) return;

    const payload = { maSanPham: selectedProduct.maSanPham };
    const response = await addProductToMenu(payload);

    if (!response.success) {
      addToast(response.message, "error");
      return;
    }

    await fetchMenu();
    await fetchEnableProducts();

    setSelectedProduct(null);
    setSelectedSize(null);
    setRecipeData(null);

    addToast(response.message, "success");
  };

  const handleRemoveFromMenu = async () => {
    if (!selectedProduct) return;

    const payload = { maCtMenu: selectedProduct.maCtMenu };
    const response = await removeProductFromMenu(payload);

    if (!response.success) {
      addToast(response.message, "error");
      return;
    }

    await fetchMenu();
    await fetchEnableProducts();

    setSelectedProduct(null);
    setSelectedSize(null);
    setRecipeData(null);
    setShowConfirm(false);

    addToast(response.message, "success");
  };

  const handleConfirmDelete = () => {
    handleRemoveFromMenu();
  };

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      {/* ================= KHU VỰC BÊN TRÁI: DANH SÁCH SẢN PHẨM ================= */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 pt-4 z-10 flex flex-col gap-4 border-b border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-[#2e946d]">Quản Lý Menu</h1>
            <p className="text-sm text-gray-500 mt-1">
              Cấu hình danh sách đồ uống bán tại chi nhánh
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-6 mt-2">
            <button
              onClick={() => handleTabChange("IN_MENU")}
              className={`pb-3 font-semibold transition-all border-b-2 flex items-center gap-2 ${
                activeTab === "IN_MENU"
                  ? "border-[#2e946d] text-[#2e946d]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <CheckCircle size={18} /> Menu chi nhánh ({inMenuProducts?.length}
              )
            </button>
            <button
              onClick={() => handleTabChange("NOT_IN_MENU")}
              className={`pb-3 font-semibold transition-all border-b-2 flex items-center gap-2 ${
                activeTab === "NOT_IN_MENU"
                  ? "border-[#2e946d] text-[#2e946d]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <XCircle size={18} /> Chưa thêm vào Menu (
              {notInMenuProducts?.length})
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-20">
                    Ảnh
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-50">
                    Mã sản phẩm
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Tên sản phẩm
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Loại sản phẩm
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">
                    Giá bán
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-50">
                    Trạng thái
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {currentList?.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-8 text-gray-400">
                      Danh sách trống
                    </td>
                  </tr>
                ) : (
                  currentList.map((sp) => {
                    const isSelected =
                      selectedProduct?.maSanPham === sp.maSanPham;
                    return (
                      <tr
                        key={sp.maSanPham}
                        onClick={() => handleSelectProduct(sp)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#2e946d]/10" : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="px-6 py-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
                            {sp.hinhAnh ? (
                              <img
                                src={`${BASE_URL}${sp.hinhAnh}`}
                                alt={sp.tenSanPham}
                                className="w-full h-full object-cover rounded-md"
                              />
                            ) : (
                              <ImageIcon size={20} />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                          >
                            {sp.maSanPham}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-sm font-bold ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                          >
                            {sp.tenSanPham}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-800">
                          {sp.tenLoai}
                        </td>
                        <td className="px-6 py-4 font-bold text-[#2e946d] text-right">
                          {sp.giaBan.toLocaleString("vi-VN")} đ
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-800">
                          <div
                            className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                              sp.trangThai === 1
                                ? "bg-green-100 text-green-700"
                                : "bg-red-50 text-red-500"
                            }`}
                          >
                            {sp.trangThai === 1 ? "Đang bán" : "Ngừng bán"}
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

      {/* ================= KHU VỰC BÊN PHẢI: CHI TIẾT & CÔNG THỨC ================= */}
      <div className="w-[450px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">
        <div className="p-5 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <FileText className="text-[#2e946d]" /> Chi tiết sản phẩm
          </h2>
        </div>

        {selectedProduct ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col">
            {/* THÔNG TIN CƠ BẢN */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-20 h-20 bg-gray-100 rounded-xl flex items-center justify-center text-gray-300 shrink-0 border border-gray-200">
                {selectedProduct.hinhAnh ? (
                  <img
                    src={`${BASE_URL}${selectedProduct.hinhAnh}`}
                    alt=""
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : (
                  <ImageIcon size={32} />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-800 leading-tight">
                  {selectedProduct.tenSanPham}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="bg-gray-100 text-gray-600 text-xs font-semibold px-2 py-1 rounded-md">
                    Mã: {selectedProduct.maSanPham}
                  </span>
                  <span className="text-[#2e946d] font-bold text-sm">
                    {selectedProduct.giaBan.toLocaleString("vi-VN")} đ
                  </span>
                </div>
              </div>
            </div>

            {/* DANH SÁCH KÍCH CỠ (THÊM MỚI) */}
            <div className="border-t border-gray-100 pt-6 mb-6">
              <h4 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wide">
                Chọn kích cỡ
              </h4>
              <div className="flex gap-3">
                {sizes.map((size) => (
                  <button
                    key={size.maKichCo}
                    onClick={() => handleSelectSize(size)}
                    className={`flex-1 py-2.5 rounded-lg font-semibold text-sm border-2 transition-colors ${
                      selectedSize?.maKichCo === size.maKichCo
                        ? "border-[#2e946d] bg-[#2e946d]/10 text-[#2e946d]"
                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {size.tenKichCo}
                  </button>
                ))}
              </div>
            </div>

            {/* CÔNG THỨC ĐỊNH LƯỢNG */}
            {selectedSize && (
              <div className="border-t border-gray-100 pt-6">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Beaker size={18} className="text-orange-500" /> Định lượng
                  nguyên liệu ({selectedSize.tenKichCo})
                </h4>

                {isLoadingRecipe ? (
                  <div className="py-8 flex justify-center text-[#2e946d]">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2e946d]"></div>
                  </div>
                ) : recipeData && recipeData.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-3 pb-2 border-b border-gray-200">
                        <span>Mã công thức: {recipe.maCongThuc}</span>
                        <span>Ngày tạo: {recipe.ngayTao}</span>
                      </div>
                      <ul className="space-y-3">
                        {recipeData.map((ct) => (
                          <li
                            key={ct.maDinhMuc}
                            className="flex justify-between items-center text-sm"
                          >
                            <div>
                              <span className="font-semibold text-gray-800">
                                {ct.tenNguyenLieu}
                              </span>
                              <p className="text-xs text-gray-400">
                                Mã: {ct.maNguyenLieu}
                              </p>
                            </div>
                            <div className="font-bold text-[#2e946d]">
                              {ct.soLuong}{" "}
                              <span className="text-gray-500 text-xs font-normal">
                                {ct.donVi}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="flex text-sm text-gray-500  border-gray-200">
                        <div className="flex gap-2">
                          <span className="font-semibold text-gray-800">
                            Giá upsize:
                          </span>
                          <p className="text-[#2e946d] font-semibold">
                            {recipe.giaUpsize.toLocaleString("vi-VN")} VNĐ
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-gray-800 w-full text-center bg-gray-100 p-3 rounded-sm text-sm">
                    Chưa có dữ liệu cho công thức này
                  </div>
                )}
                {/* Nếu không có recipeData, chúng ta trả về null để không hiện gì cả, đỡ rối! */}
              </div>
            )}

            {!selectedSize && (
              <div className="text-center py-6 text-sm text-gray-400 italic">
                Chọn kích cỡ để xem công thức
              </div>
            )}

            <div className="flex-1"></div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
            <ImageIcon className="h-16 w-16 mb-4 text-gray-300" />
            <p>Chọn một sản phẩm bên trái để xem chi tiết</p>
          </div>
        )}

        {/* NÚT THAO TÁC */}
        {selectedProduct && (
          <div className="p-5 border-t border-gray-200 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] shrink-0">
            {activeTab === "IN_MENU" ? (
              <button
                onClick={() => setShowConfirm(true)}
                className="w-full py-3.5 flex justify-center items-center gap-2 bg-white border-1 border-red-500 text-red-500 rounded-xl font-semibold hover:bg-red-50 transition-colors"
              >
                <Trash2 size={20} /> Xóa khỏi Menu chi nhánh
              </button>
            ) : (
              <button
                onClick={handleAddToMenu}
                className="w-full py-3.5 flex justify-center items-center gap-2 bg-[#2e946d] text-white rounded-xl font-semibold hover:bg-[#257a59] transition-colors shadow-md shadow-[#2e946d]/20"
              >
                <Plus size={20} /> Thêm vào Menu chi nhánh
              </button>
            )}
          </div>
        )}
      </div>
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-4 shadow-xl max-w-sm w-full mx-4 transform transition-all scale-100">
            <h3 className="text-xl text-[#2e946d] font-bold mb-2">
              Xác nhận xóa sản phẩm khỏi menu chi nhánh
            </h3>
            <p className="text-gray-600 mb-6">
              Bạn có chắc chắn muốn xóa sản phẩm này khỏi menu của chi nhánh?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-sm bg-[#bd3f3a] text-white hover:bg-[#ab3430] font-medium transition cursor-pointer"
              >
                Xác nhận xóa
              </button>
              <button
                onClick={() => setShowConfirm(false)}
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
