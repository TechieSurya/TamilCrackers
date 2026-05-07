import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

// --- Inline UI Components for Stability ---
const Button = ({ children, variant = "primary", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600 h-8 w-8 p-0",
  };
  return (
    <button 
      className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 px-4 py-2 ${variants[variant] || variants.primary} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

const Input = ({ className = "", ...props }) => (
  <input 
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} 
    {...props} 
  />
);

const Label = ({ children, className = "" }) => (
  <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-1.5 block ${className}`}>
    {children}
  </label>
);

const Textarea = ({ className = "", ...props }) => (
  <textarea 
    className={`flex min-h-20 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} 
    {...props} 
  />
);

const Select = ({ value, onChange, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 w-full appearance-none items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <div className="absolute right-3 top-2.5 pointer-events-none opacity-50">
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </div>
  </div>
);

// --- Main Component ---

export default function VendorFormModal({ isOpen, onClose, onSubmit, vendor }) {
  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    address: '',
    paymentTerms: 'Net 30',
  });

  useEffect(() => {
    if (vendor) {
      setFormData({
        companyName: vendor.companyName || '',
        contactPerson: vendor.contactPerson || '',
        phone: vendor.phone || '',
        address: vendor.address || '',
        paymentTerms: vendor.paymentTerms || 'Net 30',
      });
    } else {
      setFormData({
        companyName: '',
        contactPerson: '',
        phone: '',
        address: '',
        paymentTerms: 'Net 30',
      });
    }
  }, [vendor, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {vendor ? 'Edit Vendor' : 'Add New Vendor'}
          </h2>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form Body */}
        <div className="p-6 overflow-y-auto">
          <form id="vendor-form" onSubmit={handleSubmit} className="space-y-4">
            
            {/* Company Name */}
            <div>
              <Label>Company Name <span className="text-red-500">*</span></Label>
              <Input
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="e.g. ABC Suppliers Pvt Ltd"
                required
              />
            </div>

            {/* Contact Person */}
            <div>
              <Label>Contact Person <span className="text-red-500">*</span></Label>
              <Input
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                placeholder="e.g. Mohan"
                required
              />
            </div>

            {/* Mobile Number */}
            <div>
              <Label>Mobile Number <span className="text-red-500">*</span></Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. 9876543210"
                required
              />
            </div>

            {/* Address */}
            <div>
              <Label>Address</Label>
              <Textarea
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Enter full billing address"
              />
            </div>

            {/* Payment Terms */}
            <div>
              <Label>Payment Terms</Label>
              <Select
                value={formData.paymentTerms}
                onChange={(value) => setFormData({ ...formData, paymentTerms: value })}
                options={[
                    { value: 'Immediate', label: 'Immediate' },
                    { value: 'Net 15', label: 'Net 15 Days' },
                    { value: 'Net 30', label: 'Net 30 Days' },
                    { value: 'Net 45', label: 'Net 45 Days' },
                    { value: 'Net 60', label: 'Net 60 Days' },
                ]}
              />
            </div>

          </form>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="vendor-form">
            {vendor ? 'Update Vendor' : 'Add Vendor'}
          </Button>
        </div>

      </div>
    </div>
  );
}