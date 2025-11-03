import React, { createContext, useContext, useState, useEffect } from "react";
import { initialProducts } from "../data/productData";

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    return saved ? JSON.parse(saved) : initialProducts; // ✅ Load saved products if available
  });

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products)); // ✅ Save whenever updated
  }, [products]);

  return (
    <ProductContext.Provider value={{ products, setProducts }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext);
