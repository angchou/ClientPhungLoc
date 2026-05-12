import React, { useState, useEffect } from "react";
import { useToast } from "../../contexts/ToastContext";

import { Plus, MessageSquareWarning } from "lucide-react";

import { getWarehouseDetail } from "../../services/warehouseService";

export default function WarehousePage() {
  const { addToast } = useToast();

  const [khoData, setKhoData] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = async () => {
    const data = await getWarehouseDetail();
    setKhoData(data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-bold text-[#2e946d]">Chi tiết kho</h1>
            <p className="text-sm text-gray-500 mt-1">
              Danh sách nguyên liệu định lượng
            </p>
          </div>
          {/* <button className="bg-[#2e946d] flex gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all">
            <Plus></Plus> Thêm mới
          </button> */}
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider w-50">
                    Mã tồn kho
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Tên Nguyên Liệu
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">
                    Số Lượng
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Đơn giá theo đơn vị
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right w-50">
                    Trạng thái
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {khoData.map((item) => {
                  const isSelected = selectedItem?.maTonKho === item.maTonKho;
                  return (
                    <tr
                      key={item.maTonKho}
                      onClick={() => setSelectedItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? "bg-[#2e946d]/10" : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-medium ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                        >
                          {item.maTonKho}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`text-sm font-bold transition
                            ${isSelected ? "text-[#2e946d]" : "text-gray-800"}
                          `}
                        >
                          {item.tenNguyenLieu}
                        </div>
                        <div className="text-xs text-gray-400 mt-0.5">
                          Mã nguyên liêu: {item.maNguyenLieu}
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

      {/* KHU VỰC BÊN PHẢI: BẢNG CHI TIẾT (Giống giỏ hàng POS) */}
      <div className="w-[420px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">
        <div className="p-5 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">
            Chi tiết nguyên liệu
          </h2>
        </div>

        {selectedItem ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col">
            {/* Tên & Tag */}
            <div className="mb-6">
              <div className="w-16 h-16 bg-[#2e946d]/10 text-[#2e946d] rounded-2xl flex items-center justify-center mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-800 leading-tight">
                {selectedItem.tenNguyenLieu}
              </h3>
              <div className="flex flex-col gap-2 mt-5">
                <span className="bg-gray-100 text-gray-600 text-sm font-semibold px-2.5 py-1 rounded-md">
                  Mã tồn kho: {selectedItem.maTonKho}
                </span>
                <span className="bg-gray-100 text-gray-600 text-sm font-semibold px-2.5 py-1 rounded-md">
                  Mã nguyên liệu: {selectedItem.maNguyenLieu}
                </span>
                <span className="bg-gray-100 text-gray-600 text-sm font-semibold px-2.5 py-1 rounded-md">
                  Mã nhà cung cấp: {selectedItem.maNcc}
                </span>
              </div>
            </div>

            {/* Thông số chi tiết */}
            <div className="space-y-4 border-t border-gray-100 pt-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Tồn kho hiện tại</span>
                <div className="text-right">
                  <span
                    className={`text-xl font-bold ${selectedItem.soLuong < 30 ? "text-red-600" : "text-[#2e946d]"}`}
                  >
                    {selectedItem.soLuong}
                  </span>
                  <span className="text-gray-500 ml-1">
                    {selectedItem.donVi}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500">Đơn giá</span>
                <span className="font-bold text-gray-800">
                  {selectedItem.giaBan.toLocaleString("vi-VN")}đ /{" "}
                  {selectedItem.donVi}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-800 font-semibold">
                  {selectedItem.tenNcc}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Số điện thoại liên lạc:</span>
                <div className="text-right">
                  <span className="text-gray-800 font-semibold ml-1">
                    {selectedItem.sdt}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-top">
                <span className="text-gray-500 shrink-0">Địa chỉ:</span>
                <div className="text-right">
                  <span className="text-gray-800 font-semibold ml-1">
                    {selectedItem.diaChi}
                  </span>
                </div>
              </div>
            </div>

            {/* Cảnh báo nếu sắp hết hàng */}
            {selectedItem.soLuong < 30 && selectedItem.trangThai === 1 && (
              <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3">
                <MessageSquareWarning className="size-10 text-red-600"></MessageSquareWarning>
                <p className="text-sm text-red-700">
                  {selectedItem.soLuong === 0
                    ? `Nguyên liệu đã hết, vui lòng nhập thêm vào kho để đảm bảo
                  vận hành.`
                    : `Nguyên liệu này sắp hết, vui lòng nhập thêm vào kho để đảm bảo
                  vận hành.`}
                </p>
              </div>
            )}
            {selectedItem.trangThai === 0 && (
              <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3">
                <MessageSquareWarning className="size-10 text-red-600"></MessageSquareWarning>
                <p className="text-sm text-red-700">
                  Nguyên liệu này đã bị ngừng sử dụng, vui lòng không nhập thêm
                  vào kho nữa.
                </p>
              </div>
            )}

            <div className="flex-1"></div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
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
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <p>Chọn một nguyên liệu bên trái để xem chi tiết</p>
          </div>
        )}
      </div>
    </div>
  );
}
