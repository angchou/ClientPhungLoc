import React, { useEffect, useState, useCallback } from "react";
import { useToast } from "../../contexts/ToastContext";

import { Trash2, X, ChevronLeft, ChevronRight, Filter } from "lucide-react";

import {
  getWarehouseDetail,
  createStockReceipt,
} from "../../services/warehouseService";
import { getSuppliers } from "../../services/supplierService";

export default function StockinPage() {
  const { addToast } = useToast();

  const [khoData, setKhoData] = useState([]);
  const [receiptItems, setReceiptItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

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

  const handleAddItem = (item) => {
    setReceiptItems((prev) => {
      const existing = prev.find((i) => i.maTonKho === item.maTonKho);
      if (existing) {
        return prev.map((i) =>
          i.maTonKho === item.maTonKho ? { ...i, soLuong: i.soLuong + 1 } : i,
        );
      }

      return [{ ...item, soLuong: 1 }, ...prev];
    });
  };

  const handlesoLuongChange = (maTonKho, value) => {
    let newsoLuong = parseInt(value, 10);

    if (isNaN(newsoLuong)) newsoLuong = "";
    else {
      newsoLuong = Math.max(1, Math.min(newsoLuong));
    }

    setReceiptItems((prev) =>
      prev.map((i) =>
        i.maTonKho === maTonKho ? { ...i, soLuong: newsoLuong } : i,
      ),
    );
  };

  // Rời khỏi ô input nếu để trống thì mặc định về 1
  const handleBlursoLuong = (maTonKho) => {
    setReceiptItems((prev) =>
      prev.map((i) => {
        if (i.maTonKho === maTonKho && (i.soLuong === "" || i.soLuong < 1)) {
          return { ...i, soLuong: 1 };
        }
        return i;
      }),
    );
  };

  const handleRemoveItem = (maTonKho) => {
    setReceiptItems((prev) => prev.filter((i) => i.maTonKho !== maTonKho));
  };

  const handleClearAll = () => {
    setReceiptItems([]);
  };

  const tongTien = receiptItems.reduce((total, item) => {
    const q = item.soLuong === "" ? 0 : item.soLuong;
    return total + item.giaBan * q;
  }, 0);

  // main
  const handleCreate = async () => {
    const payload = receiptItems.map((r) => ({
      maNguyenLieu: r.maNguyenLieu,
      soLuong: r.soLuong,
    }));
    const response = await createStockReceipt(payload);
    if (!response.success) {
      addToast(response.message, "error");
      return;
    }
    fetchData();
    setReceiptItems([]);
    addToast(response.message, "success");
  };

  return (
    <div className="flex w-full h-[90vh] bg-gray-50 font-sans text-gray-800">
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center z-10">
          <div>
            <h1 className="text-2xl font-black text-[#2e946d]">
              Tạo Phiếu Kho
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Chọn nguyên liệu bên dưới để thêm vào phiếu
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
              <thead className="bg-gray-50/80 sticky top-0 z-10 backdrop-blur-sm border-b border-gray-200">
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
                  // Kiểm tra xem item đã có trong phiếu chưa để đổi màu nhấn mạnh
                  const isInReceipt = receiptItems.some(
                    (i) => i.maTonKho === item.maTonKho,
                  );

                  return (
                    <tr
                      key={item.maTonKho}
                      onClick={() => handleAddItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isInReceipt ? "bg-[#2e946d]/10" : "hover:bg-gray-50"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-medium ${isInReceipt ? "text-[#2e946d]" : "text-gray-500"}`}
                        >
                          {item.maTonKho}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-medium ${isInReceipt ? "text-[#2e946d]" : "text-gray-500"}`}
                        >
                          {item.maNguyenLieu}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className={`text-sm font-bold transition
                            ${isInReceipt ? "text-[#2e946d]" : "text-gray-800"}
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

      {/* KHU VỰC BÊN PHẢI: CHI TIẾT PHIẾU ĐANG TẠO */}
      <div className="w-[450px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-20">
        <div className="p-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800">Phiếu Đang Tạo</h2>
          {receiptItems.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-sm text-red-500 font-semibold hover:text-red-700 hover:bg-red-50 px-3 py-1 rounded-lg transition-colors flex items-center gap-1"
            >
              <Trash2 size={16} /> Xóa hết
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 flex flex-col gap-3 bg-gray-50/50">
          {receiptItems.length === 0 ? (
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p>Chưa có nguyên liệu nào trong phiếu</p>
            </div>
          ) : (
            receiptItems.map((item) => (
              <div
                key={item.maTonKho}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative group reverse"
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
                    Mã tồn kho: {item.maTonKho}
                  </div>
                </div>

                <div className="flex justify-between items-end mt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600">
                      Số lượng:
                    </span>
                    <input
                      type="number"
                      value={item.soLuong}
                      onChange={(e) =>
                        handlesoLuongChange(
                          item.maTonKho,
                          e.target.value,
                          item.soLuong,
                        )
                      }
                      onBlur={() => handleBlursoLuong(item.maTonKho)}
                      className="w-20 text-center font-bold text-gray-800 border-2 border-gray-200 rounded-lg py-1 focus:border-[#2e946d] focus:outline-none transition-colors"
                      min="1"
                      max={item.soLuong}
                    />
                    <span className="text-sm text-gray-500 font-medium">
                      {item.donVi}
                    </span>
                  </div>
                  <div className="font-bold text-[#2e946d]">
                    <span>
                      {((item.soLuong || 0) * item.giaBan).toLocaleString(
                        "vi-VN",
                      )}{" "}
                      đ
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] shrink-0">
          <div className="flex justify-between items-center mb-2 text-sm text-gray-600">
            <span>Tổng số loại nguyên liệu:</span>
            <span className="font-bold">{receiptItems.length} loại</span>
          </div>
          <div className="flex justify-between items-center mb-5">
            <span className="text-lg font-bold">Tổng giá trị:</span>
            <span className="text-2xl font-bold text-[#2e946d]">
              {tongTien.toLocaleString("vi-VN")} đ
            </span>
          </div>
          <button
            disabled={receiptItems.length === 0}
            onClick={handleCreate}
            className={`w-full font-bold text-lg py-3.5 rounded-xl transition-all shadow-md
              ${
                receiptItems.length === 0
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
                  : "bg-[#2e946d] text-white hover:bg-[#257a59] active:scale-[0.98] shadow-[#2e946d]/20"
              }`}
          >
            Tạo Phiếu Nhập
          </button>
        </div>
      </div>
    </div>
  );
}
