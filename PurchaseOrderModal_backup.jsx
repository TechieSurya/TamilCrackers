import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, Search, X, Save } from "lucide-react";

// Firebase Imports
import { db } from "/src/firebase/config";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  where,
  getDocs,
  deleteDoc,
  Timestamp
} from "firebase/firestore";
import { toast } from "sonner";
import SearchableSelect from "../components/SearchableSelect";
import ProductFormModal from "../components/ProductFormModal";

// --- Inline UI Components (Stability) ---
const Button = ({ children, variant = "primary", size = "default", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-red-600",
  };
  const sizes = {
    default: "h-9 px-4 py-2 text-sm",
    sm: "h-8 px-3 text-xs",
    icon: "h-9 w-9 p-2",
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
    className={`flex min-h-20 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    {...props}
  />
);

const Select = ({ value, onChange, options, placeholder, className = "" }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={onChange}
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
      {/* Chevron Down Icon */}
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4" /></svg>
    </div>
  </div>
);

// --- Main Component ---

export default function PurchaseOrderModal({ isOpen, onClose, onSubmit, order }) {
  // -- State --
  const [vendors, setVendors] = useState([]);
  const [vendorSearch, setVendorSearch] = useState("");
  const [showVendorList, setShowVendorList] = useState(false);
  const vendorWrapperRef = useRef(null);

  const [products, setProducts] = useState([]);
  import React, { useState, useEffect, useRef } from "react";
  import { Plus, Trash2, Search, X, Save } from "lucide-react";

  // Firebase Imports
  import { db } from "/src/firebase/config";
  import {
    doc,
    getDoc,
    updateDoc,
    collection,
    onSnapshot,
    query,
    orderBy,
    addDoc,
    serverTimestamp,
    where,
    getDocs,
    deleteDoc,
    Timestamp
  } from "firebase/firestore";
  import { toast } from "sonner";
  import SearchableSelect from "../components/SearchableSelect";
  import ProductFormModal from "../components/ProductFormModal";

  // --- Inline UI Components (Stability) ---
  const Button = ({ children, variant = "primary", size = "default", className = "", ...props }) => {
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
      outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
      ghost: "hover:bg-gray-100 text-red-600",
    };
    const sizes = {
      default: "h-9 px-4 py-2 text-sm",
      sm: "h-8 px-3 text-xs",
      icon: "h-9 w-9 p-2",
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
      className={`flex min-h-20 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      {...props}
    />
  );

  const Select = ({ value, onChange, options, placeholder, className = "" }) => (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={onChange}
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
        {/* Chevron Down Icon */}
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4" /></svg>
      </div>
    </div>
  );

  // --- Main Component ---

  export default function PurchaseOrderModal({ isOpen, onClose, onSubmit, order }) {
    // -- State --
    const [vendors, setVendors] = useState([]);
    const [vendorSearch, setVendorSearch] = useState("");
    const [showVendorList, setShowVendorList] = useState(false);
    const vendorWrapperRef = useRef(null);

    const [products, setProducts] = useState([]);

    // Product Creation State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [activeLineItemIndex, setActiveLineItemIndex] = useState(null);
    const [newProductSearchTerm, setNewProductSearchTerm] = useState("");

    const [formData, setFormData] = useState({
      vendorId: "",
      vendorName: "",
      poNumber: "",
      poDate: new Date().toISOString().split("T")[0],
      expectedDeliveryDate: "",
      status: "Draft",
      termsAndConditions: "",
      notes: "",
      paidAmount: 0,
    });

    const [items, setItems] = useState([
      {
        id: crypto.randomUUID(),
        productId: "",
        description: "",
        quantity: 1,
        unit: "pcs",
        rate: 0,
        taxPercentage: 18,
        amount: 0,
      },
    ]);

    const [totals, setTotals] = useState({ subtotal: 0, totalTax: 0, totalAmount: 0 });
    v.companyName?.toLowerCase().includes(vendorSearch.toLowerCase())
  );

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
        <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col">

          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800">
              {order ? "Edit Purchase Order" : "Create Purchase Order"}
            </h2>
            <Button variant="ghost" onClick={onClose} size="icon">
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <form id="po-form" onSubmit={handleSubmit} className="space-y-8">

              {/* Top Section: Vendor & Dates */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Vendor Search */}
                <div className="relative" ref={vendorWrapperRef}>
                  <Label>Vendor <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search Vendor..."
                      className="pl-9"
                      value={vendorSearch}
                      onChange={(e) => { setVendorSearch(e.target.value); setShowVendorList(true); }}
                      onFocus={() => setShowVendorList(true)}
                      required
                    />
                  </div>
                  {showVendorList && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {filteredVendors.length > 0 ? filteredVendors.map(v => (
                        <div
                          key={v.id}
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm"
                          onClick={() => handleVendorSelect(v)}
                        >
                          {v.companyName}
                        </div>
                      )) : (
                        <div className="px-4 py-2 text-sm text-gray-500">No vendors found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Dates */}
                <div>
                  <Label>PO Date <span className="text-red-500">*</span></Label>
                  <Input
                    type="date"
                    value={formData.poDate}
                    onChange={(e) => setFormData({ ...formData, poDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Expected Delivery <span className="text-red-500">*</span></Label>
                  <Input
                    type="date"
                    value={formData.expectedDeliveryDate}
                    onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Status & Terms */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label>Status</Label>
                  <Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    options={[
                      { value: "Draft", label: "Draft" },
                      { value: "Sent", label: "Sent" },
                      { value: "Partially Received", label: "Partially Received" },
                      { value: "Fully Received", label: "Fully Received" },
                      { value: "Closed", label: "Closed" },
                      { value: "Cancelled", label: "Cancelled" },
                    ]}
                  />
                </div>
              </div>

              {/* Items Section */}
              <div className="border rounded-lg overflow-hidden shadow-sm">
                <div className="bg-gray-50 px-4 py-3 border-b flex justify-between items-center">
                  <h3 className="font-semibold text-gray-700">Line Items</h3>
                  <Button type="button" size="sm" onClick={addItem} className="gap-1">
                    <Plus className="h-4 w-4" /> Add Item
                  </Button>
                </div>

                {/* Desktop View (Table) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white text-gray-500 font-medium border-b">
                      <tr>
                        <th className="px-4 py-3 w-[30%]">Product</th>
                        <th className="px-4 py-3 w-[10%]">Qty</th>
                        <th className="px-4 py-3 w-[10%]">Unit</th>
                        <th className="px-4 py-3 w-[15%]">Rate</th>
                        <th className="px-4 py-3 w-[10%]">Tax %</th>
                        <th className="px-4 py-3 w-[15%] text-right">Amount</th>
                        <th className="px-4 py-3 w-[5%]"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {items.map((item, index) => (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-2">
                            <SearchableSelect
                              value={item.productId}
                              onChange={(val) => handleProductSelect(index, val)}
                              options={products.map(p => ({ value: p.id, label: p.title }))}
                              placeholder="Select Product"
                              onCreate={(term) => handleCreateProduct(term, index)}
                            />
                          </td>
                          <td className="px-4 py-2">
                            <Input
                              type="number" min="1"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-2">
                            <Input
                              value={item.unit}
                              onChange={(e) => handleItemChange(index, "unit", e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-2">
                            <Input
                              type="number" min="0"
                              value={item.rate}
                              onChange={(e) => handleItemChange(index, "rate", e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-2">
                            <Input
                              type="number" min="0"
                              value={item.taxPercentage}
                              onChange={(e) => handleItemChange(index, "taxPercentage", e.target.value)}
                            />
                          </td>
                          <td className="px-4 py-2 text-right font-medium text-gray-900">
                            {Number(item.amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                          </td>
                          <td className="px-4 py-2 text-center">
                            <Button variant="ghost" size="icon" onClick={() => removeItem(index)} disabled={items.length === 1}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile View (Cards) */}
                <div className="md:hidden space-y-4 p-4 bg-gray-50">
                  {items.map((item, index) => (
                    <div key={item.id} className="bg-white p-4 rounded-lg border shadow-sm space-y-3 relative">
                      <div className="absolute top-2 right-2">
                        <Button variant="ghost" size="icon" onClick={() => removeItem(index)} disabled={items.length === 1} className="h-8 w-8 text-red-500 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-1 pr-8">
                        <Label className="text-xs text-gray-500 uppercase">Product</Label>
                        <SearchableSelect
                          value={item.productId}
                          onChange={(val) => handleProductSelect(index, val)}
                          options={products.map(p => ({ value: p.id, label: p.title }))}
                          placeholder="Select Product"
                          onCreate={(term) => handleCreateProduct(term, index)}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-gray-500 uppercase">Qty</Label>
                          <Input
                            type="number" min="1"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500 uppercase">Unit</Label>
                          <Input
                            value={item.unit}
                            onChange={(e) => handleItemChange(index, "unit", e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-xs text-gray-500 uppercase">Rate</Label>
                          <Input
                            type="number" min="0"
                            value={item.rate}
                            onChange={(e) => handleItemChange(index, "rate", e.target.value)}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500 uppercase">Tax %</Label>
                          <Input
                            type="number" min="0"
                            value={item.taxPercentage}
                            onChange={(e) => handleItemChange(index, "taxPercentage", e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-500">Line Total</span>
                        <span className="text-lg font-bold text-gray-900">
                          {Number(item.amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Section: Notes & Totals */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <Label>Terms & Conditions</Label>
                    <Textarea
                      value={formData.termsAndConditions}
                      onChange={(e) => setFormData({ ...formData, termsAndConditions: e.target.value })}
                      placeholder="Enter payment terms, delivery conditions, etc."
                    />
                  </div>
                  <div>
                    <Label>Internal Notes</Label>
                    <Textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Private notes for internal use"
                    />
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg border h-fit space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>{totals.subtotal.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Total Tax</span>
                    <span>{totals.totalTax.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-3 mt-1">
                    <span>Grand Total</span>
                    <span>{totals.totalAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                  </div>
                </div>
              </div>

            </form>
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" form="po-form">
              <Save className="w-4 h-4 mr-2" /> {order ? "Update Order" : "Create Order"}
            </Button>
          </div>

        </div>

        {/* Product Creation Modal */}
        <ProductFormModal
          isOpen={isProductModalOpen}
          onClose={() => setIsProductModalOpen(false)}
          onSuccess={handleProductCreated}
          productToEdit={newProductSearchTerm ? { title: newProductSearchTerm } : null}
        />

      </div>
    );
  }
