import React from "react";
import { X } from "lucide-react";
import { useCart } from "./CartContext";

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, increaseQty, decreaseQty, total } =
    useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="bg-white w-80 md:w-96 h-full shadow-lg p-6 overflow-y-auto transition-transform">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Shopping Cart</h2>
          <button onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <p className="text-gray-500 text-center mt-10">Cart is empty</p>
        ) : (
          <>
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 mb-4 border-b pb-3"
              >
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-16 h-16 rounded object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-medium">{item.name}</h4>
                  <p className="text-blue-600 font-semibold">₹{item.price}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      onClick={() => decreaseQty(item.id)}
                      className="border px-2 rounded"
                    >
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button
                      onClick={() => increaseQty(item.id)}
                      className="border px-2 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.id)}>×</button>
              </div>
            ))}

            <div className="mt-6 border-t pt-4">
              <div className="flex justify-between font-semibold text-lg">
                <span>Total:</span>
                <span>₹{total}</span>
              </div>

              <button
                onClick={() =>
                  window.open(
                    `https://wa.me/91XXXXXXXXXX?text=I want to order total ₹${total}`,
                    "_blank"
                  )
                }
                className="mt-4 w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded font-medium"
              >
                Checkout via WhatsApp
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
