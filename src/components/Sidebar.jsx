import React from "react";
import {
  LayoutDashboard,
  Package,
  Users,
  DollarSign,
  FileText,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const menu = [
    { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/" },
    { name: "Products", icon: <Package size={18} />, path: "/products" },
    { name: "Customers", icon: <Users size={18} />, path: "/customers" },
    { name: "Expenses", icon: <DollarSign size={18} />, path: "/expenses" },
    { name: "Reports", icon: <FileText size={18} />, path: "/reports" },
  ];

  return (
    <div className="h-screen w-64 bg-white border-r shadow-sm flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold text-blue-600">Admin Panel</h1>
        <p className="text-sm text-gray-500 mt-1">Business Management</p>
      </div>

      {/* Menu */}
      <div className="flex-1 p-4">
        {menu.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 mb-2 rounded-lg font-medium transition ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
