import { Dialog, DialogContent, DialogHeader, DialogTitle } from "/src/components/ui/dialog";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Label } from "/src/components/ui/label";
import { Textarea } from "/src/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "/src/components/ui/select";
import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";

export default function BillEntryModal({ isOpen, onClose, onSubmit, bill }) {
  const [vendors, setVendors] = useState([]);

  const [formData, setFormData] = useState({
    vendorId: "",
    vendorName: "",
    vendorBillNumber: "",
    billDate: new Date().toISOString().split("T")[0],
    dueDate: "",
    paymentTerms: "Net 30",
    tdsPercentage: 0,
    notes: "",
  });

  const [items, setItems] = useState([
    {
      description: "",
      quantity: 1,
      unit: "pcs",
      rate: 0,
      taxPercentage: 18,
      taxAmount: 0,
      amount: 0,
    },
  ]);

  /** -----------------------------------
   * Load Vendors + Prefill Bill for Editing
   * ----------------------------------- */
  useEffect(() => {
    const storedVendors = JSON.parse(localStorage.getItem("tekno_vendors") || "[]");
    setVendors(storedVendors);

    if (bill) {
      setFormData({
        vendorId: bill.vendorId,
        vendorName: bill.vendorName,
        vendorBillNumber: bill.vendorBillNumber,
        billDate: bill.billDate,
        dueDate: bill.dueDate,
        paymentTerms: bill.paymentTerms,
        tdsPercentage: bill.tdsPercentage,
        notes: bill.notes || "",
      });

      setItems(bill.items);
    }
  }, [bill, isOpen]);

  /** -----------------------------------
   * Auto calculate line amount
   * ----------------------------------- */
  const calculateItemAmount = (item) => {
    const baseAmount = item.quantity * item.rate;
    const taxAmount = (baseAmount * item.taxPercentage) / 100;
    return {
      taxAmount,
      amount: baseAmount + taxAmount,
    };
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    const calculated = calculateItemAmount(newItems[index]);
    newItems[index].taxAmount = calculated.taxAmount;
    newItems[index].amount = calculated.amount;

    setItems(newItems);
  };

  /** -----------------------------------
   * Add & Remove Items
   * ----------------------------------- */
  const addItem = () => {
    setItems([
      ...items,
      {
        description: "",
        quantity: 1,
        unit: "pcs",
        rate: 0,
        taxPercentage: 18,
        taxAmount: 0,
        amount: 0,
      },
    ]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  /** -----------------------------------
   * Totals Calculation
   * ----------------------------------- */
  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
    const totalTax = items.reduce((sum, item) => sum + item.taxAmount, 0);
    const totalBeforeTDS = items.reduce((sum, item) => sum + item.amount, 0);
    const tdsAmount = (totalBeforeTDS * formData.tdsPercentage) / 100;
    const totalAmount = totalBeforeTDS - tdsAmount;

    return { subtotal, totalTax, tdsAmount, totalAmount };
  };

  /** -----------------------------------
   * Submit
   * ----------------------------------- */
  const handleSubmit = (e) => {
    e.preventDefault();
    const totals = calculateTotals();

    onSubmit({
      ...formData,
      items,
      ...totals,
    });

    onClose();
  };

  /** -----------------------------------
   * Vendor Change Auto Fill
   * ----------------------------------- */
  const handleVendorChange = (vendorId) => {
    const vendor = vendors.find((v) => v.id === vendorId);

    if (vendor) {
      setFormData({
        ...formData,
        vendorId,
        vendorName: vendor.companyName,
        paymentTerms: vendor.paymentTerms,
      });

      const days = parseInt(vendor.paymentTerms.replace(/\D/g, "")) || 30;

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + days);

      setFormData((prev) => ({
        ...prev,
        dueDate: dueDate.toISOString().split("T")[0],
      }));
    }
  };

  const totals = calculateTotals();

  /** -----------------------------------
   * UI (Untouched)
   * ----------------------------------- */

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle>{bill ? "Edit Bill" : "Add New Bill"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Vendor */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Vendor *</Label>
              <Select value={formData.vendorId} onValueChange={handleVendorChange} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select vendor" />
                </SelectTrigger>
                <SelectContent>
                  {vendors
                    .filter((v) => v.status === "Active")
                    .map((vendor) => (
                      <SelectItem key={vendor.id} value={vendor.id}>
                        {vendor.companyName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Vendor Bill Number *</Label>
              <Input
                value={formData.vendorBillNumber}
                onChange={(e) =>
                  setFormData({ ...formData, vendorBillNumber: e.target.value })
                }
                required
              />
            </div>

            <div>
              <Label>Bill Date *</Label>
              <Input
                type="date"
                value={formData.billDate}
                onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
                required
              />
            </div>

            <div>
              <Label>Due Date *</Label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                required
              />
            </div>

            <div>
              <Label>Payment Terms</Label>
              <Input
                value={formData.paymentTerms}
                onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
              />
            </div>

            <div>
              <Label>TDS (%)</Label>
              <Input
                type="number"
                value={formData.tdsPercentage}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tdsPercentage: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          {/* Items */}
          <div className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Line Items</h3>
              <Button type="button" size="sm" onClick={addItem} className="gap-2">
                <Plus className="w-4 h-4" /> Add Item
              </Button>
            </div>

            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-4">
                  <Label className="text-xs">Description</Label>
                  <Input
                    value={item.description}
                    onChange={(e) => updateItem(index, "description", e.target.value)}
                    required
                  />
                </div>

                <div className="col-span-1">
                  <Label className="text-xs">Qty</Label>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, "quantity", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>

                <div className="col-span-1">
                  <Label className="text-xs">Unit</Label>
                  <Input
                    value={item.unit}
                    onChange={(e) => updateItem(index, "unit", e.target.value)}
                  />
                </div>

                <div className="col-span-2">
                  <Label className="text-xs">Rate</Label>
                  <Input
                    type="number"
                    value={item.rate}
                    onChange={(e) =>
                      updateItem(index, "rate", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>

                <div className="col-span-1">
                  <Label className="text-xs">Tax%</Label>
                  <Input
                    type="number"
                    value={item.taxPercentage}
                    onChange={(e) =>
                      updateItem(index, "taxPercentage", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>

                <div className="col-span-2">
                  <Label className="text-xs">Amount</Label>
                  <Input value={item.amount.toFixed(2)} disabled />
                </div>

                <div className="col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(index)}
                    disabled={items.length === 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}

            {/* Totals */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>₹{totals.subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Total Tax:</span>
                <span>₹{totals.totalTax.toFixed(2)}</span>
              </div>

              {totals.tdsAmount > 0 && (
                <div className="flex justify-between text-sm text-orange-500">
                  <span>TDS ({formData.tdsPercentage}%):</span>
                  <span>-₹{totals.tdsAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-lg font-bold">
                <span>Total Amount:</span>
                <span>₹{totals.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
            />
          </div>

          {/* Footer */}
          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>

            <Button type="submit" className="flex-1">
              {bill ? "Update" : "Add"} Bill
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
