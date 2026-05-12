import { Outlet } from "react-router-dom";

import ManagerNav from "../components/nav/ManagerNav";

export default function CashierLayout() {
  return (
    <div className="flex flex-col">
      <ManagerNav />

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
