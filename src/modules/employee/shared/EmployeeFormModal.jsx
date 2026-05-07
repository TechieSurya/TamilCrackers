import React, { useState, useEffect } from "react";
import { X, Save } from "lucide-react";

// Firebase Imports
// Ensure this points to your src/firebase.js file
import { db } from "/src/firebase/config"; 
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { toast } from "sonner";

// --- Inline UI Components (Stability) ---

const Button = ({ children, variant = "primary", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600 p-1",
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
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500 ${className}`} 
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

const Select = ({ value, onChange, options, placeholder }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 w-full appearance-none items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
    >
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
    <div className="absolute right-3 top-2.5 pointer-events-none opacity-50">
      <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4"/></svg>
    </div>
  </div>
);

// --- Main Component ---

const genders = ["Male", "Female", "Other"];

export default function EmployeeFormModal({
  isOpen,
  onClose,
  employee,
  onSave,
  nextEmployeeId,
}) {
  const [formData, setFormData] = useState({
    employeeId: "",
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize Form Data
  useEffect(() => {
    if (isOpen) {
      if (employee) {
        setFormData({
          employeeId: employee.employeeId || "",
          fullName: employee.fullName || "",
          email: employee.email || "",
          phone: employee.phone || "",
          dateOfBirth: employee.dateOfBirth || "",
          gender: employee.gender || "",
          address: employee.address || "",
        });
      } else {
        setFormData({
          employeeId: nextEmployeeId || "",
          fullName: "",
          email: "",
          phone: "",
          dateOfBirth: "",
          gender: "",
          address: "",
        });
      }
    }
  }, [employee, nextEmployeeId, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!formData.fullName || !formData.email || !formData.phone) {
      toast.error("Please fill in all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const employeeData = {
        ...formData,
        createdAt: employee?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (employee?.id) {
        await updateDoc(doc(db, "employees", employee.id), employeeData);
        toast.success("Employee updated successfully");
      } else {
        await addDoc(collection(db, "employees"), employeeData);
        toast.success("Employee added successfully");
      }

      onSave && onSave();
      onClose();
    } catch (error) {
      console.error("Error saving employee:", error);
      toast.error("Error saving employee data");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {employee ? "Edit Employee" : "Add New Employee"}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {employee ? "Update employee details below." : "Fill in the details to register a new employee."}
            </p>
          </div>
          <Button variant="ghost" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto">
          <form id="employee-form" onSubmit={handleSubmit} className="space-y-5">
            
            {/* Employee ID (Read Only) */}
            <div>
              <Label>Employee ID</Label>
              <Input
                value={formData.employeeId}
                disabled
                className="bg-gray-100 border-gray-200 text-gray-600 font-mono"
              />
            </div>

            {/* Full Name */}
            <div>
              <Label>Full Name <span className="text-red-500">*</span></Label>
              <Input
                placeholder="e.g. Rajesh Kumar"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
              />
            </div>

            {/* Email & Phone (Responsive Grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Email <span className="text-red-500">*</span></Label>
                <Input
                  type="email"
                  placeholder="rajesh@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Phone Number <span className="text-red-500">*</span></Label>
                <Input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* DOB & Gender (Responsive Grid) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
              </div>
              <div>
                <Label>Gender</Label>
                <Select
                  value={formData.gender}
                  onChange={(val) => setFormData({ ...formData, gender: val })}
                  options={genders}
                  placeholder="Select Gender"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <Label>Address</Label>
              <Textarea
                rows={3}
                placeholder="Enter full residential address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

          </form>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            form="employee-form" 
            className="bg-blue-600 text-white shadow-md"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
                <span className="flex items-center gap-2">Saving...</span>
            ) : (
                <span className="flex items-center gap-2"><Save className="h-4 w-4" /> Save Details</span>
            )}
          </Button>
        </div>

      </div>
    </div>
  );
}