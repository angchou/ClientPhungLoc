import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Rectangle,
} from "recharts";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Calendar,
  Filter,
  Activity,
  CircleDollarSign,
} from "lucide-react";
import { BASE_URL } from "../../utils/apiConfig";
import { getBranches } from "../../services/branchService";

const StatCard = ({ title, value, icon, unit, bgColor, iconColor }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
    <div>
      <p className="text-sm text-slate-500 font-medium mb-1">{title}</p>
      <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
        {typeof value === "number" ? value.toLocaleString() : 0}
        <span className="text-lg font-medium text-slate-500 ml-1">{unit}</span>
      </h2>
    </div>
    <div className={`p-4 rounded-xl ${bgColor} ${iconColor}`}>{icon}</div>
  </div>
);

const CustomActiveBar = (props) => {
  const { x, y, width, value, payload } = props;
  const midX = x + width / 2;
  const arrowY = y - 8;

  const rawName = payload.tenChiNhanh || "Chi nhánh";
  const MAX_LENGTH = 30;

  const displayName =
    rawName.length > MAX_LENGTH
      ? rawName.substring(0, MAX_LENGTH) + "..."
      : rawName;

  return (
    <g style={{ outline: "none" }}>
      <Rectangle {...props} fill="#247556" />
      <rect
        x={x + width / 2 - 125}
        y={y - 74}
        width={250}
        height={66}
        fill="#ffffff"
        stroke="#247556"
        strokeWidth={1.5}
        rx={6}
      />

      <polygon
        points={`${x + width / 2 - 6},${y - 8} ${x + width / 2 + 6},${y - 8} ${x + width / 2},${y - 2}`}
        fill="#247556"
      />

      <text
        x={x + width / 2}
        y={y - 45}
        fill="#000000"
        textAnchor="middle"
        fontSize="16"
        fontWeight="600"
      >
        {value.toLocaleString()} đ
      </text>

      <text
        x={x + width / 2}
        y={y - 25}
        fill="#445746"
        textAnchor="middle"
        fontSize="13"
        fontWeight="500"
        max={1}
      >
        {displayName}
      </text>
    </g>
  );
};

