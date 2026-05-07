import React, { useState } from "react";
import { Navigate, Outlet, Link, useLocation } from "react-router-dom";
import { 
  Home, 
  Package, 
  Users, 
  DollarSign, 
  IdCardLanyard, 
  Store, 
  Flag, 
  Settings, 
  LogOut, 
  Menu, 
  X 
} from "lucide-react";
// This imports the file you created in Step 1
import { useAuth } from '../context/AuthContext'; 

const AdminLayout = () => {
  const { currentUser, loading, logout } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Navigation Items Configuration
  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: <Home size={20} /> },
    { path: "/products", label: "Manage Products", icon: <Package size={20} /> },
    { path: "/customers", label: "Customers", icon: <Users size={20} /> },
    { path: "/purchase", label: "Purchase", icon: <Store size={20} /> },
    { path: "/employee", label: "Employees", icon: <IdCardLanyard size={20} /> },
    { path: "/billing", label: "Billing & Invoices", icon: <DollarSign size={20} /> },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-xl font-semibold text-blue-800 animate-pulse">
          Loading Admin Panel...
        </div>
      </div>
    );
  }

  // 2. Auth Guard
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // 3. Render Layout
  return (
    <div className="flex min-h-screen bg-gray-50">
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed lg:static top-0 left-0 z-40 w-64 bg-blue-800 text-white flex flex-col h-screen transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 shrink-0`} 
      >
        {/* Header */}
        <div className="p-6 border-b border-blue-700 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold tracking-wide">CrackersShop</h2>
            <p className="text-xs text-blue-200 uppercase tracking-wider mt-1">Admin Panel</p>
          </div>
          <button onClick={toggleSidebar} className="lg:hidden text-blue-200 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-blue-700 text-white shadow-md"
                        : "text-blue-100 hover:bg-blue-700/50 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    <span className="font-medium text-sm">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer / Logout */}
        <div className="p-4 border-t border-blue-700 bg-blue-900/30">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
              {currentUser.email?.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate text-white">Admin</p>
              <p className="text-xs text-blue-300 truncate w-40">{currentUser.email}</p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white text-sm font-medium transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-gray-200 p-4 flex items-center gap-4 sticky top-0 z-20">
          <button 
            onClick={toggleSidebar} 
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            <Menu size={24} />
          </button>
          <span className="font-semibold text-gray-800">Dashboard Menu</span>
        </header>

        {/* Content Outlet */}
        {/* GAP FIX: Removed 'mx-auto' and 'max-w' so content uses full width available */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="w-full"> 
            <Outlet />
          </div>
        </main>
      </div>
      
    </div>
  );
};

export default AdminLayout;