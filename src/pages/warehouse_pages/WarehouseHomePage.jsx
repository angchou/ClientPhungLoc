import React, { useState, useEffect, useCallback } from "react";
import { useToast } from "../../contexts/ToastContext";

import {
  Plus,
  MessageSquareWarning,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

import { getWarehouseDetail } from "../../services/warehouseService";
import { getSuppliers } from "../../services/supplierService";

export default function WarehousePage() {
  const { addToast } = useToast();

  const [khoData, setKhoData] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);

  // --- Pagination & Filter State ---
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [totalPages, setTotalPages] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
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

  const fetchSuppliers = async () => {
    const data = await getSuppliers();
    setSuppliers(data || []);
  };

  const fetchData = useCallback(async () => {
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

    const response = await getWarehouseDetail(params);
    if (response) {
      setKhoData(response.content || []);
      setTotalItems(response.totalElements || 0);
      setTotalPages(response.totalPages || 0);
    }
  }, [currentPage, appliedFilter]);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-black text-[#2e946d]">Chi tiết kho</h1>
            <p className="text-sm text-gray-500 mt-1">
              Danh sách nguyên liệu định lượng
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
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 relative">
          {/* FILTER DROPDOWN */}
          {isFilterOpen && (
            <div className="absolute top-4 right-4 w-120 bg-white border border-gray-200 shadow-2xl rounded-xl z-30 p-5 animate-in fade-in slide-in-from-top-2">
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

          <div className="bg-white h-full justify-between flex flex-col rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm border-b border-gray-200 z-10">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-50">
                    Mã chi tiết kho
                  </th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase w-50">
                    Mã nguyên liệu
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
                        <span
                          className={`text-sm font-medium ${isSelected ? "text-[#2e946d]" : "text-gray-500"}`}
                        >
                          {item.maNguyenLieu}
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
                      </td>
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4 text-sm font-bold text-[#2e946d] text-right">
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
            <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center shrink-0">
              <span className="text-sm text-gray-500 font-medium">
                Hiển thị <span className="text-gray-800">{khoData.length}</span>{" "}
                / <span className="text-gray-800">{totalItems}</span> nguyên
                liệu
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
