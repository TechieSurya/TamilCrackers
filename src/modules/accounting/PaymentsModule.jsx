import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Download,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Send,
  Printer,
  DollarSign,
  Edit,
  Trash2,
  X,
  TrendingUp,
  Phone
} from "lucide-react";

// Component Imports
import InvoiceEditModal from "./shared/InvoiceEditModal.jsx";
// Shared Modules
import ExpensesModule from "./shared/ExpensesModule.jsx";
import IncomeModule from "./shared/IncomeModule.jsx";
import SalaryModule from "./shared/SalaryModule.jsx";
import ThermalInvoiceTemplate from "./shared/ThermalInvoiceTemplate.jsx";

// Firebase Imports
import { db } from "/src/firebase/config";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  increment,
  Timestamp,
  query,
  orderBy
} from "firebase/firestore";
import { toast } from "sonner";

// --- Inline UI Components ---

const Button = ({ children, variant = "primary", size = "default", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
  };
  const sizes = {
    default: "h-9 px-4 py-2 text-sm",
    sm: "h-8 px-3 text-xs",
    icon: "h-8 w-8 p-1.5",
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
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    {...props}
  />
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl shadow-sm ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}>
    {children}
  </span>
);

// --- Main Component ---

export default function PaymentsModule() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [activeTab, setActiveTab] = useState("invoices");

  const [showInvoiceEditor, setShowInvoiceEditor] = useState(false);
  const [showInvoicePreview, setShowInvoicePreview] = useState(false);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [invoiceData, setInvoiceData] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch Invoices
  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "invoices"), orderBy("created_at", "desc"));
      const snapshot = await getDocs(q);
      const invoices = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setInvoiceData(invoices);
    } catch (error) {
      console.error("Error loading invoices:", error);
      toast.error("Failed to load invoices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // 🔍 Filter logic
  const filteredInvoices = invoiceData.filter((invoice) => {
    const matchesSearch =
      invoice.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.customer_phone?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "All" || invoice.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // Status Helpers
  const getStatusColor = (status) => {
    switch (status) {
      case "paid": return "bg-green-50 text-green-700 border-green-200";
      case "pending": return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "overdue": return "bg-red-50 text-red-700 border-red-200";
      case "draft": return "bg-gray-50 text-gray-700 border-gray-200";
      default: return "bg-blue-50 text-blue-700 border-blue-200";
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount || 0);

  // 🗑️ Delete Invoice & Revert Stock
  const handleDeleteInvoice = async (invoice) => {
    if (!window.confirm(`Are you sure you want to delete invoice ${invoice.invoice_number}? This will revert the stock.`)) return;

    try {
      // 1. Revert Stock for each item
      if (invoice.items && invoice.items.length > 0) {
        const stockUpdates = invoice.items.map(async (item) => {
          if (!item.product_id) return;
          const productRef = doc(db, "products", item.product_id);
          await updateDoc(productRef, {
            stockCount: increment(Number(item.quantity) || 0),
            inStock: true
          });
        });
        await Promise.all(stockUpdates);
      }

      // 2. Delete Invoice Document
      await deleteDoc(doc(db, "invoices", invoice.id));

      // 3. Update UI
      setInvoiceData((prev) => prev.filter((inv) => inv.id !== invoice.id));
      toast.success("Invoice deleted and stock reverted.");

    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete invoice.");
    }
  };

  const handleSaveInvoice = () => {
    fetchInvoices();
    setShowInvoiceEditor(false);
    setEditingInvoice(null);
  };

  const handlePrintInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoicePreview(true);
  };

  const handleMarkAsPaid = async (invoiceId) => {
    try {
      await updateDoc(doc(db, "invoices", invoiceId), { status: "paid" });
      setInvoiceData((prev) => prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: "paid" } : inv)));
      toast.success("Invoice marked as paid.");
    } catch {
      toast.error("Failed to update status.");
    }
  };

  // Stats Calculation
  const totalRevenue = invoiceData.reduce((sum, i) => {
    if (i.status === 'paid') return sum + (Number(i.total_amount) || 0);
    if (i.status === 'partially_paid') return sum + (Number(i.amount_paid) || 0);
    return sum;
  }, 0);

  // Updated Calculation: Pending Value = Total - Paid (for pending/partial)
  const pendingAmount = invoiceData
    .filter(i => i.status === "pending" || i.status === "partially_paid")
    .reduce((sum, i) => sum + ((Number(i.total_amount) || 0) - (Number(i.amount_paid) || 0)), 0);

  // Updated Calculation: Overdue Value = Total - Paid
  const overdueAmount = invoiceData
    .filter(i => i.status === "overdue")
    .reduce((sum, i) => sum + ((Number(i.total_amount) || 0) - (Number(i.amount_paid) || 0)), 0);

  return (
    <div className="space-y-6 bg-gray-50 p-4 md:p-6 min-h-screen">

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Accounting & Finance</h1>
          <p className="text-gray-500 text-sm">Manage invoices, payments, and expenses</p>
        </div>
      </div>

      {/* COLORFUL ANALYTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Total Revenue",
            value: totalRevenue,
            icon: TrendingUp,
            bg: "bg-blue-50",
            border: "border-blue-100",
            text: "text-blue-600",
            iconBg: "bg-blue-100",
            isCurrency: true
          },
          {
            title: "Pending Payments",
            value: pendingAmount,
            icon: Clock,
            bg: "bg-orange-50",
            border: "border-orange-100",
            text: "text-orange-600",
            iconBg: "bg-orange-100",
            isCurrency: true
          },
          {
            title: "Overdue Amount",
            value: overdueAmount,
            icon: AlertCircle,
            bg: "bg-purple-50",
            border: "border-purple-100",
            text: "text-purple-600",
            iconBg: "bg-purple-100",
            isCurrency: true
          },
          {
            title: "Total Invoices",
            value: invoiceData.length,
            icon: FileText,
            bg: "bg-green-50",
            border: "border-green-100",
            text: "text-green-600",
            iconBg: "bg-green-100",
            isCurrency: false
          },
        ].map((card, i) => (
          <Card key={i} className={`${card.bg} ${card.border} border`}>
            <div className="p-6 flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {card.isCurrency ? formatCurrency(card.value) : card.value}
                </h3>
              </div>
              <div className={`p-3 rounded-full ${card.iconBg}`}>
                <card.icon className={`h-6 w-6 ${card.text}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Custom Tabs Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6 overflow-x-auto no-scrollbar" aria-label="Tabs">
          {['invoices', 'expenses', 'income', 'salary', 'pending', 'overdue'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm capitalize transition-colors
                ${activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <select
                className="h-9 rounded-md border border-gray-300 text-sm px-3 bg-white text-gray-700"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="draft">Draft</option>
              </select>
              <Button onClick={() => { setEditingInvoice(null); setShowInvoiceEditor(true); }}>
                <Plus className="w-4 h-4 mr-2" /> New Invoice
              </Button>
            </div>
          </div>

          {/* Invoice Table */}
          <Card className="overflow-hidden border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Invoice #</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredInvoices.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-gray-500">No invoices found</td></tr>
                  ) : (
                    filteredInvoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50 transition">
                        <td className="px-4 py-3 font-medium text-blue-600">{invoice.invoice_number}</td>
                        <td className="px-4 py-3">{invoice.customer_name}</td>
                        <td className="px-4 py-3 text-gray-500">{invoice.invoice_date}</td>
                        <td className="px-4 py-3 font-semibold">{formatCurrency(invoice.total_amount)}</td>
                        <td className="px-4 py-3">
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingInvoice(invoice); setShowInvoiceEditor(true); }}>
                            <Edit className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handlePrintInvoice(invoice)}>
                            <Printer className="w-4 h-4 text-gray-600" />
                          </Button>
                          {/* Delete Button - Only for Drafts */}
                          {invoice.status === 'draft' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteInvoice(invoice)}
                              title="Delete Draft & Revert Stock"
                              className="hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          )}
                          {invoice.status !== 'paid' && invoice.status !== 'draft' && (
                            <Button variant="ghost" size="icon" onClick={() => handleMarkAsPaid(invoice.id)} title="Mark as Paid">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "expenses" && <ExpensesModule />}
      {activeTab === "income" && <IncomeModule />}
      {activeTab === "salary" && <SalaryModule />}

      {activeTab === "pending" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search pending payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <Card className="overflow-hidden border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Invoice #</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Total Amount</th>
                    <th className="px-4 py-3 font-medium">Paid Amount</th>
                    <th className="px-4 py-3 font-medium">Balance Due</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredInvoices.filter(i => i.status === 'pending' || i.status === 'partially_paid').length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-8 text-gray-500">No pending payments found</td></tr>
                  ) : (
                    filteredInvoices
                      .filter(i => i.status === 'pending' || i.status === 'partially_paid')
                      .map((invoice) => (
                        <tr key={invoice.id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3 font-medium text-blue-600">{invoice.invoice_number}</td>
                          <td className="px-4 py-3">{invoice.customer_name}</td>
                          <td className="px-4 py-3 text-gray-500">{invoice.invoice_date}</td>
                          <td className="px-4 py-3 font-semibold">{formatCurrency(invoice.total_amount)}</td>
                          <td className="px-4 py-3 text-green-600">{formatCurrency(invoice.amount_paid)}</td>
                          <td className="px-4 py-3 text-red-600 font-medium">
                            {formatCurrency((Number(invoice.total_amount) || 0) - (Number(invoice.amount_paid) || 0))}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getStatusColor(invoice.status)}>
                              {invoice.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right flex justify-end gap-2">
                            {invoice.customer_phone && (
                              <Button variant="ghost" size="icon" onClick={() => window.location.href = `tel:+91${invoice.customer_phone}`} title="Call Customer">
                                <Phone className="w-4 h-4 text-green-600" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => { setEditingInvoice(invoice); setShowInvoiceEditor(true); }}>
                              <Edit className="w-4 h-4 text-blue-600" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handlePrintInvoice(invoice)}>
                              <Printer className="w-4 h-4 text-gray-600" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleMarkAsPaid(invoice.id)} title="Mark as Paid">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </Button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === "overdue" && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search overdue invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <Card className="overflow-hidden border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Invoice #</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Total Amount</th>
                    <th className="px-4 py-3 font-medium">Paid Amount</th>
                    <th className="px-4 py-3 font-medium">Balance Due</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredInvoices.filter(i => i.status === 'overdue').length === 0 ? (
                    <tr><td colSpan={8} className="text-center py-8 text-gray-500">No overdue invoices found</td></tr>
                  ) : (
                    filteredInvoices
                      .filter(i => i.status === 'overdue')
                      .map((invoice) => (
                        <tr key={invoice.id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3 font-medium text-blue-600">{invoice.invoice_number}</td>
                          <td className="px-4 py-3">{invoice.customer_name}</td>
                          <td className="px-4 py-3 text-gray-500">{invoice.invoice_date}</td>
                          <td className="px-4 py-3 font-semibold">{formatCurrency(invoice.total_amount)}</td>
                          <td className="px-4 py-3 text-green-600">{formatCurrency(invoice.amount_paid)}</td>
                          <td className="px-4 py-3 text-red-600 font-medium">
                            {formatCurrency((Number(invoice.total_amount) || 0) - (Number(invoice.amount_paid) || 0))}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getStatusColor(invoice.status)}>
                              {invoice.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right flex justify-end gap-2">
                            {invoice.customer_phone && (
                              <Button variant="ghost" size="icon" onClick={() => window.location.href = `tel:+91${invoice.customer_phone}`} title="Call Customer">
                                <Phone className="w-4 h-4 text-green-600" />
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => { setEditingInvoice(invoice); setShowInvoiceEditor(true); }}>
                              <Edit className="w-4 h-4 text-blue-600" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handlePrintInvoice(invoice)}>
                              <Printer className="w-4 h-4 text-gray-600" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleMarkAsPaid(invoice.id)} title="Mark as Paid">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            </Button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <InvoiceEditModal
        isOpen={showInvoiceEditor}
        onOpenChange={setShowInvoiceEditor}
        invoice={editingInvoice}
        onSave={handleSaveInvoice}
      />

      {showInvoicePreview && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl overflow-hidden max-w-md w-full max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="font-semibold">Print Preview</h3>
              <Button variant="ghost" onClick={() => setShowInvoicePreview(false)}><X className="w-5 h-5" /></Button>
            </div>
            <div className="flex-1 overflow-auto bg-gray-100 p-4 flex justify-center">
              <ThermalInvoiceTemplate invoice={selectedInvoice} />
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end">
              <Button onClick={() => window.print()}>Print Now</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}