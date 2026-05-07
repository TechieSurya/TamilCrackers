import React, { useState, useEffect, useRef } from "react";
import { Plus, Trash2, Save, X, Percent, IndianRupee, Search, UserPlus, Check } from "lucide-react";
// Using relative import to connect to the firebase file created above
import { db } from "/src/firebase/config";
import { collection, getDocs, doc, updateDoc, addDoc, onSnapshot, query, orderBy, serverTimestamp, where, deleteDoc } from "firebase/firestore";
import { toast } from "sonner";
import { deductStockFIFO, revertStockForInvoice } from "/src/services/inventoryService";
import ProductAutocomplete from "/src/components/ProductAutocomplete";
import ProductFormModal from "/src/components/ProductFormModal";
import SearchableSelect from "/src/components/SearchableSelect";
import CustomerFormModal from "/src/modules/customers/shared/CustomerFormModal";

// --- Inline UI Components (Stability) ---

const Button = ({ children, variant = "primary", size = "default", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600",
    success: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
  };
  const sizes = {
    default: "h-9 px-4 py-2",
    sm: "h-8 px-3 text-xs",
    icon: "h-9 w-9 p-2",
  };
  return (
    <button
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:pointer-events-none ${variants[variant] || variants.primary} ${sizes[size] || sizes.default} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

const Input = ({ className = "", ...props }) => (
  <input
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100 ${className}`}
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
    className={`flex min-h-[60px] w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${className}`}
    {...props}
  />
);

const Select = ({ value, onChange, options, placeholder, disabled }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="flex h-9 w-full appearance-none items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 cursor-pointer"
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

// --- Item Row Component for Mobile (Non-table format) ---
const MobileItemRow = ({ item, i, products, updateItem, toggleDiscountType, removeItem, handleSelectProduct, formatCurrency, handleCreateProduct }) => (
  <div key={i} className="bg-white p-4 border rounded-lg shadow-sm space-y-3">
    <div className="flex justify-between items-start">
      <h4 className="font-semibold text-gray-800">Item #{i + 1}</h4>
      <Button variant="ghost" size="icon" onClick={() => removeItem(i)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>

    {/* Product Search */}
    <div>
      <Label>Product</Label>
      <ProductAutocomplete
        products={products}
        value={item.product_id}
        onSelect={(id) => handleSelectProduct(i, id)}
        placeholder="Search Product..."
        onCreate={(term) => handleCreateProduct(term, i)}
      />
    </div>

    {/* Qty & Rate */}
    <div className="grid grid-cols-2 gap-3">
      <div>
        <Label>Qty</Label>
        <Input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 0)} />
      </div>
      <div>
        <Label>Rate</Label>
        <Input type="number" min="0" value={item.rate} onChange={e => updateItem(i, 'rate', parseFloat(e.target.value) || 0)} />
      </div>
    </div>

    {/* Discount */}
    <div>
      <Label>Discount</Label>
      <div className="flex items-center gap-1">
        <Input
          type="number"
          min="0"
          value={item.discount_value}
          onChange={e => updateItem(i, 'discount_value', parseFloat(e.target.value) || 0)}
          placeholder={item.discount_type === 'percent' ? '%' : '₹'}
        />
        <Button
          variant="outline"
          size="icon"
          className="shrink-0 bg-white h-9 w-9"
          onClick={() => toggleDiscountType(i)}
          title={`Switch to ${item.discount_type === 'percent' ? 'Fixed Amount' : 'Percentage'}`}
        >
          {item.discount_type === 'percent' ? <Percent className="w-3 h-3" /> : <IndianRupee className="w-3 h-3" />}
        </Button>
      </div>
    </div>

    {/* Amount */}
    <div className="flex justify-between items-center pt-2 border-t mt-3">
      <span className="text-sm text-gray-600 font-medium">Subtotal:</span>
      <span className="font-bold text-lg text-gray-900">{formatCurrency(item.amount)}</span>
    </div>
  </div>
);


// --- Main Component ---
export default function InvoiceEditModal({ isOpen, onOpenChange, invoice }) {
  // ... [all state and hook definitions remain the same]
  const [formData, setFormData] = useState({
    invoice_number: "",
    customer_id: "",
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    customer_address: "",
    invoice_date: new Date().toISOString().split("T")[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    payment_method: "Cash",
    subtotal: 0,
    discounted_value: 0,
    total_amount: 0,
    status: "draft",
    amount_paid: 0,
    items: [],
  });

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Customer State
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");

  // New Product State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [activeLineItemIndex, setActiveLineItemIndex] = useState(null);
  const [newProductSearchTerm, setNewProductSearchTerm] = useState("");

  // --- Real-time Data Fetching ---
  useEffect(() => {
    // Listen to Customers
    const unsubCustomers = onSnapshot(query(collection(db, "customers"), orderBy("createdAt", "desc")), (snap) => {
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCustomers(list);
    });

    // Listen to Products
    const unsubProducts = onSnapshot(query(collection(db, "products"), orderBy("createdAt", "desc")), (snap) => {
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(list);
    });

    return () => {
      unsubCustomers();
      unsubProducts();
    };
  }, []);

  // Initialize Form
  useEffect(() => {
    if (invoice) {
      const updatedItems = (invoice.items || []).map(item => ({
        ...item,
        discount_type: item.discount_type || 'percent',
        discount_value: item.discount_value !== undefined ? item.discount_value : (item.discount_percentage || 0)
      }));
      setFormData({
        ...invoice,
        items: updatedItems,
        payment_method: invoice.payment_method || "Cash",
        amount_paid: invoice.amount_paid || 0
      });
    } else {
      setFormData(prev => ({
        ...prev,
        invoice_number: `INV-${Date.now()}`,
        items: [],
        customer_id: "",
        customer_name: "",
        status: "draft",
        amount_paid: 0
      }));
    }
  }, [invoice, isOpen]);

  // Calculate Totals
  useEffect(() => {
    let subtotal = 0;
    let totalDiscount = 0;

    formData.items.forEach((item) => {
      const base = (item.quantity || 0) * (item.rate || 0);
      let discount = 0;
      if (item.discount_type === 'fixed') {
        discount = item.discount_value || 0;
      } else {
        discount = (base * (item.discount_value || 0)) / 100;
      }
      subtotal += base;
      totalDiscount += discount;
    });

    const total_amount = Math.max(subtotal - totalDiscount, 0);

    setFormData((prev) => ({
      ...prev,
      subtotal,
      discounted_value: totalDiscount,
      total_amount,
    }));
  }, [formData.items]);

  // Auto-update Status based on Amount Paid
  const handleAmountPaidChange = (val) => {
    const paid = parseFloat(val) || 0;
    let newStatus = formData.status;

    if (paid >= formData.total_amount && formData.total_amount > 0) {
      newStatus = 'paid';
    } else if (paid > 0) {
      newStatus = 'partially_paid';
    } else if (formData.status !== 'draft') {
      newStatus = 'pending';
    }

    setFormData(prev => ({ ...prev, amount_paid: paid, status: newStatus }));
  };

  // Auto-update Amount Paid based on Status Selection
  const handleStatusChange = (val) => {
    let newPaid = formData.amount_paid;
    if (val === 'paid') {
      newPaid = formData.total_amount;
    } else if (val === 'pending' || val === 'draft') {
      newPaid = 0;
    }
    setFormData(prev => ({ ...prev, status: val, amount_paid: newPaid }));
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          product_id: "",
          description: "",
          quantity: 1,
          rate: 0,
          discount_type: "percent",
          discount_value: 0,
          amount: 0,
        },
      ],
    }));
  };

  const removeItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const toggleDiscountType = (index) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      const currentType = updated[index].discount_type;
      updated[index].discount_type = currentType === 'percent' ? 'fixed' : 'percent';
      updated[index].discount_value = 0;
      // Recalculate row amount
      const item = updated[index];
      const base = (item.quantity || 0) * (item.rate || 0);
      let discount = 0;
      // Calculate discount with the newly toggled type (value is 0 for now)
      if (item.discount_type === 'fixed') {
        discount = item.discount_value || 0; // 0
      } else {
        discount = (base * (item.discount_value || 0)) / 100; // 0
      }
      item.amount = Math.max(base - discount, 0);
      return { ...prev, items: updated };
    });
  };

  const updateItem = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      const item = { ...updated[index], [field]: value };

      // Stock Check
      if (field === "quantity" && item.product_id) {
        const product = products.find((p) => p.id === item.product_id);
        if (product && value > product.stockCount) {
          toast.error(`Only ${product.stockCount} items available for ${product.title}`);
          item.quantity = product.stockCount;
        }
      }

      // Row Math
      const base = (item.quantity || 0) * (item.rate || 0);
      let discount = 0;
      if (item.discount_type === 'fixed') {
        discount = item.discount_value || 0;
      } else {
        discount = (base * (item.discount_value || 0)) / 100;
      }
      item.amount = Math.max(base - discount, 0);

      updated[index] = item;
      return { ...prev, items: updated };
    });
  };

  const handleSelectCustomer = (id) => {
    const customer = customers.find((c) => c.id === id);
    if (customer) {
      setFormData((prev) => ({
        ...prev,
        customer_id: id,
        customer_name: customer.name || "",
        customer_email: customer.email || "",
        customer_phone: customer.phone || "",
        customer_address: customer.location || "",
      }));
    }
  };

  const handleCreateCustomerFromSearch = (name) => {
    setNewCustomerName(name);
    setIsCustomerModalOpen(true);
  };

  const handleCustomerCreated = (newCustomer) => {
    // Auto-select the new customer
    setFormData(prev => ({
      ...prev,
      customer_id: newCustomer.id,
      customer_name: newCustomer.name || "",
      customer_email: newCustomer.email || "",
      customer_phone: newCustomer.phone || "",
      customer_address: newCustomer.location || "", // Assuming location maps to address
    }));
    toast.success("Customer created and selected!");
    setIsCustomerModalOpen(false);
    setNewCustomerName("");
  };

  const handleSelectProduct = (index, productId) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setFormData((prev) => {
      const updated = [...prev.items];
      updated[index] = {
        ...updated[index],
        product_id: product.id,
        description: product.title,
        // Use product.price or default to 0 to ensure calculation works
        rate: Number(product.price) || 0,
        quantity: 1,
        discount_type: "percent",
        discount_value: 0,
        amount: Number(product.price) || 0,
      };
      return { ...prev, items: updated };
    });
  };

  const handleCreateProduct = (searchTerm, index) => {
    setNewProductSearchTerm(searchTerm);
    setActiveLineItemIndex(index);
    setIsProductModalOpen(true);
  };

  const handleProductCreated = (newProduct) => {
    if (activeLineItemIndex !== null) {
      handleSelectProduct(activeLineItemIndex, newProduct.id);
    }
    setIsProductModalOpen(false);
    setActiveLineItemIndex(null);
    setNewProductSearchTerm("");
  };

  const handleSave = async () => {
    if (!formData.customer_id) {
      toast.error("Please select a customer");
      return;
    }
    if (formData.items.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    setIsSubmitting(true);
    try {
      let invoiceId = invoice?.id;
      let isNew = !invoiceId;

      // 1. Save/Update Invoice Document
      if (invoiceId) {
        await updateDoc(doc(db, "invoices", invoiceId), { ...formData, updatedAt: serverTimestamp() });
        toast.success("Invoice updated!");
      } else {
        const ref = await addDoc(collection(db, "invoices"), {
          ...formData,
          created_at: new Date().toISOString(),
          updatedAt: serverTimestamp()
        });
        invoiceId = ref.id;
        toast.success("Invoice created!");
      }

      // 2. Financial Recording (Ledger & Stock)
      const isNonDraft = formData.status !== 'draft';
      const wasDraft = invoice?.status === 'draft';
      const wasNonDraft = invoiceId && !wasDraft;

      // Scenario A: New Invoice (Non-Draft) OR Draft -> Non-Draft
      if ((isNew && isNonDraft) || (wasDraft && isNonDraft)) {
        try {
          const cogs = await deductStockFIFO(formData.items);
          await addDoc(collection(db, "ledger"), {
            type: "Revenue",
            description: `Invoice ${formData.invoice_number}`,
            amount: formData.total_amount,
            referenceId: invoiceId,
            date: formData.invoice_date,
            createdAt: serverTimestamp()
          });
          await addDoc(collection(db, "ledger"), {
            type: "COGS",
            description: `Cost of Goods Sold - ${formData.invoice_number}`,
            amount: cogs,
            referenceId: invoiceId,
            date: formData.invoice_date,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          console.error("Stock/Ledger Error (New):", err);
          toast.error("Failed to update stock/ledger.");
        }
      }
      // Scenario B: Editing Existing Non-Draft Invoice (Update Stock & Ledger)
      else if (wasNonDraft && isNonDraft) {
        try {
          // 1. Revert Old Stock
          if (invoice.items && invoice.items.length > 0) {
            await revertStockForInvoice(invoice.items);
          }

          // 2. Deduct New Stock
          const cogs = await deductStockFIFO(formData.items);

          // 3. Update Ledger Entries
          // Find existing Revenue/COGS entries and update them
          const ledgerQuery = await getDocs(query(collection(db, "ledger"), where("referenceId", "==", invoiceId)));

          // Helper to update or create
          const updateOrCreateLedger = async (type, amount, desc) => {
            const existing = ledgerQuery.docs.find(d => d.data().type === type);
            if (existing) {
              await updateDoc(existing.ref, { amount, description: desc, date: formData.invoice_date });
            } else {
              await addDoc(collection(db, "ledger"), {
                type,
                description: desc,
                amount,
                referenceId: invoiceId,
                date: formData.invoice_date,
                createdAt: serverTimestamp()
              });
            }
          };

          await updateOrCreateLedger("Revenue", formData.total_amount, `Invoice ${formData.invoice_number}`);
          await updateOrCreateLedger("COGS", cogs, `Cost of Goods Sold - ${formData.invoice_number}`);

        } catch (err) {
          console.error("Stock/Ledger Error (Edit):", err);
          toast.error("Failed to update stock/ledger on edit.");
        }
      }


      // 3. Income Record (Legacy/Cash Flow) - Updated for Partial Payments
      if (formData.amount_paid > 0) {
        try {
          const q = query(collection(db, "income"), where("reference_number", "==", formData.invoice_number));
          const incomeQuery = await getDocs(q);
          const existing = incomeQuery.docs[0]; // Take the first match

          const incomePayload = {
            source: "Sales Revenue",
            description: `Payment from ${formData.customer_name}`,
            amount: formData.amount_paid, // Record actual paid amount
            income_date: formData.invoice_date,
            payment_method: formData.payment_method,
            reference_number: formData.invoice_number,
            status: "received",
            updatedAt: serverTimestamp()
          };

          if (existing) {
            await updateDoc(doc(db, "income", existing.id), incomePayload);
          } else {
            await addDoc(collection(db, "income"), { ...incomePayload, createdAt: serverTimestamp() });
          }
        } catch (err) {
          console.error("Income recording error:", err);
        }
      }

      onOpenChange(false);
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save invoice");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (amt) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amt || 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      {/* Increased max-w to XL for better desktop usage, kept max-h for scrolling */}
      <div className="w-full max-w-xl lg:max-w-6xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl flex flex-col">

        {/* Header */}
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-100 sticky top-0 bg-white z-20">
          <h2 className="text-xl font-semibold text-gray-800">{invoice ? "Edit Invoice" : "Create Invoice"}</h2>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex-1 p-4 sm:p-6 space-y-6 sm:space-y-8">
          {/* Top Row: Invoice Details */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <Label>Invoice #</Label>
              <Input value={formData.invoice_number} disabled className="bg-gray-50" />
            </div>
            <div>
              <Label>Date</Label>
              <Input type="date" value={formData.invoice_date} onChange={e => setFormData(p => ({ ...p, invoice_date: e.target.value }))} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Label>Due Date</Label>
              <Input type="date" value={formData.due_date} onChange={e => setFormData(p => ({ ...p, due_date: e.target.value }))} />
            </div>
          </div>

          {/* Customer Section */}
          <div className="border p-4 sm:p-5 rounded-lg bg-gray-50/50 relative">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4 flex justify-between items-center">
              Customer Details
            </h3>

            {/* Existing Customer Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <Label>Customer</Label>
                <SearchableSelect
                  value={formData.customer_id}
                  onChange={handleSelectCustomer}
                  placeholder="Search Customer..."
                  options={customers.map(c => ({
                    value: c.id,
                    label: `${c.name} ${c.company ? `(${c.company})` : ''}`
                  }))}
                  onCreate={handleCreateCustomerFromSearch}
                  createLabel="Create Customer"
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={formData.customer_phone} onChange={e => setFormData(p => ({ ...p, customer_phone: e.target.value }))} />
              </div>
              <div className="col-span-1 md:col-span-2">
                <Label>Address</Label>
                <Textarea value={formData.customer_address} onChange={e => setFormData(p => ({ ...p, customer_address: e.target.value }))} className="h-16" />
              </div>
            </div>
          </div>

          {/* Items Table / List */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Items</h3>
              <Button size="sm" onClick={addItem} className="bg-blue-600 text-white hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-1" /> Add Item
              </Button>
            </div>

            {/* Desktop Table: Hidden on Mobile */}
            <div className="hidden sm:block border rounded-lg overflow-visible shadow-sm">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-600 font-semibold">
                  <tr>
                    <th className="px-4 py-3 w-[35%]">Product</th>
                    <th className="px-4 py-3 w-[10%]">Qty</th>
                    <th className="px-4 py-3 w-[15%]">Rate</th>
                    <th className="px-4 py-3 w-[20%]">Discount</th>
                    <th className="px-4 py-3 w-[15%] text-right">Amount</th>
                    <th className="px-4 py-3 w-[5%]"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {formData.items.map((item, i) => (
                    <tr key={i} className="bg-white hover:bg-gray-50">
                      <td className="px-4 py-2">
                        <ProductAutocomplete
                          products={products}
                          value={item.product_id}
                          onSelect={(id) => handleSelectProduct(i, id)}
                          placeholder="Search Product..."
                          onCreate={(term) => handleCreateProduct(term, i)}
                        />
                      </td>
                      <td className="px-4 py-2">
                        <Input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 0)} />
                      </td>
                      <td className="px-4 py-2">
                        <Input type="number" min="0" value={item.rate} onChange={e => updateItem(i, 'rate', parseFloat(e.target.value) || 0)} />
                      </td>
                      <td className="px-4 py-2">
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min="0"
                            value={item.discount_value}
                            onChange={e => updateItem(i, 'discount_value', parseFloat(e.target.value) || 0)}
                            placeholder={item.discount_type === 'percent' ? '%' : '₹'}
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            className="shrink-0 bg-white h-9 w-9"
                            onClick={() => toggleDiscountType(i)}
                            title={`Switch to ${item.discount_type === 'percent' ? 'Fixed Amount' : 'Percentage'}`}
                          >
                            {item.discount_type === 'percent' ? <Percent className="w-3 h-3" /> : <IndianRupee className="w-3 h-3" />}
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-gray-900">
                        {formatCurrency(item.amount)}
                      </td >
                      <td className="px-4 py-2 text-center">
                        <Button variant="ghost" size="icon" onClick={() => removeItem(i)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {formData.items.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-8 text-gray-500">No items added yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Item List: Hidden on Desktop (sm) */}
            <div className="sm:hidden space-y-4">
              {formData.items.map((item, i) => (
                <MobileItemRow
                  key={i}
                  item={item}
                  i={i}
                  products={products}
                  updateItem={updateItem}
                  toggleDiscountType={toggleDiscountType}
                  removeItem={removeItem}
                  handleSelectProduct={handleSelectProduct}
                  formatCurrency={formatCurrency}
                  handleCreateProduct={handleCreateProduct}
                />
              ))}
              {formData.items.length === 0 && (
                <div className="text-center py-8 text-gray-500 border rounded-lg">No items added yet.</div>
              )}
            </div>
          </div>

          {/* Footer Totals */}
          <div className="flex flex-col md:flex-row gap-4 md:gap-8 bg-gray-50 p-4 sm:p-6 rounded-lg border">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onChange={handleStatusChange}
                  options={[
                    { value: 'draft', label: 'Draft' },
                    { value: 'pending', label: 'Pending' },
                    { value: 'partially_paid', label: 'Partially Paid' },
                    { value: 'paid', label: 'Paid' },
                    { value: 'overdue', label: 'Overdue' },
                  ]}
                />
              </div>
              <div>
                <Label>Payment Method</Label>
                <Select
                  value={formData.payment_method}
                  onChange={val => setFormData(p => ({ ...p, payment_method: val }))}
                  options={[
                    { value: 'Cash', label: 'Cash' },
                    { value: 'Account 1', label: 'Account 1' },
                    { value: 'Account 2', label: 'Account 2' },
                  ]}
                  placeholder="Select Method"
                />
              </div>
              {formData.status !== 'draft' && (
                <div className="sm:col-span-2">
                  <Label>Amount Paid</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max={formData.total_amount}
                      value={formData.amount_paid}
                      onChange={e => handleAmountPaidChange(e.target.value)}
                      className="font-semibold text-green-700"
                    />
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      Balance: {formatCurrency(Math.max(formData.total_amount - formData.amount_paid, 0))}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="w-full md:w-1/3 space-y-3">
              <div className="flex justify-between text-gray-600"><span>Subtotal:</span><span>{formatCurrency(formData.subtotal)}</span></div>
              <div className="flex justify-between text-green-600"><span>Total Discount:</span><span>-{formatCurrency(formData.discounted_value)}</span></div>
              <div className="flex justify-between font-bold text-xl text-gray-800 border-t border-gray-300 pt-3"><span>Grand Total:</span><span>{formatCurrency(formData.total_amount)}</span></div>
              {formData.status !== 'draft' && (
                <div className="flex justify-between text-red-600 font-medium pt-1">
                  <span>Balance Due:</span>
                  <span>{formatCurrency(Math.max(formData.total_amount - formData.amount_paid, 0))}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Buttons - Sticky on mobile */}
        <div className="flex justify-end gap-3 p-4 sm:p-6 border-t bg-gray-50 rounded-b-xl sticky bottom-0 z-20">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} className="bg-blue-600 text-white hover:bg-blue-700 shadow-md" disabled={isSubmitting}>
            <Save className="w-4 h-4 mr-2" /> {isSubmitting ? 'Saving...' : 'Save Invoice'}
          </Button>
        </div>

        {/* Product Creation Modal */}
        <ProductFormModal
          isOpen={isProductModalOpen}
          onClose={() => setIsProductModalOpen(false)}
          onSuccess={handleProductCreated}
          initialName={newProductSearchTerm}
        />

        {/* Customer Creation Modal */}
        <CustomerFormModal
          isOpen={isCustomerModalOpen}
          onOpenChange={setIsCustomerModalOpen}
          onSuccess={handleCustomerCreated}
          initialData={{ name: newCustomerName }}
        />

      </div>
    </div>
  );
}