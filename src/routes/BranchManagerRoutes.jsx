import { Routes, Route, Navigate } from "react-router-dom";

import BranchManagerLayout from "../layouts/BranchManagerLayout";
import BranchManagerHomePage from "../pages/branch_manager/BranchManagerHomePage";
import SupllierPage from "../pages/branch_manager/SupplierPage";
import IngredientPage from "../pages/branch_manager/IngredientPage";
import ProductPage from "../pages/branch_manager/ProductPage";
import RecipePage from "../pages/branch_manager/RecipePage";
import BranchManagerReportPage from "../pages/branch_manager/BranchManagerReportPage";

export default function AuthRoutes() {
  return (
    <Routes>
      <Route element={<BranchManagerLayout />}>
        <Route path="/home" element={<BranchManagerHomePage />} />
        <Route path="/supplier" element={<SupllierPage />} />
        <Route path="/ingredient" element={<IngredientPage />} />
        <Route path="/product" element={<ProductPage />} />
        <Route path="/recipe" element={<RecipePage />} />
        <Route path="/report" element={<BranchManagerReportPage />} />
      </Route>
    </Routes>
  );
}
