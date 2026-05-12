import { Outlet } from "react-router-dom";

import BranchManagerNav from "../components/nav/BranchManagerNav";

export default function BranchManagerLayout() {
  return (
    <div className="flex flex-col">
      <BranchManagerNav />

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
