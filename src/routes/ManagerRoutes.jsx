import { Routes, Route, Navigate } from "react-router-dom";

import ManagerLayout from "../layouts/ManagerLayout";
import ManagerHomePage from "../pages/manager_pages/ManagerHomePage";
import BranchMenuPage from "../pages/manager_pages/BranchMenuPage";
import BranchReportPage from "../pages/manager_pages/BranchReportPage";

export default function AuthRoutes() {
  return (
    <Routes>
      <Route element={<ManagerLayout />}>
        <Route path="/home" element={<ManagerHomePage />} />
        <Route path="/menu" element={<BranchMenuPage />} />
        <Route path="/report" element={<BranchReportPage />} />
      </Route>
    </Routes>
  );
}
