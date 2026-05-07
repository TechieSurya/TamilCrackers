import { useState, useEffect, useMemo } from "react";
import { Card } from "/src/components/ui/card";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Badge } from "/src/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "/src/components/ui/alert-dialog";
import {
  Users,
  UserPlus,
  Download,
  Search,
  Edit,
  Trash2,
  Eye,
  Phone,
  MapPin,
  Mail,
} from "lucide-react";
import { db } from "/src/firebase/config";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";
import EmployeeFormModal from "./shared/EmployeeFormModal";
import EmployeeDetailsModal from "./shared/EmployeeDetailsModal";
import { toast } from "sonner";

export default function EmployeeManagementModule() {
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);

  // 🔹 Fetch Employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const q = query(collection(db, "employees"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setEmployees(data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to fetch employees");
      }
    };
    fetchEmployees();
  }, []);

  // 🔹 Department Filter
  const departments = useMemo(() => {
    const depts = new Set(employees.map((e) => e.department).filter(Boolean));
    return Array.from(depts).sort();
  }, [employees]);

  // 🔹 Filter Logic
  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const matchesSearch =
        employee.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDepartment =
        filterDepartment === "all" || employee.department === filterDepartment;
      const matchesStatus =
        filterStatus === "all" || employee.status === filterStatus;
      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, searchTerm, filterDepartment, filterStatus]);

  // 🔹 Actions
  const handleEditEmployee = (emp) => {
    setSelectedEmployee(emp);
    setIsDetailsOpen(false);
    setIsFormOpen(true);
  };

  const handleDeleteEmployee = (emp) => {
    setEmployeeToDelete(emp);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (employeeToDelete) {
      try {
        await deleteDoc(doc(db, "employees", employeeToDelete.id));
        setEmployees(employees.filter((e) => e.id !== employeeToDelete.id));
        toast.success("Employee deleted successfully");
      } catch (error) {
        toast.error("Failed to delete employee");
      }
      setDeleteDialogOpen(false);
    }
  };

  const handleViewDetails = (emp) => {
    setSelectedEmployee(emp);
    setIsDetailsOpen(true);
  };

  const exportToCSV = () => {
    const headers = [
      "Employee ID",
      "Name",
      "Email",
      "Phone",
      "Department",
      "Position",
      "Status",
      "Join Date",
    ];
    const rows = filteredEmployees.map((e) => [
      e.employeeId,
      e.fullName,
      e.email,
      e.phone,
      e.department,
      e.position,
      e.status,
      e.joinDate,
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `employees_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    toast.success("Employee data exported successfully");
  };

  return (
    <div className="space-y-6 p-3 sm:p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold text-blue-600">
            Employee Management
          </h1>
          <p className="text-gray-500 text-xs sm:text-base mt-1">
            Manage your team and HR operations efficiently
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={exportToCSV}
            className="w-full sm:w-auto text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button
            className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto text-sm"
            onClick={() => {
              setSelectedEmployee(null);
              setIsFormOpen(true);
            }}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <Card className="p-3 sm:p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by name, ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-gray-200 rounded-lg text-sm"
            />
          </div>
        </div>
      </Card>

      {/* Employee List */}
      {filteredEmployees.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-14 h-14 bg-blue-100 mx-auto rounded-full flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-blue-700 mb-2">
            No employees found
          </h3>
          <p className="text-gray-500 text-sm mb-4">
            Add your first employee to get started
          </p>
          <Button
            className="bg-blue-600 text-white hover:bg-blue-700"
            onClick={() => setIsFormOpen(true)}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Employee
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredEmployees.map((emp) => (
            <Card
              key={emp.id}
              className="p-4 bg-white rounded-xl shadow-sm border hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
                    {emp.fullName}
                  </h3>
                  <p className="text-xs text-gray-500">{emp.employeeId}</p>
                </div>
                <Badge
                  variant="outline"
                  className={`${
                    emp.status === "Active"
                      ? "bg-green-100 text-green-700 border-green-200"
                      : "bg-gray-100 text-gray-700 border-gray-200"
                  } text-[10px] sm:text-xs`}
                >
                  {emp.status}
                </Badge>
              </div>

              <div className="mt-3 space-y-2 text-xs sm:text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-3 h-3 text-gray-400" /> {emp.email}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3 h-3 text-gray-400" /> {emp.phone}
                </div>
                {emp.address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-gray-400" /> {emp.address}
                  </div>
                )}
              </div>

              <div className="flex justify-between mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs sm:text-sm"
                  onClick={() => handleViewDetails(emp)}
                >
                  <Eye className="w-3 h-3 mr-1" /> View
                </Button>
                <div className="flex gap-1 sm:gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditEmployee(emp)}
                  >
                    <Edit className="w-4 h-4 text-green-600" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteEmployee(emp)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      <EmployeeFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={() => window.location.reload()}
        employee={selectedEmployee}
        nextEmployeeId={`EMP${String(employees.length + 1).padStart(3, "0")}`}
      />

      <EmployeeDetailsModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        employee={selectedEmployee}
        onEdit={() => handleEditEmployee(selectedEmployee)}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Employee</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <b>{employeeToDelete?.fullName}</b>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
