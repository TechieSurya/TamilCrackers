import { db } from "/src/firebase/config";
import {
  doc,
  getDoc,
  updateDoc,
  increment,
  serverTimestamp
} from "firebase/firestore";

/**
 * Updates the payable amount for a vendor.
 * @param {string} vendorId - Vendor ID.
 * @param {number} amount - Amount to add (positive) or subtract (negative).
 */
export const updateVendorPayable = async (vendorId, amount) => {
  if (!vendorId) return;
  
  const vendorRef = doc(db, "vendors", vendorId);
  
  // Using Firestore increment for atomicity
  await updateDoc(vendorRef, {
    payableAmount: increment(amount),
    updatedAt: serverTimestamp()
  });
};
