import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Home, Package, Users, DollarSign } from "lucide-react";

const Layout = () => {
  const location = useLocation();

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: <Home size={18} /> },
    { path: "/manageproduct", label: "Manage Products", icon: <Package size={18} /> },
    { path: "/customers", label: "Customer Management", icon: <Users size={18} /> },
    { path: "/incomeexpenses", label: "Income & Expenses", icon: <DollarSign size={18} /> },
    { path: "/dashboardpage", label: "DashBoard", icon: <DollarSign size={18} /> },
    { path: "/employees", label: "Employees", icon: <DollarSign size={18} /> },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-800 text-white flex flex-col">
        <div className="p-4 border-b border-blue-700">
          <h2 className="text-xl font-bold">Admin Panel</h2>
          <p className="text-sm text-blue-200">Business Management</p>
        </div>

        <nav className="flex-1 p-3">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-2 p-2 rounded-lg hover:bg-blue-700 transition ${
                    location.pathname === item.path ? "bg-blue-700" : ""
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Page Content */}
      <main className="flex-1 bg-gray-50 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
