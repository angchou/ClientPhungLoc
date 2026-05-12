import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="flex">
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}
