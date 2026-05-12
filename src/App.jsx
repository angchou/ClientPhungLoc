import {
  HashRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";

import AuthRoutes from "./routes/AuthRoutes";
import CashierRoutes from "./routes/CashierRoutes";
import WarehouseRoutes from "./routes/WarehouseRoutes";
import ManagerRoutes from "./routes/ManagerRoutes";
import BranchManagerRoutes from "./routes/BranchManagerRoutes";

import { ToastProvider } from "./contexts/ToastContext";

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/auth/login" replace />} />
          <Route path="/auth/*" element={<AuthRoutes />} />
          <Route path="/cashier/*" element={<CashierRoutes />} />
          <Route path="/warehouse/*" element={<WarehouseRoutes />} />
          <Route path="/manager/*" element={<ManagerRoutes />} />
          <Route path="/branch_manager/*" element={<BranchManagerRoutes />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
