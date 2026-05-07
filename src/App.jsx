import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./Navbar";
import { CartProvider } from "./context/CartContext";
import Login from "./pages/Login";
import { ProductProvider } from "./context/ProductContext";
import DashBoard from "./pages/DashBoard";
import Billing from "./pages/Billing";
import InvoicePrint from "./pages/InvoicePrint";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Employees from "./pages/Employees";
import AdminLayout from "./layouts/AdminLayout";
import Expense from "./pages/Expense";
import CustomerModule from "./modules/customers/CustomerModule";
import EmployeeManagementModule from "./modules/employee/EmployeeManagementModule";
import { Toaster } from "sonner"; 
import PaymentsModule from "./modules/accounting/PaymentsModule";
import ProductManagement from "./pages/ProductManagement";
import PurchaseModule from "./modules/purchase/PurchaseModule";
import { AuthProvider } from "./context/AuthContext"; // <-- Import the new AuthProvider

function App() {
  return (
    <BrowserRouter>
      {/* 🛑 WRAP EVERYTHING WITH AUTH PROVIDER */}
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            {/* Navbar is often placed outside AuthProvider if it needs to show up everywhere, 
                but we'll keep it here for compatibility with your original structure. */}
            <Navbar /> 
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route element={<AdminLayout />}>
                <Route path="/dashboard" element={<DashBoard />} />
                <Route path="/employee" element={<EmployeeManagementModule />} />
                <Route path="/customers" element={<CustomerModule />} />
                <Route path="/expense" element={<Expense />} />
                <Route path="/billing" element={<PaymentsModule />} />
                <Route path="/invoice/:id" element={<InvoicePrint />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/purchase" element={<PurchaseModule />} />
                <Route path="/products" element={<ProductManagement />} />
              </Route>
            </Routes>

            {/* Global Toast Notifications */}
            <Toaster position="top-right" richColors closeButton />
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;