import React, { useEffect, useState } from "react";
import { Trash2, X, MapPin, ChevronDown } from "lucide-react";

import { useToast } from "../../contexts/ToastContext";

import {
  getWarehouseDetail,
  createStockOutReceipt,
} from "../../services/warehouseService";
import { getBranches } from "../../services/branchService";

export default function StockoutPage() {
  const { addToast } = useToast();

  const [khoData, setKhoData] = useState([]);
  const [danhSachChiNhanh, setDanhSachChiNhanh] = useState([]);

  // State
  const [transferItems, setTransferItems] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);

  const fetchData = async () => {
    const data = await getWarehouseDetail();
    setKhoData(data);
  };
  const fetchBranch = async () => {
    const data = await getBranches();
    setDanhSachChiNhanh(data);
  };

  useEffect(() => {
    fetchData();
    fetchBranch();
  }, []);

  const handleAddItem = (item) => {
    setTransferItems((prev) => {
      const existing = prev.find((i) => i.maTonKho === item.maTonKho);
      if (existing) {
        if (existing.quantity >= item.soLuong) return prev;
        return prev.map((i) =>
          i.maTonKho === item.maTonKho ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      if (item.soLuong === 0) return prev;

      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Sửa số lượng bằng tay
  const handleQuantityChange = (maTonKho, value, maxAllowed) => {
    let newQuantity = parseInt(value, 10);
    if (isNaN(newQuantity)) newQuantity = "";
    else {
      newQuantity = Math.max(1, Math.min(newQuantity, maxAllowed));
    }

    setTransferItems((prev) =>
      prev.map((i) =>
        i.maTonKho === maTonKho ? { ...i, quantity: newQuantity } : i,
      ),
    );
  };

  // Blur ô input
  const handleBlurQuantity = (maTonKho) => {
    setTransferItems((prev) =>
      prev.map((i) => {
        if (i.maTonKho === maTonKho && (i.quantity === "" || i.quantity < 1)) {
          return { ...i, quantity: 1 };
        }
        return i;
      }),
    );
  };

  const handleRemoveItem = (maTonKho) => {
    setTransferItems((prev) => prev.filter((i) => i.maTonKho !== maTonKho));
  };

  const handleClearAll = () => {
    setTransferItems([]);
  };

  // Tính tổng giá trị hàng hoá điều chuyển
  const tongGiaTri = transferItems.reduce((total, item) => {
    const q = item.quantity === "" ? 0 : item.quantity;
    return total + item.giaBan * q;
  }, 0);

  // Xử lý submit
  const handleCreateTransfer = async () => {
    const payload = transferItems.map((i) => ({
      maNguyenLieu: i.maNguyenLieu,
      soLuong: i.quantity,
    }));
    const res = await createStockOutReceipt(selectedBranch, payload);
    if (!res) {
      addToast("Tạo phiếu điều chuyển không thành công!", "error");
      return;
    }
    fetchData();
    setTransferItems([]);
    addToast("Tạo phiếu điều chuyển thành công!", "success");
  };

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      {/* KHU VỰC BÊN TRÁI: DANH SÁCH NGUYÊN LIỆU TRONG KHO */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-bold text-[#2e946d]">
              Điều Chuyển Kho
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Chọn nguyên liệu và số lượng để xuất chuyển đi chi nhánh khác
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-50">
                    Mã Tồn kho
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Tên Nguyên Liệu
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">
                    Tồn Kho Hiện Tại
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Giá bán theo đơn vị
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right w-50">
                    Trạng thái
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {khoData.map((item) => {
                  const isInTransfer = transferItems.some(
                    (i) => i.maTonKho === item.maTonKho,
                  );

                  return (
                    <tr
                      key={item.maTonKho}
                      onClick={() => handleAddItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isInTransfer ? "bg-[#2e946d]/5" : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-medium ${isInTransfer ? "text-[#2e946d]" : "text-gray-500"}`}
                        >
                          {item.maTonKho}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-800">
                          {item.tenNguyenLieu}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          Mã nguyên liệu: {item.maNguyenLieu}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div
                          className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold ${
                            item.soLuong < 30
                              ? "bg-red-100 text-red-600"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {item.soLuong}{" "}
                          <span className="text-xs font-normal ml-1">
                            {item.donVi}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-[#2e946d]">
                        {item.giaBan.toLocaleString("vi-VN")} đ
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-700 text-right">
                        <div
                          className={`inline-flex items-center justify-center px-3 py-1.5 rounded-full text-xs font-semibold ${
                            item.trangThai === 1
                              ? "bg-green-100 text-green-700"
                              : "bg-red-50 text-red-500"
                          }`}
                        >
                          {item.trangThai === 1
                            ? "Đang sử dụng"
                            : "Ngừng sử dụng"}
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

      {/* KHU VỰC BÊN PHẢI: CHI TIẾT PHIẾU ĐIỀU CHUYỂN */}
      <div className="w-[450px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">
        {/* Header & Chọn chi nhánh */}
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex flex-col gap-4 shrink-0">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">
              Phiếu Điều Chuyển
            </h2>
            {transferItems.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-sm text-red-500 font-semibold hover:text-red-700 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
              >
                <Trash2 size={16} /> Xóa hết
              </button>
            )}
          </div>

          {/* Box Chọn Chi Nhánh (Custom Dropdown) */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm relative">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2 relative z-10">
              <MapPin size={16} className="text-[#2e946d]" /> Chi nhánh nhận
              hàng:
            </label>

            {/* Nút bấm để mở dropdown */}
            <div className="relative z-20">
              <div
                onClick={() => {
                  setIsBranchDropdownOpen(!isBranchDropdownOpen);
                }}
                className={`w-full p-2.5 px-3 flex justify-between items-center border-2 rounded-lg outline-none transition-colors bg-white cursor-pointer hover:border-gray-300 ${
                  selectedBranch
                    ? "border-[#2e946d]"
                    : "border-gray-200 focus-within:border-[#2e946d]/50"
                }`}
              >
                <span
                  className={`text-sm ${
                    selectedBranch
                      ? "text-gray-800 font-medium"
                      : "text-gray-500"
                  }`}
                >
                  {selectedBranch
                    ? danhSachChiNhanh.find(
                        (cn) => cn.maChiNhanh === selectedBranch,
                      )
                      ? `${danhSachChiNhanh.find((cn) => cn.maChiNhanh === selectedBranch).maChiNhanh} - ${danhSachChiNhanh.find((cn) => cn.maChiNhanh === selectedBranch).tenChiNhanh}`
                      : "-- Vui lòng chọn chi nhánh --"
                    : "-- Vui lòng chọn chi nhánh --"}
                </span>
                <ChevronDown
                  className={`text-gray-400 transition-transform ${isBranchDropdownOpen ? "rotate-180" : ""}`}
                  size={18}
                />
              </div>

              {/* Dropdown List */}
              {isBranchDropdownOpen && (
                <div className="absolute left-0 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                  {danhSachChiNhanh.length > 0 ? (
                    danhSachChiNhanh.map((cn) => (
                      <div
                        key={cn.maChiNhanh}
                        onClick={() => {
                          setSelectedBranch(cn.maChiNhanh);
                          setIsBranchDropdownOpen(false);
                        }}
                        className={`p-3 hover:bg-[#2e946d]/10 cursor-pointer border-b border-gray-50 last:border-0 transition-colors ${
                          selectedBranch === cn.maChiNhanh
                            ? "bg-[#2e946d]/5 text-[#2e946d]"
                            : "text-gray-800"
                        }`}
                      >
                        <div
                          className={`font-medium text-sm ${selectedBranch === cn.maChiNhanh ? "text-[#2e946d]" : "text-gray-800"}`}
                        >
                          {cn.maChiNhanh} - {cn.tenChiNhanh}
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
            </div>

            {/* Overlay ẩn để click ra ngoài thì đóng dropdown */}
            {isBranchDropdownOpen && (
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsBranchDropdownOpen(false)}
              ></div>
            )}
          </div>
        </div>

        {/* Danh sách hàng hoá */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50/50">
          {transferItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-gray-400 h-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 mb-4 text-gray-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
              <p>Chưa chọn mặt hàng nào để chuyển đi</p>
            </div>
          ) : (
            transferItems.map((item) => (
              <div
                key={item.maTonKho}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative group"
              >
                <button
                  onClick={() => handleRemoveItem(item.maTonKho)}
                  className="absolute top-3 right-3 text-gray-500 rounded-full hover:rotate-180 hover:text-red-500 hover:bg-red-50 p-1 transition duration-450"
                  title="Xóa nguyên liệu"
                >
                  <X size={22} />
                </button>

                <div className="pr-6">
                  <h4 className="font-bold text-gray-800 leading-tight">
                    {item.tenNguyenLieu}
                  </h4>
                  <div className="text-xs text-gray-500 mt-1">
                    Tồn kho tối đa:{" "}
                    <strong className="text-[#2e946d]">{item.soLuong}</strong>{" "}
                    {item.donVi}
                  </div>
                </div>

                <div className="flex justify-between items-end mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600">
                      Số lượng chuyển:
                    </span>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        handleQuantityChange(
                          item.maTonKho,
                          e.target.value,
                          item.soLuong,
                        )
                      }
                      onBlur={() => handleBlurQuantity(item.maTonKho)}
                      className="w-30 text-center font-bold text-gray-800 border-2 border-gray-200 rounded-lg py-1.5 focus:border-[#2e946d] focus:outline-none transition-colors"
                      min="1"
                      max={item.soLuong}
                    />
                    <span className="text-sm text-gray-500 font-medium">
                      {item.donVi}
                    </span>
                  </div>
                  <div className="font-bold text-[#2e946d]">
                    {((item.quantity || 0) * item.giaBan).toLocaleString(
                      "vi-VN",
                    )}{" "}
                    đ
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tổng kết và Button */}
        <div className="p-5 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] shrink-0">
          <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
            <span>Tổng số loại hàng:</span>
            <span className="font-bold">{transferItems.length} loại</span>
          </div>
          <div className="flex justify-between items-center mb-5">
            <span className="text-lg font-bold">Tổng giá trị xuất:</span>
            <span className="text-xl font-bold text-[#2e946d]">
              {tongGiaTri.toLocaleString("vi-VN")} đ
            </span>
          </div>

          <button
            disabled={transferItems.length === 0 || !selectedBranch}
            onClick={handleCreateTransfer}
            className={`w-full font-bold text-lg py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2
              ${
                transferItems.length === 0 || !selectedBranch
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                  : "bg-[#2e946d] text-white hover:bg-[#257a59] active:scale-[0.98] shadow-[#2e946d]/20"
              }`}
          >
            Tạo Phiếu Điều Chuyển
          </button>

          {!selectedBranch && transferItems.length > 0 && (
            <p className="text-center text-xs text-red-500 mt-3 font-medium">
              * Vui lòng chọn chi nhánh nhận hàng
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
