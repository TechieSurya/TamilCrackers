import React from "react";
import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";

const ProductSection = () => {
  const { products } = useProducts(); // ✅ Get all added products
  const { addToCart } = useCart();

  // ✅ Group products by category
  const groupedProducts = products.reduce((acc, product) => {
    if (!acc[product.category]) acc[product.category] = [];
    acc[product.category].push(product);
    return acc;
  }, {});

  // ✅ Category names to readable titles
  const categoryTitles = {
    sound: "One Sound Crackers",
    sparkles: "Sparkles Crackers",
    combo: "Combo Packs",
    matchbox: "Match Box",
    flowerpots: "Flower Pots",
    twinklingstars: "Twinkling Stars",
    groundchakkars: "Ground Chakkars",
    colourcandels: "Colour Candles",
    atombomb: "Atom Bomb",
    rockets: "Rockets",
    walahalf: "Wala Half",
    walafull: "Wala Full",
    megafountain: "Mega Fountain",
    minifountain: "Mini Fountain",
    adiyalpaperbomb: "Adiyal Paper Bomb",
    megaarialfancy: "Mega Aerial Fancy",
    miniarialfancy: "Mini Aerial Fancy",
    fancynovel: "Fancy Novel",
    specialspinner: "Special Spinner",
    multicolorshort: "Multi Color Short",
    dronewheel: "Drone Wheel",
    specialmultishort: "Special Multi Short",
    gun: "Gun",
    giftbox: "Gift Box",
  };

  return (
    <div className="w-full px-6 py-10">
      {Object.keys(groupedProducts).length === 0 ? (
        <p className="text-center text-gray-500 text-lg">
          No products available. Please add from Admin Dashboard.
        </p>
      ) : (
        Object.entries(groupedProducts).map(([category, items]) => (
          <div key={category} className="mb-12">
            {/* Category Title */}
            <h2 className="text-2xl font-bold text-center mb-8">
              {categoryTitles[category] || category}
            </h2>

            {/* Product Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 justify-center">
              {items.map((product) => (
                <div
                  key={product.id}
                  className="bg-white shadow-lg rounded-2xl p-5 flex flex-col justify-between items-center transition hover:shadow-2xl"
                >
                  {/* Image */}
                  <img
                    src={product.img}
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />

                  {/* Product Info */}
                  <div className="text-center">
                    <h3 className="font-bold text-lg mb-1">{product.name}</h3>
                    <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
                    <div className="flex justify-center items-center gap-3 mb-1">
                      <span className="text-red-600 font-semibold">
                        ₹{product.price}
                      </span>
                      <span className="line-through text-gray-400 text-sm">
                        ₹{product.mrp}
                      </span>
                    </div>
                    <p
                      className={`text-sm mb-4 ${
                        product.inStock ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {product.inStock ? "In Stock" : "Out of Stock"}
                    </p>
                  </div>

                  {/* Add to Cart */}
                  <button
                    onClick={() => addToCart(product)}
                    disabled={!product.inStock}
                    className={`${
                      product.inStock
                        ? "bg-amber-500 hover:bg-[#eca60d]"
                        : "bg-gray-400 cursor-not-allowed"
                    } text-white font-medium py-2 px-6 rounded-md hover:scale-105 transition`}
                  >
                    Add to Cart
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default ProductSection;
