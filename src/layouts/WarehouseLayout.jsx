import { Outlet } from "react-router-dom";

import WarehouseNav from "../components/nav/WarehouseNav";

export default function CashierLayout() {
  return (
    <div className="flex flex-col">
      <WarehouseNav />

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
