import React, { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Tag,
} from "lucide-react";

// Firebase Configuration - Imports from src/firebase.js
import { db } from "/src/firebase/config";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { toast } from "sonner";
import ProductFormModal from "../components/ProductFormModal";

// --- Inline UI Components (Stability) ---

const Button = ({ children, variant = "primary", size = "default", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600",
    icon: "p-2",
  };
  const sizes = {
    default: "h-9 px-4 py-2 text-sm",
    sm: "h-8 px-3 text-xs",
    icon: "h-9 w-9",
  };
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.default} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Input = ({ className = "", ...props }) => (
  <input
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${className}`}
    {...props}
  />
);

const Select = ({ value, onChange, options, placeholder, className = "" }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 w-full appearance-none items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
    >
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <div className="absolute right-3 top-2.5 pointer-events-none opacity-50">
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4" /></svg>
    </div>
  </div>
);

const Card = ({ children, className = "" }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm ${className}`}>
    {children}
  </div>
);

// --- Main Component ---

export default function ProductManagement() {
  // State
  const [products, setProducts] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStock, setFilterStock] = useState("all");

  // Fetch Products
  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
    });
    return () => unsub();
  }, []);

  // Handlers
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await deleteDoc(doc(db, "products", id));
      toast.success("Product deleted");
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setIsDialogOpen(true);
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStock =
      filterStock === "all" ||
      (filterStock === "in" && p.inStock) ||
      (filterStock === "out" && !p.inStock);
    return matchesSearch && matchesStock;
  });

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gray-50 min-h-screen">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Product Management</h1>
          <p className="text-gray-500 text-sm">Manage your inventory details and pricing</p>
        </div>

        <Button
          onClick={handleAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
        >
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by product title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="w-full sm:w-48">
            <Select
              value={filterStock}
              onChange={setFilterStock}
              options={[
                { value: "all", label: "All Stock" },
                { value: "in", label: "In Stock" },
                { value: "out", label: "Out of Stock" },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Products Table */}
      <Card className="overflow-hidden hidden sm:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b text-gray-600 font-medium">
              <tr>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">MRP</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Purchased</th>
                <th className="px-6 py-3">Discount</th>
                <th className="px-6 py-3">Net Profit</th>
                <th className="px-6 py-3">Stock</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-gray-500">No products found</td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const discount = (p.mrp || 0) - (p.price || 0);
                  const netProfit = (p.price || 0) - (p.purchasedAmount || 0);
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 font-medium text-gray-900">{p.title}</td>
                      <td className="px-6 py-3 text-gray-500"><span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs"><Tag className="w-3 h-3" /> {p.category}</span></td>
                      <td className="px-6 py-3 text-gray-500 line-through text-xs">₹{p.mrp}</td>
                      <td className="px-6 py-3 font-semibold text-gray-900">₹{p.price}</td>
                      <td className="px-6 py-3 text-gray-500">₹{p.purchasedAmount || 0}</td>
                      <td className="px-6 py-3 text-green-600 text-xs">₹{discount > 0 ? discount : 0}</td>
                      <td className={`px-6 py-3 font-medium ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ₹{netProfit}
                      </td>
                      <td className="px-6 py-3 font-mono">{p.stockCount || 0}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${p.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {p.inStock ? 'In Stock' : 'Out'}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}>
                          <Pencil className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}>
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile View Cards */}
      <div className="grid grid-cols-1 gap-4 sm:hidden">
        {filteredProducts.map((p) => {
          const discount = (p.mrp || 0) - (p.price || 0);
          const netProfit = (p.price || 0) - (p.purchasedAmount || 0);
          return (
            <Card key={p.id} className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{p.title}</h3>
                  <p className="text-xs text-gray-500">{p.category}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${p.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {p.inStock ? 'In Stock' : 'Out'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="space-y-1">
                  <div className="text-gray-500">MRP: <span className="line-through">₹{p.mrp}</span></div>
                  <div className="font-bold text-gray-900">Price: ₹{p.price}</div>
                  <div className="text-xs text-gray-500">Purchased: ₹{p.purchasedAmount || 0}</div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-green-600 text-xs">Disc: ₹{discount > 0 ? discount : 0}</div>
                  <div className={`font-medium ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    Profit: ₹{netProfit}
                  </div>
                  <div className="text-xs text-gray-500">Stock: <span className="font-mono font-medium">{p.stockCount || 0}</span></div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <Button variant="ghost" size="sm" className="text-blue-600" onClick={() => handleEdit(p)}>
                  <Pencil className="h-4 w-4 mr-1" /> Edit
                </Button>
                <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(p.id)}>
                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Product Form Modal */}
      <ProductFormModal
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        productToEdit={editingProduct}
      />

    </div>
  );
}