export default function BranchManagerReportPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [filter, setFilter] = useState({
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    maChiNhanh: "",
  });

  const fetchReport = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        startDate: filter.startDate,
        endDate: filter.endDate,
        maChiNhanh: selectedBranch?.maChiNhanh || "",
      }).toString();

      const response = await fetch(
        `${BASE_URL}/api/report/get/daily?${queryParams}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      if (!response.ok) throw new Error("Network response was not ok");
      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error("Lỗi khi lấy báo cáo:", err);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const fetchBranches = async () => {
    const res = await getBranches();
    setBranches(res);
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    fetchReport();
  }, [filter.maChiNhanh]);

  const totalRevenue = data.reduce(
    (sum, item) => sum + (item.doanhThu || 0),
    0,
  );
  const totalOrders = data.reduce(
    (sum, item) => sum + (item.soDonHang || 0),
    0,
  );
  const averageOrderValue =
    totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const averageDailyRevenue =
    data.length > 0 ? Math.round(totalRevenue / data.length) : 0;

  return (
    <div className="p-6 bg-slate-50 h-[90vh] font-sans">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#2e946d]">
            Báo cáo chi nhánh
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Báo cáo doanh thu chi nhánh
          </p>
        </div>
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="flex items-center gap-3 bg-white border border-slate-200 text-slate-700 h-[42px] px-4 hover:bg-slate-50 transition-all shadow-sm font-medium text-sm"
        >
          <Calendar size={16} className="text-slate-500" />
          <span>
            {filter.startDate}{" "}
            <span className="text-slate-400 font-normal mx-1">đến</span>{" "}
            {filter.endDate}
          </span>
          <Filter size={14} className="text-[#2e946d] ml-1" />
        </button>
      </div>

      <div className="relative mb-4 z-20">
        {isFilterOpen && (
          <div className="absolute -top-5 right-0 mt-2 w-100 bg-white shadow-lg border border-slate-100 p-5 z-50">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-slate-800 text-sm">
                Tùy chỉnh thời gian
              </h4>
            </div>

            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="flex flex-col w-1/2">
                  <label className="text-xs font-semibold text-slate-500 mb-1.5">
                    Từ ngày
                  </label>
                  <input
                    type="date"
                    className="w-full border border-slate-200 p-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#2e946d] focus:border-[#2e946d] transition-all text-slate-700 bg-slate-50"
                    value={filter.startDate}
                    onChange={(e) =>
                      setFilter({ ...filter, startDate: e.target.value })
                    }
                  />
                </div>

                <div className="flex flex-col w-1/2">
                  <label className="text-xs font-semibold text-slate-500 mb-1.5">
                    Đến ngày
                  </label>
                  <input
                    type="date"
                    className="w-full border border-slate-200 p-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#2e946d] focus:border-[#2e946d] transition-all text-slate-700 bg-slate-50"
                    value={filter.endDate}
                    onChange={(e) =>
                      setFilter({ ...filter, endDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 mb-1.5">
                  Chi nhánh{" "}
                </label>
                <select
                  value={filter.maChiNhanh}
                  onChange={(e) => {
                    const selected = branches.find(
                      (b) => b.maChiNhanh === e.target.value,
                    );
                    setSelectedBranch(selected);
                    setFilter({
                      ...filter,
                      maChiNhanh: e.target.value,
                    });
                  }}
                  className="w-full mt-1 p-2 border-2 border-gray-100 rounded-lg focus:border-[#2e946d] outline-none"
                >
                  <option value="">Tất cả</option>
                  {branches.map((b) => (
                    <option
                      key={b.maChiNhanh}
                      value={b.maChiNhanh}
                      onClick={() => setSelectedBranch(b)}
                    >
                      {b.maChiNhanh} - {b.tenChiNhanh}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-lg hover:bg-slate-200 transition-all font-medium text-sm"
                >
                  Hủy
                </button>
                <button
                  onClick={() => {
                    fetchReport();
                    setIsFilterOpen(false);
                  }}
                  className="flex-1 bg-[#2e946d] text-white py-2.5 rounded-lg hover:bg-[#257a59] transition-all shadow-md shadow-[#2e946d]/20 font-medium text-sm"
                >
                  Áp dụng
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
        <StatCard
          title="Tổng doanh thu"
          value={totalRevenue}
          icon={<CircleDollarSign size={40} />}
          unit="đ"
          iconColor="text-emerald-600"
        />
        <StatCard
          title="Tổng đơn hàng"
          value={totalOrders}
          icon={<ShoppingBag size={40} />}
          unit="đơn"
          iconColor="text-blue-600"
        />
        <StatCard
          title="Giá trị trung bình đơn"
          value={averageOrderValue}
          icon={<TrendingUp size={40} />}
          unit="đ"
          iconColor="text-orange-600"
        />
      </div>

      <div className="flex flex-col lg:flex-row w-full gap-2">
        <div className="w-full max-h-[65vh] lg:w-7/12 xl:w-2/3 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity size={25} className="text-blue-600" />
            Biểu đồ Doanh thu / Ngày
          </h3>
          <div style={{ width: "100%", height: 450 }}>
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={1}
              minHeight={1}
            >
              <BarChart
                data={data.map((item) => ({
                  ...item,
                  uniqueKey: `${item.ngayBaoCao}_${item.tenChiNhanh}`,
                }))}
                margin={{ top: 50, right: 10, left: 0, bottom: 0 }}
                style={{ outline: "none" }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey="uniqueKey"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  dy={10}
                  tickFormatter={(value) => value.split("_")[0]}
                />

                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value / 1000}k`}
                />

                <Tooltip cursor={{ fill: "#f8fafc" }} content={() => null} />

                {averageDailyRevenue > 0 && (
                  <ReferenceLine
                    y={averageDailyRevenue}
                    stroke="#ef4444"
                    strokeDasharray="4 4"
                    label={{
                      position: "top",
                      fill: "#ef4444",
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  />
                )}

                <Bar
                  dataKey="doanhThu"
                  fill="#2e946d"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                  activeBar={<CustomActiveBar />}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bảng dữ liệu (Có Scroll & Sticky Header) */}
        <div className="w-full h-[65vh] no-scrollbar lg:w-5/12 xl:w-1/3 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col overflow-y-auto">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-800">
              Chi tiết theo ngày
            </h3>
          </div>
          <div className="flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 z-10 shadow-sm border-slate-200">
                <tr>
                  <th className="p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">
                    Ngày
                  </th>
                  <th className="p-4 font-semibold text-slate-600 text-sm whitespace-nowrap">
                    Chi nhánh
                  </th>
                  <th className="p-4 font-semibold text-slate-600 text-sm text-right whitespace-nowrap">
                    Kết quả
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((item, idx) => {
                  // Đánh giá xem ngày này có đạt mức trung bình (Velocity) không
                  const isOnTrack = item.doanhThu >= averageDailyRevenue;

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="p-4 text-sm text-slate-700">
                        <div className="font-medium text-slate-900 mb-1">
                          {item.ngayBaoCao}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.tenChiNhanh}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-slate-700">
                        <div className="text-slate-500">{item.tenChiNhanh}</div>
                        <div className="mt-1 inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                          {item.soDonHang} ĐƠN
                        </div>
                      </td>
                      <td className="p-4 text-sm text-right">
                        <div className="font-bold text-blue-600 mb-1">
                          {item.doanhThu?.toLocaleString()} đ
                        </div>
                        <div
                          className={`text-xs font-semibold ${isOnTrack ? "text-emerald-500" : "text-amber-600"}`}
                        >
                          {isOnTrack ? "TRÊN TRUNG BÌNH" : "DƯỚI TRUNG BÌNH"}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {data.length === 0 && !loading && (
                  <tr>
                    <td
                      colSpan="3"
                      className="p-12 text-center text-slate-400 text-sm"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Filter size={32} className="text-slate-300" />
                        Không có dữ liệu trong khoảng thời gian này
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
