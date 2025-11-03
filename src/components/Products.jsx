import React, { useState, useEffect } from "react";
import { Search, Trash2, Edit, Home, Package, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { useProducts } from "/src/context/ProductContext";
import { collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "/src/firebase/config";

const Products = () => {
  const { products, setProducts } = useProducts();

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");

  const categories = [
    { value: "sound", label: "One Sound Crackers" },
    { value: "sparkles", label: "Sparkles" },
    { value: "combo", label: "Combo" },
    { value: "matchbox", label: "Match Box" },
    { value: "flowerpots", label: "Flower Pots" },
    { value: "twinklingstars", label: "Twinkling Stars" },
    { value: "groundchakkars", label: "Ground Chakkars" },
    { value: "colourcandels", label: "Colour Candels" },
    { value: "atombomb", label: "Atom Bomb" },
    { value: "rockets", label: "Rockets" },
    { value: "walahalf", label: "Wala Half" },
    { value: "walafull", label: "Wala Full" },
    { value: "megafountain", label: "Mega Fountain" },
    { value: "minifountain", label: "Mini Fountain" },
    { value: "adiyalpaperbomb", label: "Adiyal Paper Bomb" },
    { value: "megaarialfancy", label: "Mega Arial Fancy" },
    { value: "miniarialfancy", label: "Mini Arial Fancy" },
    { value: "fancynovel", label: "Fancy Novel" },
    { value: "specialspinner", label: "Special Spinner" },
    { value: "multicolorshort", label: "Multi Color Short" },
    { value: "dronewheel", label: "Drone Wheel" },
    { value: "specialmultishort", label: "Special Multi Short" },
    { value: "gun", label: "Gun" },
    { value: "giftbox", label: "Gift Box" },
  ];

  useEffect(() => {
  async function fetchProducts() {
    const querySnapshot = await getDocs(collection(db, "products"));
    const fetched = querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setProducts(fetched);
  }
  fetchProducts();
}, [setProducts]);

  const [formData, setFormData] = useState({
    img: null,
    name: "",
    price: "",
    mrp: "",
    inStock: true,
    category: "",
    brand: "",
  });

  const [brands, setBrands] = useState([
    { id: 1, name: "A1 Crackers" },
    { id: 2, name: "Super Fireworks" },
  ]);
  const [newBrand, setNewBrand] = useState("");

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setFormData({ ...formData, img: ev.target.result });
    reader.readAsDataURL(file);
  };

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  const newProduct = {
    ...formData,
    inStock: Boolean(formData.inStock),
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(collection(db, "products"), newProduct);
    setProducts([...products, { ...newProduct, id: docRef.id }]);
    setIsOpen(false);

    setFormData({
      img: null,
      name: "",
      price: "",
      mrp: "",
      inStock: true,
      category: "",
      brand: "",
    });
  } catch (err) {
    console.error("Error adding product:", err);
  }
};


  const handleDelete = async (id) => {
  try {
    await deleteDoc(doc(db, "products", id));
    setProducts(products.filter((p) => p.id !== id));
  } catch (err) {
    console.error("Error deleting product:", err);
  }
};


  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      status === "all"
        ? true
        : status === "instock"
        ? p.inStock === true
        : p.inStock === false;
    const matchesCategory = category === "all" ? true : p.category === category;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const addBrand = () => {
    if (newBrand.trim() === "") return;
    setBrands([...brands, { id: Date.now(), name: newBrand }]);
    setNewBrand("");
  };

  return (
    <div className="flex">

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="w-full max-w-6xl mx-auto py-4">

          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold">Crackers</h2>
              <p className="text-gray-500 text-sm">Manage your cracker inventory</p>
            </div>
            <p className="hover:underline text-blue-500 cursor-pointer font-semibold"
             onClick={() => setIsOpen(true)}>
              + Add Product
            </p>
          </div>

          {isOpen && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
              <div className="bg-white p-6 rounded-lg w-full max-w-2xl shadow-lg">
                <h2 className="text-xl font-bold mb-4">Add Product</h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block font-medium">Image</label>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="w-full p-2 border rounded-md" />
                    {formData.img && <img src={formData.img} className="h-16 mt-2 rounded" />}
                  </div>

                  <div>
                    <label className="block font-medium">Product Name</label>
                    <input type="text" name="name" value={formData.name} onChange={handleFormChange} className="w-full p-2 border rounded-md" required />
                  </div>

                  <div>
                    <label className="block font-medium">Price</label>
                    <input type="number" name="price" value={formData.price} onChange={handleFormChange} className="w-full p-2 border rounded-md" required />
                  </div>

                  <div>
                    <label className="block font-medium">MRP</label>
                    <input type="number" name="mrp" value={formData.mrp} onChange={handleFormChange} className="w-full p-2 border rounded-md" required />
                  </div>

                  <div>
                    <label className="block font-medium">Stock</label>
                    <select name="inStock" value={formData.inStock} onChange={(e) => setFormData({ ...formData, inStock: e.target.value === "true" })} className="w-full p-2 border rounded-md">
                      <option value="true">In Stock</option>
                      <option value="false">Out of Stock</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium">Category</label>
                    <select name="category" value={formData.category} onChange={handleFormChange} className="w-full p-2 border rounded-md" required>
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium">Brand</label>
                    <select name="brand" value={formData.brand} onChange={handleFormChange} className="w-full p-2 border rounded-md" required>
                      <option value="">Select brand</option>
                      {brands.map((b) => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-2 flex justify-end gap-3 mt-4">
                    <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 bg-gray-300 rounded-md">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md">Add Product</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 rounded-md p-3">
            <div className="flex items-center border rounded-md px-3 py-2 w-full sm:w-1/2 lg:flex-1">
              <Search size={18} className="text-gray-500 mr-2" />
              <input type="text" placeholder="Search crackers..." value={search} onChange={(e) => setSearch(e.target.value)} className="outline-none w-full text-sm" />
            </div>

            <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded-md px-3 py-2 text-sm">
              <option value="all">All</option>
              <option value="instock">In Stock</option>
              <option value="outofstock">Out of Stock</option>
            </select>

            <select value={category} onChange={(e) => setCategory(e.target.value)} className="border rounded-md px-3 py-2 text-sm">
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div className="mt-6 bg-white p-6 rounded shadow-lg">
            <table className="w-full">
              <thead className="bg-blue-100">
                <tr>
                  <th className="p-2">Image</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Price</th>
                  <th className="p-2">MRP</th>
                  <th className="p-2">Stock</th>
                  <th className="p-2">Category</th>
                  <th className="p-2">Brand</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
            </table>

            <div className="max-h-96 overflow-y-auto">
              <table className="w-full">
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="border-t hover:bg-gray-50">
                      <td className="p-2">
                        <img src={p.img} className="h-12 w-12 rounded-md" />
                      </td>
                      <td className="p-2">{p.name}</td>
                      <td className="p-2">{p.price}</td>
                      <td className="p-2">{p.mrp}</td>
                      <td className="p-2">{p.inStock ? "✅ Yes" : "❌ No"}</td>
                      <td className="p-2">{categories.find(c => c.value === p.category)?.label}</td>
                      <td className="p-2">{p.brand}</td>
                      <td className="p-2">
                        <button onClick={() => handleDelete(p.id)} className="text-red-600">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-3">Manage Brands</h2>
            <div className="flex gap-2 mb-3">
              <input type="text" value={newBrand} onChange={(e) => setNewBrand(e.target.value)} className="border p-2 rounded-md" placeholder="Enter brand name" />
              <button onClick={addBrand} className="bg-green-600 text-white px-4 py-2 rounded-md">+ Add</button>
            </div>

            <ul className="space-y-2">
              {brands.map((b) => (
                <li key={b.id} className="flex justify-between p-2 border rounded-md">
                  {b.name}
                  <button onClick={() => setBrands(brands.filter((x) => x.id !== b.id))} className="text-red-500">❌</button>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Products;
