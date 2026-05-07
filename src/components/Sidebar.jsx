import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  IdCardLanyard,
  Users,
  DollarSign,
  Menu,
  X,
  ShoppingBag,
  Store,
} from "lucide-react";

// Note: Removed unused icons (Flag, Settings) to keep imports clean.

const links = [
  { to: "/dashboard", label: "Dashboard", icon: <Home size={18} /> },
  { to: "/customers", label: "Customers", icon: <Users size={18} /> },
  { to: "/products", label: "Products", icon: <ShoppingBag size={18} /> },
  { to: "/purchase", label: "Purchase", icon: <Store size={18} /> },
  { to: "/employee", label: "Employee Management", icon: <IdCardLanyard size={18} /> },
  { to: "/billing", label: "Payments & Invoices", icon: <DollarSign size={18} /> },
  // Adding Settings and Reports which were in App.jsx routes but missing here
  { to: "/reports", label: "Reports", icon: <DollarSign size={18} /> },
  { to: "/settings", label: "Settings", icon: <ShoppingBag size={18} /> },
];

export default function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static top-0 left-0 z-40 w-64 bg-white border-r border-gray-200 text-gray-700 min-h-screen p-4 transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-semibold text-gray-500 tracking-wider">
            ADMIN NAVIGATION
          </h2>
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-gray-400 hover:text-gray-600 transition p-1 rounded-full hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Links */}
        <ul className="space-y-1">
          {links.map((l) => {
            const isActive = location.pathname === l.to;
            return (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={() => toggleSidebar(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`transition ${
                        isActive ? "text-white" : "text-gray-500 group-hover:text-blue-700"
                      }`}
                    >
                      {l.icon}
                    </div>
                    <span>{l.label}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        
        {/* User/Logout Section */}
         <div className="absolute bottom-0 left-0 w-full p-4 border-t border-gray-100">
            {/* Logout logic will go here */}
            <button
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
            >
                <DollarSign size={18} /> {/* Using DollarSign temporarily, replace with LogOut icon */}
                Logout
            </button>
         </div>
         
      </aside>
    </>
  );
}