import React, { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  Search,
  Coffee,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
  Edit,
  Truck,
  RotateCcw,
  TrendingUp,
} from "lucide-react";

import { getDisabledProducts } from "../../services/productService";
import {
  getSizes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} from "../../services/recipeService";
import { getEnabledIngredients } from "../../services/ingredientService";

import { useToast } from "../../contexts/ToastContext";
import { BASE_URL } from "../../utils/apiConfig";

export default function RecipePage() {
  const { addToast } = useToast();

  const [products, setProducts] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [allIngredients, setAllIngredients] = useState([]);

  // --- 3. STATE ĐIỀU KHIỂN ---
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [upsizePrice, setUpsizePrice] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [recipe, setRecipe] = useState({});
  const [recipeItems, setRecipeItems] = useState([]);
  const [fixedRecipeItems, setFixedRecipeItems] = useState([]);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const fetchProducts = async () => {
    const data = await getDisabledProducts();
    setProducts(data);
    if (data && data.length > 0 && !selectedProduct) {
      setSelectedProduct(data[0]);
    }
  };
  const fetchSizes = async () => {
    const data = await getSizes();
    setSizes(data);
  };
  const fetchEnabledIngredients = async () => {
    const data = await getEnabledIngredients();
    setAllIngredients(data);
  };
  const fetchRecipe = async (maKichCo, maSanPham) => {
    const data = await getRecipe(maSanPham, maKichCo);
    setRecipe({
      maCongThuc: data.maCongThuc,
      ngayTao: data.ngayTao,
      giaUpsize: data.giaUpsize,
    });
    setUpsizePrice(data.giaUpsize);
    setRecipeItems(data.danhSachDinhMuc);
    setFixedRecipeItems(data.danhSachDinhMuc);
  };

  useEffect(() => {
    fetchProducts();
    fetchSizes();
    fetchEnabledIngredients();
  }, []);

  const showNotification = (msg, type = "success") => {
    setToast({ show: true, message: msg, type });
    setTimeout(
      () => setToast({ show: false, message: "", type: "success" }),
      2500,
    );
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setSelectedSize(null);
    setRecipeItems([]);
    setIsEditing(false);
  };

  const handleSelectSize = async (size) => {
    setSelectedSize(size);
    setIsEditing(false);

    await fetchRecipe(size.maKichCo, selectedProduct.maSanPham);
  };

  const addIngredientToRecipe = (ing) => {
    setRecipeItems?.((prev) => [...prev, { ...ing, soLuong: 1 }]);
    showNotification(`Đã thêm ${ing.tenNguyenLieu}`);
  };

  const removeIngredient = (maNL) => {
    setRecipeItems((prev) => prev.filter((item) => item.maNguyenLieu !== maNL));
  };

  const updateQuantity = (maNL, value) => {
    const numValue = parseFloat(value) || 0;
    setRecipeItems?.((prev) =>
      prev.map((item) =>
        item.maNguyenLieu === maNL ? { ...item, soLuong: numValue } : item,
      ),
    );
  };

  const handleSaveRecipe = async () => {
    setIsEditing(false);
    const payload = {
      maSanPham: selectedProduct.maSanPham,
      maKichCo: selectedSize.maKichCo,
      giaUpsize: Number(upsizePrice),
      danhSachDinhMuc: recipeItems.map((dm) => ({
        maDinhMuc: dm.maDinhMuc || null,
        maNguyenLieu: dm.maNguyenLieu,
        soLuong: Number(dm.soLuong),
      })),
    };
    if (!recipe.maCongThuc) {
      const response = await createRecipe(payload);
      if (!response.success) {
        addToast(response.message, "error");
        // setRecipeItems(fixedRecipeItems);
        return;
      }
      fetchRecipe(selectedSize.maKichCo, selectedProduct.maSanPham);
      addToast(response.message, "success");
    } else {
      const response = await updateRecipe(recipe.maCongThuc, payload);
      if (!response.success) {
        addToast(response.message, "error");
        // setRecipeItems(fixedRecipeItems);
        return;
      }
      fetchRecipe(selectedSize.maKichCo, selectedProduct.maSanPham);
      addToast(response.message, "success");
    }
  };

  const handleDeleteRecipe = async () => {
    const res = await deleteRecipe(recipe.maCongThuc);
    fetchRecipe(selectedSize.maKichCo, selectedProduct.maSanPham);
    if (!res) {
      addToast("Lỗi xảy ra khi xóa công thức!", "error");
    } else {
      addToast("Công thức đã bị xóa!", "success");
    }
  };

  const availableIngredients = allIngredients.filter(
    (ing) =>
      !recipeItems.some((item) => item.maNguyenLieu === ing.maNguyenLieu),
  );

  return (
    <div className="flex w-full h-[90vh] bg-[#f1f5f9] text-gray-800 font-sans relative overflow-hidden">
      <div className="w-[380px] bg-white border-r border-gray-200 flex flex-col shadow-sm shrink-0 z-10">
        <div className="px-6 py-6">
          <h1 className="text-2xl font-black text-[#2e946d] flex items-center gap-3">
            <Coffee size={24} /> Quản Lý Công Thức
          </h1>
          {/* <div className="mt-4 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm sản phẩm..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-[#2e946d] text-base"
            />
          </div> */}
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {products.length === 0 ? (
            <div className="w-full text-center text-gray-500">
              Không có sản phẩm nào
            </div>
          ) : (
            products.map((p) => (
              <div
                key={p.maSanPham}
                onClick={() => handleSelectProduct(p)}
                className={`p-4 border rounded-xl cursor-pointer transition-all flex gap-4 items-center ${
                  selectedProduct?.maSanPham === p.maSanPham
                    ? "bg-green-50 border-[#2e946d] shadow-sm"
                    : "bg-white border-gray-200 hover:border-green-600"
                }`}
              >
                <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                  {p.hinhAnh ? (
                    <img
                      src={`${BASE_URL}${p.hinhAnh}`}
                      alt={p.tenSanPham}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  )}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="font-bold text-base text-gray-800 truncate">
                    {p.tenSanPham}
                  </div>
                  <div className="text-sm text-gray-500 mt-1 flex justify-between">
                    <span>{p.maSanPham}</span>
                    <span className="text-[#2e946d] font-bold">
                      {p.giaBan.toLocaleString()}đ
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* PHẦN PHẢI: CHI TIẾT & CÔNG THỨC */}
      <div className="flex-1 flex flex-col h-[90vh] overflow-hidden bg-gray-50">
        {selectedProduct ? (
          <div className="p-3 w-full h-full flex flex-col space-y-3">
            {/* THÔNG TIN SẢN PHẨM */}
            {!isEditing && (
              <div className="bg-white w-[50%] rounded-2xl border border-gray-200 shadow-sm pl-3 pr-6 py-3 flex gap-6 items-center shrink-0">
                <div className="w-24 h-24 bg-gray-50 rounded-xl flex items-center justify-center border border-dashed border-gray-200 shrink-0">
                  {selectedProduct.hinhAnh ? (
                    <img
                      src={`${BASE_URL}${selectedProduct.hinhAnh}`}
                      alt={selectedProduct.tenSanPham}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="text-gray-300" />
                  )}
                </div>
                <div className="flex-1 flex justify-between items-center">
                  <div>
                    <h2 className="text-lg mb-1 font-semibold text-gray-800">
                      {selectedProduct.tenSanPham}
                    </h2>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-md">
                        {selectedProduct.maSanPham}
                      </span>
                      <span
                        className={`text-sm px-3 py-1 rounded-md font-semibold ${selectedProduct.trangThai === 1 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}
                      >
                        {selectedProduct.trangThai === 1
                          ? "Đang bán"
                          : "Dừng bán"}
                      </span>
                    </div>
                  </div>
                  <div className="border-l-2 pl-8 flex flex-col items-end border-gray-100">
                    <span className="text-sm font-bold text-gray-400 uppercase mb-3">
                      Chọn Kích Cỡ
                    </span>
                    <div className="flex gap-3">
                      {sizes.map((size) => (
                        <button
                          key={size.maKichCo}
                          onClick={() => handleSelectSize(size)}
                          className={`py-2 px-3 rounded-xl font-bold text-lg transition-all border-2 ${
                            selectedSize === size
                              ? "bg-[#2e946d] border-[#2e946d] text-white shadow-md scale-105"
                              : "bg-white border-gray-200 text-gray-500 hover:border-green-600"
                          }`}
                        >
                          {size.tenKichCo}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* KHU VỰC CÔNG THỨC */}
            {selectedSize && (
              <div className="flex-1  bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
                {/* HEADER BẢNG CÔNG THỨC */}
                <div
                  className={`
                    px-6 py-5 border-b flex justify-between items-center bg-gray-50/50
                  `}
                >
                  <h3 className="font-bold text-lg text-gray-800">
                    Công thức {recipe.maCongThuc} - Size{" "}
                    {selectedSize.tenKichCo} | Chỉnh sửa lần cuối ngày:{" "}
                    {recipe.ngayTao}
                    {isEditing && (
                      <span className="ml-3 text-sm text-blue-400 font-medium">
                        (Đang chỉnh sửa)
                      </span>
                    )}
                  </h3>
                  <div className="flex gap-1">
                    {isEditing ? (
                      <>
                        <button
                          onClick={handleSaveRecipe}
                          className="bg-[#2e946d] text-white px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-[#257a59] transition shadow-md"
                        >
                          <Save size={18} /> Lưu thay đổi
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            setRecipeItems(fixedRecipeItems);
                          }}
                          className="bg-gray-100 text-gray-600 px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-gray-200"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsEditing(true)}
                          className="text-white px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 bg-[#2e946d] hover:bg-[#257a59] transition"
                        >
                          <Edit size={18} /> Chỉnh sửa công thức
                        </button>
                        <button
                          disabled={!recipe.maCongThuc}
                          onClick={handleDeleteRecipe}
                          className={`
                              text-white px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2  transition
                              ${recipe.maCongThuc ? "bg-[#bd3f3a] hover:bg-[#ab3430]" : "bg-gray-400 cursor-not-allowed"}
                            `}
                        >
                          <Trash2 size={18} /> Xóa công thức
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 overflow-hidden">
                  <div
                    className={`${isEditing ? "w-1/2 border-r border-gray-200" : "w-full"} relative justify-between h-full flex flex-col p-2 overflow-y-auto transition-all`}
                  >
                    <div className="flex-1 overflow-y-auto p-2">
                      <table className="w-full text-left">
                        <thead className="bg-gray-100 text-sm font-bold text-gray-600 uppercase sticky top-0 rounded-lg shadow-sm">
                          <tr>
                            <th className="p-4 rounded-tl-lg w-50">
                              Mã nguyên liệu
                            </th>
                            <th className="p-4">Tên nguyên Liệu</th>
                            <th className="p-4 text-center">Số lượng</th>
                            {isEditing && (
                              <th className="p-4 text-center rounded-tr-lg w-50">
                                Xóa
                              </th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {recipeItems?.map((item) => (
                            <tr
                              key={item.maNguyenLieu}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="p-4 text-sm font-medium text-gray-500">
                                {item.maNguyenLieu}
                              </td>
                              <td className="p-4">
                                <div className="text-base font-bold text-gray-800">
                                  {item.tenNguyenLieu}
                                </div>
                                <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                  <Truck size={14} /> {item.maNcc}
                                </div>
                              </td>
                              <td className="p-4 text-center">
                                {isEditing ? (
                                  <div className="flex items-center justify-center gap-2">
                                    <input
                                      type="number"
                                      value={item.soLuong}
                                      onChange={(e) =>
                                        updateQuantity(
                                          item.maNguyenLieu,
                                          e.target.value,
                                        )
                                      }
                                      className="w-20 p-2 bg-white border-2 border-gray-200 rounded-lg text-left font-bold text-base focus:border-[#2e946d] outline-none"
                                    />
                                    <span className="text-sm text-gray-500 font-medium w-6 text-left">
                                      {item.donVi}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-base font-bold text-[#2e946d] bg-green-50 px-3 py-1.5 rounded-lg">
                                    {item.soLuong} {item.donVi}
                                  </span>
                                )}
                              </td>
                              {isEditing && (
                                <td className="p-4 text-center">
                                  <button
                                    onClick={() =>
                                      removeIngredient(item.maNguyenLieu)
                                    }
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  >
                                    <Trash2 size={20} />
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                          {recipeItems?.length === 0 && (
                            <tr>
                              <td
                                colSpan={isEditing ? 4 : 3}
                                className="py-12 text-center text-gray-400 text-base"
                              >
                                Chưa có nguyên liệu nào.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="sticky bottom-0 bg-white border-t border-gray-100 p-3 z-10">
                      <div className="flex gap-10 items-center justify-between bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-blue-100 text-blue-500 rounded-lg">
                            <TrendingUp size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-500 uppercase">
                              Giá Upsize
                            </p>
                            <p className="text-xs text-gray-400">
                              Phí cộng thêm khi tăng size
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 h-12">
                          {isEditing ? (
                            <input
                              type="text"
                              // Thay recipe.giaUpsize bằng upsizePrice (state bạn đang set ở dưới)
                              value={Number(upsizePrice || 0).toLocaleString(
                                "vi-VN",
                              )}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, "");
                                setUpsizePrice(value);
                              }}
                              className="w-40 h-10 px-3 pr-8 bg-white border-2 border-gray-200 rounded-lg text-right font-bold text-base text-[#2e946d] focus:border-[#2e946d] outline-none transition-all"
                              placeholder="0"
                            />
                          ) : (
                            <div className="text-right flex items-center h-10 leading-10">
                              <span className="text-xl font-black text-[#2e946d]">
                                {Number(recipe.giaUpsize || 0).toLocaleString(
                                  "vi-VN",
                                )}
                              </span>
                              <span className="ml-1 text-xs font-bold text-[#2e946d] uppercase">
                                VNĐ
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="w-1/2 bg-[#f8fafc] flex flex-col">
                      <div className="p-5 border-b border-gray-200 bg-blue-50 flex justify-between items-center">
                        <span className="text-base font-bold text-blue-800">
                          Kho Nguyên Liệu Hệ Thống
                        </span>
                        <div className="relative w-64">
                          <Search
                            className="absolute left-3 top-2.5 text-gray-400"
                            size={16}
                          />
                          <input
                            type="text"
                            placeholder="Tìm nguyên liệu"
                            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-blue-200 focus:border-blue-500 outline-none"
                          />
                        </div>
                      </div>
                      <div className="p-5 overflow-y-auto grid grid-cols-1 xl:grid-cols-2 gap-4">
                        {availableIngredients.map((ing) => (
                          <div
                            key={ing.maNguyenLieu}
                            className="bg-white p-4 rounded-xl border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all group flex justify-between items-center"
                          >
                            <div>
                              <div className="text-base font-bold text-gray-800">
                                {ing.tenNguyenLieu}
                              </div>
                              <div className="text-sm font-medium text-gray-500 mt-1 flex flex-col gap-1">
                                <span>
                                  {ing.maNguyenLieu} • {ing.giaBan}đ /{" "}
                                  {ing.donVi}
                                </span>
                                <span className="flex items-center gap-1 text-xs">
                                  <Truck size={14} /> {ing.maNcc} - {ing.tenNcc}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => addIngredientToRecipe(ing)}
                              className="w-10 h-10 flex items-center justify-center bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors shadow-sm"
                            >
                              <Plus size={20} />
                            </button>
                          </div>
                        ))}
                        {availableIngredients.length === 0 && (
                          <div className="col-span-full text-center py-12 text-gray-400 text-base">
                            Không còn nguyên liệu nào để thêm.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <Coffee size={80} className="mb-6 opacity-20" />
            <p className="font-bold text-xl">
              Chọn một sản phẩm để quản lý công thức
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
