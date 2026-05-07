import React, { useState, useEffect } from "react";
import { X, Save, Calendar, IndianRupee, FileText, Building2, Hash } from "lucide-react";
import { toast } from "sonner";
import { db } from "/src/firebase/config";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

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
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4" /></svg>
    </div>
  </div>
);

// --- Main Component ---

export default function PaymentEntryModal({
  isOpen,
  onClose,
  onSubmit,
  purchaseOrders = [],
  defaultVendorId = "",
  defaultPOId = ""
}) {
  const [vendors, setVendors] = useState([]);
  const [formData, setFormData] = useState({
    vendorId: "",
    vendorName: "",
    poId: "",
    poNumber: "",
    paymentDate: new Date().toISOString().split("T")[0],
    amount: "",
    paymentMode: "Cash",
    referenceNumber: "",
    bankAccount: "",
    tdsDeducted: "",
    notes: "",
  });

  // 1. Load Vendors (if not passed as prop, but we need them for standalone usage)
  useEffect(() => {
    const q = query(collection(db, "vendors"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setVendors(list);
    });
    return () => unsub();
  }, []);

  // 2. Pre-fill logic
  useEffect(() => {
    if (isOpen) {
      // Find default PO if provided
      const defaultPO = defaultPOId ? purchaseOrders.find(po => po.id === defaultPOId) : null;

      // Determine initial values
      const initialVendorId = defaultPO ? defaultPO.vendorId : defaultVendorId;

      // Find vendor object to get name if only ID is passed
      const vendorObj = vendors.find(v => v.id === initialVendorId);
      const initialVendorName = vendorObj ? vendorObj.companyName : (
        defaultPO ? defaultPO.vendorName : ""
      );

      setFormData({
        vendorId: initialVendorId || "",
        vendorName: initialVendorName || "",
        poId: defaultPOId || "",
        poNumber: defaultPO ? defaultPO.poNumber : "",
        paymentDate: new Date().toISOString().split("T")[0],
        amount: defaultPO ? (defaultPO.balanceAmount || 0) : "", // Pre-fill balance
        paymentMode: "Cash",
        referenceNumber: "",
        bankAccount: "",
        tdsDeducted: "",
        notes: "",
      });
    }
  }, [isOpen, defaultVendorId, defaultPOId, purchaseOrders, vendors]);

  // 3. Vendor Selection Handler
  const handleVendorChange = (e) => {
    const vendorId = e.target.value;
    const vendor = vendors.find((v) => v.id === vendorId);
    setFormData((prev) => ({
      ...prev,
      vendorId,
      vendorName: vendor?.companyName || "",
      poId: "", // Reset PO selection
      poNumber: "",
      amount: "",
    }));
  };

  // 4. PO Selection Handler
  const handlePOChange = (e) => {
    const poId = e.target.value;
    // Handle case where user selects "None" (Advance Payment)
    if (poId === "__none") {
      setFormData(prev => ({
        ...prev,
        poId: "",
        poNumber: "",
        amount: ""
      }));
      return;
    }

    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;

    setFormData((prev) => ({
      ...prev,
      poId,
      poNumber: po.poNumber || "N/A",
      amount: po.balanceAmount ?? po.totalAmount ?? 0, // Auto-fill due amount
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    }
    onClose();
  };

  if (!isOpen) return null;

  // Filter POs by selected vendor if any
  const filteredPOs = formData.vendorId
    ? purchaseOrders.filter((po) => po.vendorId === formData.vendorId)
    : purchaseOrders;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col animate-in fade-in zoom-in duration-200 max-h-[90vh]">

        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <IndianRupee className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Record Payment</h2>
          </div>
          <Button variant="ghost" onClick={onClose} size="icon">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Vendor Selection */}
          <div>
            <Label>Select Vendor <span className="text-red-500">*</span></Label>
            <Select
              value={formData.vendorId}
              onChange={handleVendorChange}
              placeholder="Choose a vendor..."
              options={vendors.map(v => ({ value: v.id, label: v.companyName }))}
              // Disable if defaultVendorId was passed (e.g. from PO Modal)
              disabled={!!defaultVendorId}
              className={!!defaultVendorId ? "bg-gray-100 opacity-70" : ""}
            />
          </div>

          {/* PO Selection (Optional) */}
          {formData.vendorId && (
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 space-y-2">
              <Label className="text-blue-800">Link to Purchase Order (Optional)</Label>
              <Select
                value={formData.poId || "__none"}
                onChange={handlePOChange}
                options={[
                  { value: "__none", label: "None (Advance / Ad-hoc Payment)" },
                  ...filteredPOs.map(po => ({
                    value: po.id,
                    label: `${po.poNumber} - Bal: ₹${(po.balanceAmount || 0).toLocaleString()}`
                  }))
                ]}
                placeholder="Select Purchase Order..."
                // Disable if defaultPOId was passed
                disabled={!!defaultPOId}
                className={!!defaultPOId ? "bg-white opacity-70" : "bg-white"}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Payment Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                  className="pl-9"
                  required
                />
              </div>
            </div>
            <div>
              <Label>Amount</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="pl-9 font-semibold text-gray-900"
                  placeholder="0.00"
                  required
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Payment Mode</Label>
              <Select
                value={formData.paymentMode}
                onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                options={[
                  { value: "Cash", label: "Cash" },
                  { value: "UPI", label: "UPI" },
                  { value: "Bank Transfer", label: "Bank Transfer" },
                  { value: "Cheque", label: "Cheque" },
                ]}
              />
            </div>
            <div>
              <Label>TDS Deducted (Optional)</Label>
              <Input
                type="number"
                value={formData.tdsDeducted}
                onChange={(e) => setFormData({ ...formData, tdsDeducted: e.target.value })}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Reference No.</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                  className="pl-9"
                  placeholder="Ref / Cheque No."
                />
              </div>
            </div>
            <div>
              <Label>Bank Account</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  value={formData.bankAccount}
                  onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                  className="pl-9"
                  placeholder="Bank Name / Acct"
                />
              </div>
            </div>
          </div>

          <div>
            <Label>Notes</Label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="pl-9 min-h-[80px]"
                placeholder="Add any additional notes..."
              />
            </div>
          </div>

        </form>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>
            <Save className="w-4 h-4 mr-2" /> Save Payment
          </Button>
        </div>

      </div>
    </div>
  );
}