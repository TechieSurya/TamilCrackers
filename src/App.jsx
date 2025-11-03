import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./Navbar";
import { CartProvider } from "./context/CartContext";
import Login from "./pages/Login";

import Customers from "./pages/Customers";
import { ProductProvider } from "./context/ProductContext";
import DashBoard from "./pages/DashBoard";
import Billing from "./pages/Billing";
import InvoicePrint from "./pages/InvoicePrint";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Employees from "./pages/Employees";
import AdminLayout from "./layouts/AdminLayout";
import Products from "./components/Products";
import Expense from "./pages/Expense";

function App() {
  return (
    <BrowserRouter>
      <ProductProvider>
        <CartProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route element={<AdminLayout />}>
              <Route path="/dashboard" element={<DashBoard />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/expense" element={<Expense />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/invoice/:id" element={<InvoicePrint />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/products" element={<Products />} />
            </Route>
          </Routes>
        </CartProvider>
      </ProductProvider>
    </BrowserRouter>
  );
}

export default App;
