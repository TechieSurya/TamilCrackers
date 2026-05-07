import { useState, useEffect } from "react";
import { Card } from "/src/components/ui/card";
import { Badge } from "/src/components/ui/badge";
import { Package } from "lucide-react";

export default function PurchaseReceiptsModule() {
  const [receipts, setReceipts] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("tekno_purchase_receipts");
    if (stored) {
      setReceipts(JSON.parse(stored));
    }
  }, []);

  return (
    <div className="space-y-6">
      {receipts.length === 0 ? (
        <Card className="p-12 text-center">
          <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Goods Receipts</h3>
          <p className="text-muted-foreground">Goods receipt tracking coming soon</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {receipts.map((receipt) => (
            <Card key={receipt.id} className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">{receipt.receiptNumber}</h3>
                <Badge className="bg-blue-500/20 text-blue-600">GRN</Badge>
              </div>

              <p className="text-sm text-muted-foreground">
                Vendor: <span className="font-medium">{receipt.vendorName}</span>
              </p>

              <p className="text-sm text-muted-foreground">
                Date:{" "}
                <span className="font-medium">
                  {new Date(receipt.receiptDate).toLocaleDateString()}
                </span>
              </p>

              <div className="mt-4 border-t pt-3">
                <p className="text-sm font-medium">
                  Items Received: {receipt.items?.length || 0}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
