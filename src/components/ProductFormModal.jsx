import React, { useState, useEffect } from "react";
import { X, Save } from "lucide-react";
import { db } from "/src/firebase/config";
import {
    collection,
    addDoc,
    updateDoc,
    doc,
    Timestamp,
    onSnapshot,
    query,
    orderBy,
    where,
    getDocs
} from "firebase/firestore";
import { toast } from "sonner";
import SearchableSelect from "./SearchableSelect";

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

const Label = ({ children, className = "" }) => (
    <label className={`text-sm font-medium leading-none mb-1.5 block text-gray-700 ${className}`}>
        {children}
    </label>
);

const Textarea = ({ className = "", ...props }) => (
    <textarea
        className={`flex min-h-20 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${className}`}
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

export default function ProductFormModal({ isOpen, onClose, productToEdit = null, onSuccess }) {
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [formData, setFormData] = useState({
        title: "",
        brand: "",
        mrp: "",
        price: "",
        purchasedAmount: "",
        category: "",
        stockCount: "0",
        inStock: "in",
        description: "",
    });

    // Fetch Categories & Brands
    useEffect(() => {
        const qCat = query(collection(db, "categories"), orderBy("name", "asc"));
        const unsubCategories = onSnapshot(qCat, (snapshot) => {
            const cats = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setCategories(cats);
        });

        const qBrand = query(collection(db, "brands"), orderBy("name", "asc"));
        const unsubBrands = onSnapshot(qBrand, (snapshot) => {
            const brandList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setBrands(brandList);
        });

        return () => {
            unsubCategories();
            unsubBrands();
        };
    }, []);

    useEffect(() => {
        if (productToEdit) {
            setFormData({
                title: productToEdit.title || "",
                brand: productToEdit.brand || "",
                mrp: productToEdit.mrp || "",
                price: productToEdit.price || "",
                purchasedAmount: productToEdit.purchasedAmount || "",
                category: productToEdit.category || "",
                stockCount: typeof productToEdit.stockCount === "number" ? String(productToEdit.stockCount) : "0",
                inStock: productToEdit.inStock ? "in" : "out",
                description: productToEdit.description || "",
            });
        } else {
            setFormData({
                title: "",
                brand: "",
                mrp: "",
                price: "",
                purchasedAmount: "",
                category: "",
                stockCount: "0",
                inStock: "in",
                description: "",
            });
        }
    }, [productToEdit, isOpen]);

    const handleCreateCategory = async (newVal) => {
        const trimmed = newVal.trim();
        if (!trimmed) return;

        const exists = categories.some(c => c.name.toLowerCase() === trimmed.toLowerCase());
        if (!exists) {
            try {
                await addDoc(collection(db, "categories"), {
                    name: trimmed,
                    createdAt: Timestamp.now()
                });
                toast.success(`Category '${trimmed}' created`);
            } catch (err) {
                console.error(err);
                toast.error("Failed to create category");
                return;
            }
        }
        setFormData(prev => ({ ...prev, category: trimmed }));
    };

    const handleCreateBrand = async (newVal) => {
        const trimmed = newVal.trim();
        if (!trimmed) return;

        const exists = brands.some(b => b.name.toLowerCase() === trimmed.toLowerCase());
        if (!exists) {
            try {
                await addDoc(collection(db, "brands"), {
                    name: trimmed,
                    createdAt: Timestamp.now()
                });
                toast.success(`Brand '${trimmed}' created`);
            } catch (err) {
                console.error(err);
                toast.error("Failed to create brand");
                return;
            }
        }
        setFormData(prev => ({ ...prev, brand: trimmed }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        console.log("Starting handleSave...");
        console.log("FormData:", formData);

        try {
            // Validate required fields
            console.log("Step 1: Validation");
            const title = formData.title?.trim();
            if (!title) {
                toast.error("⚠️ Please enter a product title");
                return;
            }

            const category = formData.category?.trim();
            if (!category) {
                toast.error("⚠️ Please select or create a category");
                return;
            }

            const mrp = parseFloat(formData.mrp);
            if (!mrp || mrp <= 0) {
                toast.error("⚠️ Please enter a valid MRP");
                return;
            }

            const price = parseFloat(formData.price);
            if (!price || price <= 0) {
                toast.error("⚠️ Please enter a valid selling price");
                return;
            }

            const purchasedAmount = parseFloat(formData.purchasedAmount);
            if (!purchasedAmount || purchasedAmount <= 0) {
                toast.error("⚠️ Please enter a valid purchased price");
                return;
            }

            // Check for duplicate products
            console.log("Step 2: Duplicate Check");
            try {
                const productsRef = collection(db, "products");
                const q = query(productsRef, where("title", "==", title));
                const querySnapshot = await getDocs(q);

                const duplicate = querySnapshot.docs.find(doc => {
                    if (productToEdit && doc.id === productToEdit.id) return false;

                    const data = doc.data();
                    const existingBrand = (data.brand || "").toLowerCase();
                    const newBrand = (formData.brand || "").toLowerCase();
                    const existingCategory = (data.category || "").toLowerCase();
                    const newCategory = category.toLowerCase();

                    return existingBrand === newBrand && existingCategory === newCategory;
                });

                if (duplicate) {
                    const brandText = formData.brand ? ` (Brand: ${formData.brand})` : "";
                    toast.error(`❌ Product "${title}"${brandText} in "${category}" already exists!`);
                    return;
                }
            } catch (dupError) {
                console.error("Error in duplicate check:", dupError);
                // Continue saving if duplicate check fails (optional, but safer for debugging)
            }

            console.log("Step 3: Preparing Data");
            const currentStock = productToEdit && typeof productToEdit.stockCount === "number"
                ? productToEdit.stockCount
                : 0;

            const productData = {
                title: title,
                brand: formData.brand || "",
                mrp: mrp,
                price: price,
                purchasedAmount: purchasedAmount,
                category: category,
                stockCount: currentStock,
                inStock: currentStock > 0 ? true : formData.inStock === "in",
                description: formData.description || "",
                updatedAt: Timestamp.now(),
            };

            console.log("Step 4: Saving to Firestore");
            let savedProduct;

            // Robust check for editing mode
            const isEditing = productToEdit && productToEdit.id;

            if (isEditing) {
                console.log("Updating existing product:", productToEdit.id);
                const productRef = doc(db, "products", productToEdit.id);
                await updateDoc(productRef, productData);
                savedProduct = { id: productToEdit.id, ...productData };
                toast.success("✅ Product updated successfully");
            } else {
                console.log("Creating new product");
                const docRef = await addDoc(collection(db, "products"), {
                    ...productData,
                    createdAt: Timestamp.now(),
                });
                savedProduct = { id: docRef.id, ...productData };
                toast.success("✅ Product added successfully");
            }

            console.log("Step 5: Success Callback");
            if (onSuccess) onSuccess(savedProduct);
            onClose();
        } catch (error) {
            console.error("Error saving product:", error);
            console.error("Stack trace:", error.stack);

            // Specific error handling for the "indexOf" error which usually means invalid path
            if (error.message && error.message.includes("indexOf")) {
                toast.error("❌ System Error: Invalid product ID. Please refresh and try again.");
            } else {
                toast.error(`❌ Error: ${error.message}`);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">{productToEdit ? "Edit Product" : "Add New Product"}</h2>
                        <p className="text-xs text-gray-500">Enter product details below</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="p-6 overflow-y-auto">
                    <form id="product-form-modal" onSubmit={handleSave} className="space-y-4">
                        <div>
                            <Label>Product Title</Label>
                            <Input
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g. 1000 Wala"
                                required
                            />
                        </div>

                        <div>
                            <Label>Brand</Label>
                            <SearchableSelect
                                value={formData.brand}
                                onChange={(val) => setFormData({ ...formData, brand: val })}
                                options={(Array.isArray(brands) ? brands : []).map(b => ({ value: b.name, label: b.name }))}
                                placeholder="Select or Create Brand"
                                onCreate={handleCreateBrand}
                                className="w-full"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Category</Label>
                                <SearchableSelect
                                    value={formData.category}
                                    onChange={(val) => setFormData({ ...formData, category: val })}
                                    options={(Array.isArray(categories) ? categories : []).map(c => ({ value: c.name, label: c.name }))}
                                    placeholder="Select or Create Category"
                                    onCreate={handleCreateCategory}
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <Label>Stock Count</Label>
                                <Input
                                    value={formData.stockCount}
                                    disabled
                                    className="bg-gray-50 text-gray-500"
                                    title="Controlled by Purchase Orders"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label>MRP (₹)</Label>
                                <Input
                                    type="number"
                                    value={formData.mrp}
                                    onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label>Selling Price (₹)</Label>
                                <Input
                                    type="number"
                                    value={formData.price}
                                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label>Purchased (₹)</Label>
                                <Input
                                    type="number"
                                    value={formData.purchasedAmount}
                                    onChange={(e) => setFormData({ ...formData, purchasedAmount: e.target.value })}
                                    placeholder="Cost Price"
                                />
                            </div>
                        </div>

                        {/* Calculations Display */}
                        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Discount:</span>
                                <span className="font-medium text-green-600">
                                    ₹{Math.max((parseFloat(formData.mrp) || 0) - (parseFloat(formData.price) || 0), 0).toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-500">Net Profit:</span>
                                <span className={`font-medium ${(parseFloat(formData.price) || 0) - (parseFloat(formData.purchasedAmount) || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    ₹{((parseFloat(formData.price) || 0) - (parseFloat(formData.purchasedAmount) || 0)).toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <div>
                            <Label>Stock Status</Label>
                            <Select
                                value={formData.inStock}
                                onChange={(val) => setFormData({ ...formData, inStock: val })}
                                options={[
                                    { value: "in", label: "In Stock" },
                                    { value: "out", label: "Out of Stock" },
                                ]}
                            />
                        </div>

                        <div>
                            <Label>Description</Label>
                            <Textarea
                                rows={3}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Optional details about the product..."
                            />
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" form="product-form-modal">
                        <Save className="h-4 w-4 mr-2" /> Save Product
                    </Button>
                </div>
            </div>
        </div>
    );
}
