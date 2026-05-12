import { Routes, Route, Navigate } from "react-router-dom";

import CashierLayout from "../layouts/CashierLayout";
import CashierHomePage from "../pages/cashier_pages/CashierHomePage";

export default function AuthRoutes() {
  return (
    <Routes>
      <Route element={<CashierLayout />}>
        <Route path="/home" element={<CashierHomePage />} />
      </Route>
    </Routes>
  );
}
