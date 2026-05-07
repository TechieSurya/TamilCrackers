import React, { useState, useEffect } from "react";
import { X, Save } from "lucide-react";

// Firebase Imports
// Ensure this points to your src/firebase.js file
import { db } from "/src/firebase/config";
import { addDoc, updateDoc, doc, collection, Timestamp } from "firebase/firestore";
import { toast } from "sonner";

// --- Inline UI Components (Stability) ---

const Button = ({ children, variant = "primary", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600 p-1",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200",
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

const Badge = ({ children, onClick, className = "" }) => (
  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200 ${className}`}>
    {children}
    {onClick && (
      <button onClick={onClick} type="button" className="ml-1 hover:text-red-600 focus:outline-none">
        <X className="h-3 w-3" />
      </button>
    )}
  </span>
);

// --- Main Component ---

export default function CustomerFormModal({
  isOpen,
  onOpenChange, // Function to close modal (e.g., setIsOpen(false))
  onSuccess,
  customer = null,
  initialData = null, // New prop for pre-filling data without edit mode
}) {
  const isEditing = !!customer;

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    location: "",
    description: "",
    tags: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddTag = () => {
    if (tagInput.trim()) {
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  // Initialize Form Data
  useEffect(() => {
    if (isOpen) {
      if (customer) {
        setFormData({
          name: customer.name || "",
          company: customer.company || "",
          email: customer.email || "",
          phone: customer.phone || "",
          location: customer.location || "",
          description: customer.description || "",
          tags: customer.tags || [],
        });
      } else {
        setFormData({
          name: initialData?.name || "",
          company: initialData?.company || "",
          email: initialData?.email || "",
          phone: initialData?.phone || "",
          location: initialData?.location || "",
          description: initialData?.description || "",
          tags: initialData?.tags || [],
        });
      }
      setTagInput(""); // Clear tag input on modal open
      setIsSubmitting(false); // Reset submitting state
    }
  }, [isOpen, customer, initialData]);

  const handleSave = async (e) => {
    e.preventDefault(); // Prevent form submission refresh

    if (!formData.name || !formData.phone) {
      toast.error("Please enter at least customer name and phone number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const customerData = {
        ...formData,
        updatedAt: Timestamp.now(),
      };

      let docRefId = customer?.id;

      if (isEditing) {
        await updateDoc(doc(db, "customers", customer.id), customerData);
        toast.success("Customer updated successfully");
      } else {
        const docRef = await addDoc(collection(db, "customers"), {
          ...customerData,
          createdAt: Timestamp.now(),
        });
        docRefId = docRef.id;
        toast.success("New customer added successfully");
      }

      onOpenChange(false);
      if (onSuccess) {
        onSuccess({ id: docRefId, ...customerData });
      }
    } catch (error) {
      console.error("Error saving customer:", error);
      toast.error("There was an issue saving this customer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isEditing ? "Edit Customer" : "Add New Customer"}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {isEditing ? "Update the details of your customer." : "Enter details below to add a new customer."}
            </p>
          </div>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto">
          <form id="customer-form" onSubmit={handleSave} className="space-y-6">

            {/* Row 1: Name & Company */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <Label>Customer Name <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label>Company (Optional)</Label>
                <Input
                  placeholder="e.g. RK Enterprises"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </div>
            </div>

            {/* Row 2: Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  placeholder="rajesh@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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

            {/* Row 3: Location */}
            <div>
              <Label>Location / Address</Label>
              <Input
                placeholder="e.g. Chennai, Tamil Nadu"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            {/* Row 4: Description */}
            <div>
              <Label>Description</Label>
              <Textarea
                rows={3}
                placeholder="Add notes about this customer..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* Row 5: Tags */}
            <div>
              <Label>Tags</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="Add a tag (press Enter)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <Button type="button" variant="secondary" onClick={handleAddTag}>
                  Add
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 min-h-6">
                {formData.tags.length > 0 ? (
                  formData.tags.map((tag, index) => (
                    <Badge key={index} onClick={() => handleRemoveTag(tag)}>
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-gray-400 italic">No tags added yet.</span>
                )}
              </div>
            </div>

          </form>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="customer-form"
            className="bg-blue-600 text-white shadow-md"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">Saving...</span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="h-4 w-4" /> {isEditing ? "Update Customer" : "Save Customer"}
              </span>
            )}
          </Button>
        </div>

      </div>
    </div>
  );
}