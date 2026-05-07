import React, {useState} from "react";
import { ShoppingCart } from "lucide-react";
import logo from "/src/assets/viranthunai.jpg"; // your logo image

import { useCart } from "./context/CartContext";
import CartDrawer from "./context/CartDrawer";

const Navbar = () => {
    const { cartItems } = useCart();
  const [isCartOpen, setCartOpen] = useState(false);


  return (
    <header className="w-full flex items-center justify-between px-8 py-3 bg-white shadow-sm">
      {/* Logo Section */}
      <div className="flex items-center space-x-3">
        <img src={logo} alt="Logo" className="h-26 w-auto" />
      </div>

      {/* Right Section 
      <div className="flex items-center space-x-6 text-sm text-gray-800">
        <a href="#contact" className="hover:text-red-600 font-medium">
          Contact Us
        </a>
        <p className="font-medium">Cell: 8248802509</p> </div>*/}

        <button className="relative cursor-pointer" onClick={() => setCartOpen(true)}>
          <ShoppingCart className="h-6 w-6 text-gray-700 hover:text-red-600" />
          {cartItems.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-[#f3bd4a] text-white text-xs rounded-full px-1.5">
              {cartItems.length}
            </span>
          )}
        </button>
         <CartDrawer isOpen={isCartOpen} onClose={() => setCartOpen(false)} />
      
    </header>
  );
};

export default Navbar;
