import { Routes, Route, Navigate } from "react-router-dom";

import WarehouseLayout from "../layouts/WarehouseLayout";
import WarehouseHomePage from "../pages/warehouse_pages/WarehouseHomePage";
import StockinPage from "../pages/warehouse_pages/StockinPage";
import StockoutPage from "../pages/warehouse_pages/StockoutPage";

export default function WarehouseRoutes() {
  return (
    <Routes>
      <Route element={<WarehouseLayout />}>
        <Route path="/home" element={<WarehouseHomePage />} />
        <Route path="/in" element={<StockinPage />} />
        <Route path="/out" element={<StockoutPage />} />
      </Route>
    </Routes>
  );
}
