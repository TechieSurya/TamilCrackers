import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  serverTimestamp
} from "firebase/firestore";
import { updateVendorPayable } from "/src/services/vendorService";

// Helper: Update Inventory Stock
const updateInventoryStock = async (itemsList, multiplier = 1) => {
  const batchPromises = itemsList.map(async (item) => {
    if (!item.productId) return;
    const productRef = doc(db, "products", item.productId);
    const productSnap = await getDoc(productRef);

    if (productSnap.exists()) {
      const currentStock = productSnap.data().stockCount || 0;
      const qtyToAdd = (Number(item.quantity) || 0) * multiplier;
      const newStock = Math.max(currentStock + qtyToAdd, 0); // Prevent negative stock

      await updateDoc(productRef, {
        stockCount: newStock,
        inStock: newStock > 0,
        updatedAt: serverTimestamp(),
      });
    }
  });
  await Promise.all(batchPromises);
};

/**
 * Creates a Vendor Payment record, a corresponding Expense record, 
 * and updates the linked Purchase Order's balance.
 * 
 * @param {Object} paymentData - The payment details.
 * @param {string} paymentData.vendorId - ID of the vendor.
 * @param {string} paymentData.vendorName - Name of the vendor.
 * @param {string} [paymentData.poId] - ID of the linked Purchase Order (optional).
 * @param {string} [paymentData.poNumber] - Number of the linked Purchase Order (optional).
 * @param {number} paymentData.amount - The amount paid.
 * @param {string} paymentData.paymentDate - Date of payment (YYYY-MM-DD).
 * @param {string} paymentData.paymentMode - Mode of payment (Cash, UPI, etc.).
 * @param {number} [paymentData.tdsDeducted=0] - TDS amount deducted.
 * @param {string} [paymentData.referenceNumber] - Reference number (optional).
 * @param {string} [paymentData.bankAccount] - Bank account details (optional).
 * @param {string} [paymentData.notes] - Notes (optional).
 * @returns {Promise<string>} - The ID of the created payment document.
 */
export const createVendorPayment = async (paymentData) => {
  try {
    const numericAmount = Number(paymentData.amount) || 0;
    const tdsAmount = Number(paymentData.tdsDeducted) || 0;

    // 1. Create Payment Record
    const paymentPayload = {
      vendorId: paymentData.vendorId,
      vendorName: paymentData.vendorName,
      poId: paymentData.poId || null,
      poNumber: paymentData.poNumber || "",
      paymentDate: paymentData.paymentDate,
      amount: numericAmount,
      paymentMode: paymentData.paymentMode,
      referenceNumber: paymentData.referenceNumber || "",
      bankAccount: paymentData.bankAccount || "",
      tdsDeducted: tdsAmount,
      notes: paymentData.notes || "",
      paymentNumber: `PAY-${Date.now()}`, // Simple ID generation
      createdAt: new Date().toISOString(),
      createdBy: "Current User", // Replace with actual user context if available
    };

    const paymentRef = await addDoc(collection(db, "vendorPayments"), paymentPayload);

    // 2. Create Expense Record
    const expensePayload = {
      type: "vendor_payment",
      linked_payment_id: paymentRef.id,
      linked_po_id: paymentData.poId || null,
      poNumber: paymentData.poNumber || "",
      vendorId: paymentData.vendorId || "",
      vendor: paymentData.vendorName || "",
      category: "Vendor Payment",
      description: paymentData.poNumber
        ? `Payment for ${paymentData.poNumber} - ${paymentData.vendorName}`
        : `Payment to ${paymentData.vendorName}`,
      amount: numericAmount,
      tax_amount: tdsAmount,
      payment_method: paymentData.paymentMode,
      expense_date: paymentData.paymentDate,
      status: "approved",
      createdAt: new Date().toISOString(),
    };
    await addDoc(collection(db, "expenses"), expensePayload);

    // 3. Update Purchase Order Balance (if linked)
    if (paymentData.poId) {
      await updatePOBalance(paymentData.poId);
    }

    // 4. Update Vendor Payable (Decrease by payment amount)
    if (paymentData.vendorId) {
      await updateVendorPayable(paymentData.vendorId, -numericAmount);
    }

    return paymentRef.id;
  } catch (error) {
    console.error("Error in createVendorPayment:", error);
    throw error;
  }
};

/**
 * Updates the Purchase Order's paid amount and balance by recalculating from all payments.
 * Also updates the status and inventory stock based on payment progress.
 * 
 * @param {string} poId - The ID of the Purchase Order.
 */
export const updatePOBalance = async (poId) => {
  try {
    const poRef = doc(db, "purchaseOrders", poId);
    const poSnap = await getDoc(poRef);

    if (poSnap.exists()) {
      const poData = poSnap.data();
      const totalAmount = Number(poData.totalAmount) || 0;

      // Recalculate total paid from vendorPayments collection
      const paymentsQuery = query(collection(db, "vendorPayments"), where("poId", "==", poId));
      const paymentsSnap = await getDocs(paymentsQuery);
      
      const totalPaid = paymentsSnap.docs.reduce((sum, doc) => {
        return sum + (Number(doc.data().amount) || 0);
      }, 0);

      const newBalance = totalAmount - totalPaid;

      // Determine Status
      let status = poData.status;
      
      if (newBalance <= 0 && totalAmount > 0) {
        status = "Fully Paid";
      } else if (totalPaid > 0 && totalPaid < totalAmount) {
        status = "Partially Paid";
      } else if (totalPaid === 0) {
        status = "Draft";
      }

      // Inventory Logic
      let inventoryApplied = poData.inventoryApplied || false;
      const shouldApplyInventory = ["Partially Paid", "Fully Paid"].includes(status);

      // Case 1: Changing TO an active status (Add Stock)
      if (shouldApplyInventory && !inventoryApplied) {
        if (poData.items && poData.items.length > 0) {
             await updateInventoryStock(poData.items, 1); // Add
             inventoryApplied = true;
        }
      }
      // Case 2: Changing FROM an active status TO Draft (Revert Stock)
      else if (!shouldApplyInventory && inventoryApplied) {
        if (poData.items && poData.items.length > 0) {
            await updateInventoryStock(poData.items, -1); // Subtract
            inventoryApplied = false;
        }
      }

      await updateDoc(poRef, {
        paidAmount: totalPaid,
        balanceAmount: newBalance,
        status: status,
        inventoryApplied: inventoryApplied,
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    console.error("Error updating PO balance:", error);
    throw error;
  }
};
