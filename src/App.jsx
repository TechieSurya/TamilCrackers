import './App.css';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from './pages/Home';
import Navbar from './Navbar';
import { CartProvider } from './context/CartContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ManageProduct from './components/ManageProduct';
import Customers from './components/Customers';
import IncomeExpenses from './components/IncomeExpenses';
import { ProductProvider } from './context/ProductContext';

function App() {
  return (
    <BrowserRouter>
      <ProductProvider>
        <CartProvider>
          <Navbar />
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/login' element={<Login />} />
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/manageproduct" element={<ManageProduct />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/incomeexpenses" element={<IncomeExpenses />} />
            </Route>
          </Routes>
        </CartProvider>
      </ProductProvider>
    </BrowserRouter>
  );
}

export default App;
