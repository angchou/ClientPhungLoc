import { Outlet } from "react-router-dom";

import CashierNav from "../components/nav/CashierNav";

export default function CashierLayout() {
  return (
    <div className="flex flex-col">
      <CashierNav />

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
