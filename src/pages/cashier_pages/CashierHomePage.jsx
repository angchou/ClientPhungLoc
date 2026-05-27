import React, { useEffect, useState } from "react";
import { useToast } from "../../contexts/ToastContext";

import { ChevronLeft, ChevronRight, X, CircleQuestionMark } from "lucide-react";

import { viewMenu } from "../../services/menuService";
import { getProductTypes } from "../../services/productService";
import { BASE_URL } from "../../utils/apiConfig";
import qrCode from "../../assets/qr.png";

export default function CashierHomePage() {
  const { addToast } = useToast();
  const defaultCat = {
    maLoai: "",
    tenLoai: "Tất cả",
  };

  const [cart, setCart] = useState([]);
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [openDesc, setOpenDesc] = useState(false);
  const [openPaymentCash, setOpenPaymentCash] = useState(false);
  const [openPaymentQR, setOpenPaymentQR] = useState(false);

  const [desc, setDesc] = useState("");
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

  const handlePayment = () => {
    if (paymentMethod === "Tiền mặt") {
      setOpenPaymentCash(true);
    } else {
      setOpenPaymentQR(true);
    }
  };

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
    try {
      const result = await window.electronAPI.saveInvoice(payload);

      if (result.success) {
        addToast("Thành công lưu hóa đơn mới!", "success");

        handleClearCart();
        setPaymentMethod("Tiền mặt");
      } else {
        addToast("Lỗi khi lưu!", "error");
      }
    } catch (err) {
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
        <main className="relative flex-1 p-2 overflow-y-auto no-scrollbar ">
          <div className="sticky top-0 z-20 bg-gray-100 flex gap-2 mb-2 overflow-x-auto pb-2">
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

          <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-5 gap-2">
            {filteredProducts?.map((sp) => (
              <div className="relative">
                <div
                  key={sp.maSanPham}
                  className={`bg-white h-full rounded-lg shadow-sm border border-gray-200 p-4 flex flex-col justify-between
                  ${sp.sizes?.length === 0 ? "opacity-60 bg-gray-50" : "hover:shadow-md transition-all"}`}
                >
                  <div className="relative">
                    <span className="absolute top-2 right-2 px-3 py-1 text-[#2e946d] bg-white font-bold rounded-sm">
                      {sp.tenLoai}
                    </span>
                    <div>
                      <img
                        src={`${BASE_URL}${sp.hinhAnh}`}
                        alt={sp.tenSanPham}
                        className="w-full aspect-square object-cover rounded-md mb-2"
                      />
                      <span
                        className={`
                          absolute text-sm bottom-5 px-3 right-0 py-1 font-bold rounded-lg
                          ${sp.trangThai === 1 ? "bg-green-50 text-[#2e946d]" : "bg-red-50 text-[#c42b4c]"}
                        `}
                      >
                        {sp.trangThai === 1 ? "Còn bán" : "Dừng bán"}
                      </span>
                    </div>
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

                  <div className="mt-2">
                    <div className="flex flex-wrap gap-2">
                      {sp.sizes.map((s) => (
                        <button
                          key={s.maKichCo}
                          onClick={() => handleAddToCart(sp, s)}
                          className={`px-3 py-1 text-sm font-medium border rounded-md transition-colors
                          ${"border-[#2e946d] border-2 text-[#2e946d] hover:bg-[#2e946d] hover:text-white active:scale-110"}`}
                        >
                          {s.tenKichCo}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <CircleQuestionMark
                    onClick={() => {
                      setOpenDesc(true);
                      setDesc(sp.moTa);
                    }}
                    size={25}
                    className="absolute bottom-3 right-3 text-[#2e946d] cursor-pointer hover:rotate-180 transition"
                  />
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* KHU VỰC BÊN PHẢI: GIỎ HÀNG */}
      <div className="w-[420px] bg-white border-l border-gray-200 flex flex-col shadow-lg z-10">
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

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-gray-400 h-full">
              <p>Chưa chọn sản phẩm nào</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.maSanPham}-${item.size.maKichCo}`}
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
                      className={`
                          w-8 h-8 flex items-center justify-center transition rounded-md font-bold active:scale-102
                          ${item.soLuong === 1 ? "bg-red-100 text-red-700 active:bg-red-200" : "bg-green-100 text-green-700 active:bg-green-300"}
                        `}
                      title="Giảm 1"
                    >
                      {item.soLuong !== 1 ? <ChevronLeft /> : <X />}
                    </button>
                    <span className="font-bold text-gray-800 w-4 text-center">
                      {item.soLuong}
                    </span>
                    <button
                      onClick={() => handleAddToCart(item, item.size)}
                      className="w-8 h-8 flex items-center justify-center bg-green-100 transition text-green-700 rounded-md hover:bg-green-200 active:bg-green-300 font-bold"
                      title="Thêm 1"
                    >
                      <ChevronRight></ChevronRight>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* BOX TỔNG KẾT & THANH TOÁN */}
        <div className="p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-bold">Tổng thanh toán:</span>
            <span className="text-2xl font-bold text-[#2e946d]">
              {tongTien.toLocaleString("vi-VN")} đ
            </span>
          </div>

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
            </select>
          </div>

          <button
            onClick={handlePayment}
            disabled={cart.length === 0}
            className={`w-full font-bold text-lg py-3.5 rounded-xl transition-all
              ${cart.length === 0 ? "bg-gray-300 text-gray-500 cursor-not-allowed shadow-none" : "bg-[#2e946d] text-white hover:bg-[#257a59] active:bg-green-900 shadow-green-700/30"}`}
          >
            Xác nhận thanh toán
          </button>
        </div>
      </div>

      {openDesc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setOpenDesc(false)}
        >
          <div
            className="bg-white w-[400px] max-w-[90%] p-5 rounded-xl shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-3">Mô tả sản phẩm</h3>

            <p className="text-gray-600 mb-5">{desc || "Không có mô tả"}</p>

            <button
              onClick={() => setOpenDesc(false)}
              className="mt-4 w-full bg-[#2e946d] text-white py-2 rounded-lg hover:bg-[#257a59] transition"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {openPaymentCash && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setOpenPaymentCash(false)}
        >
          <div
            className="flex w-[500px] max-w-[95%]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white flex-1 p-6 flex flex-col">
              <h3 className="text-xl font-black text-[#2e946d] mb-4 uppercase">
                Xác nhận hóa đơn
              </h3>

              <div className="flex-1 max-h-[300px] overflow-y-auto no-scrollbar pr-2 space-y-2">
                {cart?.map((item) => (
                  <div
                    key={item.maSanPham}
                    className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded-lg"
                  >
                    <div className="line-clamp-1">
                      {item.tenSanPham} ({item.size.tenKichCo}) x {item.soLuong}
                    </div>

                    <div className="font-semibold text-[#2e946d] whitespace-nowrap">
                      {(
                        item.soLuong *
                        (item.giaBan + item.size.giaUpsize)
                      ).toLocaleString("vi-VN")}
                      đ
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Phương thức:</span>
                  <span className="font-medium">{paymentMethod}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Chi nhánh:</span>
                  <span>{localStorage.getItem("maChiNhanh")}</span>
                </div>
              </div>

              <div className="mt-4 border-t pt-3 flex justify-between items-center">
                <span className="text-lg font-semibold">Tổng tiền</span>
                <span className="text-2xl font-bold text-[#2e946d]">
                  {tongTien.toLocaleString("vi-VN")}đ
                </span>
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => {
                    setOpenPaymentCash(false);
                    handleCreateOrder();
                  }}
                  className="flex-1 bg-[#2e946d] text-white py-2.5 rounded-xl hover:bg-[#257a59] transition font-semibold shadow"
                >
                  Lưu hóa đơn
                </button>

                <button
                  onClick={() => setOpenPaymentCash(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {openPaymentQR && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setOpenPaymentQR(false)}
        >
          <div
            className="flex w-[900px] max-w-[95%]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white flex-1 p-6 flex flex-col">
              <h3 className="text-xl font-black text-[#2e946d] mb-4 uppercase">
                Xác nhận hóa đơn
              </h3>

              <div className="flex-1 max-h-[300px] overflow-y-auto no-scrollbar pr-2 space-y-2">
                {cart?.map((item) => (
                  <div
                    key={item.maSanPham}
                    className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded-lg"
                  >
                    <div className="line-clamp-1">
                      {item.tenSanPham} ({item.size.tenKichCo}) x {item.soLuong}
                    </div>

                    <div className="font-semibold text-[#2e946d] whitespace-nowrap">
                      {(
                        item.soLuong *
                        (item.giaBan + item.size.giaUpsize)
                      ).toLocaleString("vi-VN")}
                      đ
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Phương thức:</span>
                  <span className="font-medium">{paymentMethod}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Chi nhánh:</span>
                  <span>{localStorage.getItem("maChiNhanh")}</span>
                </div>
              </div>

              <div className="mt-4 border-t pt-3 flex justify-between items-center">
                <span className="text-lg font-semibold">Tổng tiền</span>
                <span className="text-2xl font-bold text-[#2e946d]">
                  {tongTien.toLocaleString("vi-VN")}đ
                </span>
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => {
                    setOpenPaymentQR(false);
                    handleCreateOrder();
                  }}
                  className="flex-1 bg-[#2e946d] text-white py-2.5 rounded-xl hover:bg-[#257a59] transition font-semibold shadow"
                >
                  Lưu hóa đơn
                </button>

                <button
                  onClick={() => setOpenPaymentQR(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl transition"
                >
                  Đóng
                </button>
              </div>
            </div>

            <div className="bg-white w-[400px]   p-5 flex flex-col items-center justify-center">
              <p className="text-sm text-gray-500 mb-3">Quét để thanh toán</p>

              <img src={qrCode} alt="QR" className="object-contain" />

              <p className="text-xs text-gray-400 mt-3 text-center">
                Vui lòng yêu cầu khách hàng quét mã QR để thanh toán
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
