import { Dialog, DialogContent, DialogHeader, DialogTitle } from "/src/components/ui/dialog";
import { Button } from "/src/components/ui/button";
import { Badge } from "/src/components/ui/badge";
import { Mail, Phone, Calendar, User, MapPin } from "lucide-react";

export default function EmployeeDetailsModal({ isOpen, onClose, employee, onEdit }) {
  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md w-[95%] bg-white rounded-xl shadow-xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-800">
            {employee.fullName}
          </DialogTitle>
          <p className="text-sm text-gray-500">{employee.employeeId}</p>
        </DialogHeader>

        <div className="mt-4 space-y-3 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-gray-400" />
            <span>{employee.email || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>{employee.phone || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>
              {employee.dateOfBirth
                ? new Date(employee.dateOfBirth).toLocaleDateString()
                : "N/A"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span>{employee.gender || "N/A"}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span>{employee.address || "N/A"}</span>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <Button variant="outline" onClick={onClose} className="flex-1 border-gray-300">
            Close
          </Button>
          <Button onClick={onEdit} className="flex-1 bg-blue-600 text-white">
            Edit
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
