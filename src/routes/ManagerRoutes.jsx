import { Routes, Route, Navigate } from "react-router-dom";

import ManagerLayout from "../layouts/ManagerLayout";
import ManagerHomePage from "../pages/managerPage.jsx/ManagerHomePage";
import BranchMenuPage from "../pages/managerPage.jsx/BranchMenuPage";
import BranchReportPage from "../pages/managerPage.jsx/BranchReportPage";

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
