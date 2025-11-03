import { Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Sidebar from "/src/components/Sidebar";
import Navbar from "../Navbar";


export default function AdminLayout() {
  const navigate = useNavigate();

  // Basic local login session check
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("adminLoggedIn");
    if (!isLoggedIn) navigate("/login");
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/login");
  }; 

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
       

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
