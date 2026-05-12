import React, { useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";

import { Plus, Minus } from "lucide-react";

import { viewMenu } from "../../services/menuService";
import { getProductTypes } from "../../services/productService";
import { BASE_URL } from "../../utils/apiConfig";

export default function CashierHomePage() {
  const { addToast } = useToast();
  const defaultCat = {
    maLoai: "",
    tenLoai: "Tất cả",
  };

  const [cart, setCart] = useState([]);
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState(defaultCat);
  const [paymentMethod, setPaymentMethod] = useState("Tiền mặt");

  const fetchMenu = async () => {
    const data = await viewMenu();
    setMenu(data);
  };
  const fetchCategory = async () => {
    const data = await getProductTypes();
    setCategories([defaultCat, ...data]);
  };

  useEffect(() => {
    fetchMenu();
    fetchCategory();
  }, []);

  const handleAddToCart = (product, selectedSize) => {
    if (product.trangThai === "Hết hàng") return;

    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) =>
          item.maSanPham === product.maSanPham &&
          item.size.maKichCo === selectedSize.maKichCo,
      );

      if (existingItem) {
        return prevCart.map((item) =>
          item.maSanPham === product.maSanPham &&
          item.size.maKichCo === selectedSize.maKichCo
            ? { ...item, soLuong: item.soLuong + 1 }
            : item,
        );
      } else {
        return [...prevCart, { ...product, size: selectedSize, soLuong: 1 }];
      }
    });
  };

  const handleDecreasesoLuong = (maSanPham, selectedSize) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (
            item.maSanPham === maSanPham &&
            item.size.maKichCo === selectedSize.maKichCo
          ) {
            return { ...item, soLuong: item.soLuong - 1 };
          }
          return item;
        })
        .filter((item) => item.soLuong > 0);
    });
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const tongTien = cart.reduce(
    (total, item) => total + (item.giaBan + item.size.giaUpsize) * item.soLuong,
    0,
  );

  // Xử lý tạo đơn
  const handleCreateOrder = async () => {
    if (cart.length === 0) return;

    const payload = {
      maChiNhanh: localStorage.getItem("maChiNhanh"),
      phuongThuc: paymentMethod,
      danhSachSanPham: cart.map((sp) => ({
        maSanPham: sp.maSanPham,
        maKichCo: sp.size.maKichCo,
        giaBan: sp.giaBan,
        soLuong: sp.soLuong,
        giaUpsize: sp.size.giaUpsize,
      })),
    };
    console.log(payload);
    try {
      const result = await window.electronAPI.saveInvoice(payload);

      if (result.success) {
        addToast("Thành công lưu hóa đơn, mã UUID: " + result.UUID, "success");

        handleClearCart();
        setPaymentMethod("Tiền mặt");
      } else {
        console.log("Lỗi khi lưu ", result.error);
        addToast("Lỗi khi lưu!", "error");
      }
    } catch (err) {
      console.log("Lỗi ", err);
      addToast("Đã xảy ra lỗi không thể lưu hóa đơn!", "error");
    }
  };

  const filteredProducts =
    selectedCategory.tenLoai === "Tất cả"
      ? menu
      : menu?.filter((sp) => sp.maLoai === selectedCategory.maLoai);

  return (
    <div className="flex h-[90vh] bg-gray-100 font-sans text-gray-800">
      <div className="flex-1 flex flex-col">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.maLoai}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors border-2 ${
                  selectedCategory.maLoai === cat.maLoai
                    ? "border-[#2e946d] bg-[#2e946d] text-white"
                    : "border-transparent bg-white text-gray-600 hover:border-gray-300"
                }`}
              >
                {cat.tenLoai}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {filteredProducts?.map((sp) => (
              <div
                key={sp.maSanPham}
                className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex flex-col justify-between
                  ${sp.trangThai === "Hết hàng" || sp.trangThai === "Ngừng bán" ? "opacity-60 bg-gray-50" : "hover:shadow-md transition-all"}`}
              >
                <div>
                  <img
                    src={`${BASE_URL}${sp.hinhAnh}`}
                    alt={sp.tenSanPham}
                    className="w-full aspect-square object-cover rounded-md mb-3"
                  />
                  <h3
                    className="font-semibold text-gray-800 line-clamp-1"
                    title={sp.tenSanPham}
                  >
                    {sp.tenSanPham}
                  </h3>
                  <span className="font-bold text-lg text-[#2e946d]">
                    {sp.giaBan.toLocaleString("vi-VN")} đ
                  </span>
                </div>

                {/* Khu vực chọn Size */}
                <div className="mt-1 pt-3">
                  <div className="flex flex-wrap gap-2">
                    {sp.sizes.map((s) => (
                      <button
                        key={s.maKichCo}
                        onClick={() => handleAddToCart(sp, s)}
                        className={`px-3 py-1 text-sm font-medium border rounded-md transition-colors
                          ${"border-green-600 text-[#2e946d] hover:bg-green-50 hover:text-green-700 active:bg-green-100"}`}
                      >
                        {s.tenKichCo}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* KHU VỰC BÊN PHẢI: GIỎ HÀNG */}
      <div className="w-[400px] bg-white border-l border-gray-200 flex flex-col shadow-lg z-10">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-xl font-bold">Đơn hàng hiện tại</h2>
          {cart.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-sm font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-gray-400 h-full">
              <p>Chưa chọn sản phẩm nào</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.maSanPham}-${item.size.maKichCo}`} // Key kết hợp mã SP và size để React phân biệt
                className="flex flex-col p-3 bg-white border border-gray-200 shadow-sm rounded-lg"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold text-gray-800 line-clamp-1">
                      {item.tenSanPham}
                    </h4>
                    <span className="text-xs font-medium px-2 py-0.5 bg-gray-100 text-gray-600 rounded mt-1 inline-block">
                      Size: {item.size.tenKichCo}
                    </span>
                  </div>
                  <div className="font-bold flex flex-col text-[#2e946d] ml-2 whitespace-nowrap text-right">
                    <span>
                      {(item.giaBan * item.soLuong).toLocaleString("vi-VN")} đ
                    </span>
                    {item.size.giaUpsize !== 0 && (
                      <span className="text-blue-500 text-sm">
                        +{" "}
                        {(item.size.giaUpsize * item.soLuong).toLocaleString(
                          "vi-VN",
                        )}{" "}
                        đ
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center mt-2">
                  <div className="text-sm text-gray-500">
                    {(item.giaBan + item.size.giaUpsize).toLocaleString(
                      "vi-VN",
                    )}
                    đ / món
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        handleDecreasesoLuong(item.maSanPham, item.size)
                      }
                      className="w-8 h-8 flex items-center justify-center bg-red-50 transition text-red-600 rounded-md hover:bg-red-200 active:bg-red-300 font-bold"
                      title="Giảm 1"
                    >
                      <Minus></Minus>
                    </button>
                    <span className="font-bold text-gray-800 w-4 text-center">
                      {item.soLuong}
                    </span>
                    <button
                      onClick={() => handleAddToCart(item, item.size)}
                      className="w-8 h-8 flex items-center justify-center bg-green-50 transition text-green-600 rounded-md hover:bg-green-200 active:bg-green-300 font-bold"
                      title="Thêm 1"
                    >
                      <Plus></Plus>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* BOX TỔNG KẾT & THANH TOÁN */}
        <div className="p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
            <span>Tạm tính:</span>
            <span>{tongTien.toLocaleString("vi-VN")} đ</span>
          </div>

          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-bold">Tổng thanh toán:</span>
            <span className="text-2xl font-bold text-[#2e946d]">
              {tongTien.toLocaleString("vi-VN")} đ
            </span>
          </div>

          {/* Chọn phương thức thanh toán */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Phương thức thanh toán
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              disabled={cart.length === 0}
              className={`w-full p-2.5 rounded-lg border-2 outline-none transition-colors text-sm font-medium ${
                cart.length === 0
                  ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-white border-gray-200 text-gray-800 focus:border-green-700/50"
              }`}
            >
              <option value="Tiền mặt">Tiền mặt</option>
              <option value="Chuyển khoản">Chuyển khoản</option>
              <option value="Ví điện tử">Ví điện tử</option>
            </select>
          </div>

          <button
            onClick={handleCreateOrder}
            disabled={cart.length === 0}
            className={`w-full font-bold text-lg py-3.5 rounded-xl transition-all shadow-md
              ${cart.length === 0 ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none" : "bg-[#2e946d] text-white hover:bg-[#257a59] active:bg-green-900 shadow-green-700/30"}`}
          >
            Xác nhận đã thanh toán
          </button>
        </div>
      </div>
    </div>
  );
}
