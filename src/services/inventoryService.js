import { db } from "/src/firebase/config";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  writeBatch,
  serverTimestamp,
  orderBy,
  limit
} from "firebase/firestore";

/**
 * Adds stock to inventory and creates FIFO batches.
 * @param {Array} items - List of items from PO.
 * @param {string} poId - Purchase Order ID.
 * @param {string} poDate - Date of the PO.
 */
export const addStockWithBatches = async (items, poId, poDate) => {
  const batch = writeBatch(db);

  for (const item of items) {
    if (!item.productId) continue;

    const productRef = doc(db, "products", item.productId);
    const productSnap = await getDoc(productRef);

    if (productSnap.exists()) {
      const currentStock = productSnap.data().stockCount || 0;
      const qtyToAdd = Number(item.quantity) || 0;
      const costPerUnit = Number(item.rate) || 0;
      const newStock = currentStock + qtyToAdd;

      // 1. Update Product Stock Count
      batch.update(productRef, {
        stockCount: newStock,
        inStock: newStock > 0,
        updatedAt: serverTimestamp(),
      });

      // 2. Create Inventory Batch (Subcollection)
      const batchesRef = collection(db, "products", item.productId, "batches");
      const newBatchRef = doc(batchesRef); // Auto-ID
      batch.set(newBatchRef, {
        poId: poId,
        date: poDate,
        quantity: qtyToAdd,
        initialQuantity: qtyToAdd, // To track original size
        costPerUnit: costPerUnit,
        remainingQuantity: qtyToAdd,
        createdAt: serverTimestamp(),
      });
    }
  }

  await batch.commit();
};

/**
 * Reverts stock and removes associated batches (e.g., when PO is cancelled/deleted).
 * @param {Array} items - List of items from PO.
 * @param {string} poId - Purchase Order ID.
 */
export const revertStockAndBatches = async (items, poId) => {
  const batch = writeBatch(db);

  for (const item of items) {
    if (!item.productId) continue;

    const productRef = doc(db, "products", item.productId);
    const productSnap = await getDoc(productRef);

    if (productSnap.exists()) {
      const currentStock = productSnap.data().stockCount || 0;
      const qtyToRemove = Number(item.quantity) || 0;
      const newStock = Math.max(currentStock - qtyToRemove, 0);

      // 1. Update Product Stock Count
      batch.update(productRef, {
        stockCount: newStock,
        inStock: newStock > 0,
        updatedAt: serverTimestamp(),
      });

      // 2. Delete Batches associated with this PO
      const batchesRef = collection(db, "products", item.productId, "batches");
      const q = query(batchesRef, where("poId", "==", poId));
      const snapshot = await getDocs(q);
      
      snapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
    }
  }

  await batch.commit();
};

/**
 * Reverts stock for invoice items (increases stockCount).
 * Used when editing/cancelling an invoice.
 * @param {Array} items - List of items from Invoice.
 */
export const revertStockForInvoice = async (items) => {
  const batch = writeBatch(db);
  let hasUpdates = false;

  for (const item of items) {
    // Invoice items use 'product_id'
    const pId = item.product_id || item.productId;
    if (!pId) continue;

    const productRef = doc(db, "products", pId);
    const productSnap = await getDoc(productRef);

    if (productSnap.exists()) {
      const currentStock = productSnap.data().stockCount || 0;
      const qtyToRestore = Number(item.quantity) || 0;
      const newStock = currentStock + qtyToRestore;

      batch.update(productRef, {
        stockCount: newStock,
        inStock: newStock > 0,
        updatedAt: serverTimestamp(),
      });
      hasUpdates = true;
    }
  }

  if (hasUpdates) {
    await batch.commit();
  }
};

/**
 * Deducts stock using FIFO logic and calculates COGS.
 * @param {Array} items - List of items sold (productId, quantity).
 * @returns {Promise<number>} - Total COGS for this transaction.
 */
export const deductStockFIFO = async (items) => {
  let totalCOGS = 0;
  const batchWrite = writeBatch(db);
  let hasUpdates = false;

  for (const item of items) {
    const pId = item.product_id || item.productId;
    if (!pId) continue; 

    let qtyNeeded = Number(item.quantity) || 0;
    const productRef = doc(db, "products", pId);
    const productSnap = await getDoc(productRef);

    if (!productSnap.exists()) continue;

    // 1. Update Total Stock Count
    const currentStock = productSnap.data().stockCount || 0;
    const newStock = Math.max(currentStock - qtyNeeded, 0);
    batchWrite.update(productRef, {
      stockCount: newStock,
      inStock: newStock > 0,
      updatedAt: serverTimestamp(),
    });
    hasUpdates = true;

    // 2. FIFO Batch Deduction
    const batchesRef = collection(db, "products", pId, "batches");
    
    // SIMPLIFIED QUERY: Single orderBy to avoid index issues.
    const q = query(batchesRef, orderBy("date", "asc"));
    const batchSnaps = await getDocs(q);
    
    // Filter for batches with remaining stock (in-memory)
    // Also sort by createdAt as a tie-breaker in memory if needed
    const viableBatches = batchSnaps.docs
      .map(d => ({ id: d.id, ref: d.ref, ...d.data() }))
      .filter(b => (b.remainingQuantity || 0) > 0)
      .sort((a, b) => {
        // Primary sort by date (already done by query, but safe to reinforce)
        if (a.date !== b.date) return 0; 
        // Secondary sort by createdAt
        return (a.createdAt?.toMillis() || 0) - (b.createdAt?.toMillis() || 0);
      });

    for (const batchData of viableBatches) {
      if (qtyNeeded <= 0) break;

      const available = batchData.remainingQuantity;
      const cost = batchData.costPerUnit;

      if (available >= qtyNeeded) {
        // Take all needed from this batch
        const costForChunk = qtyNeeded * cost;
        totalCOGS += costForChunk;

        batchWrite.update(batchData.ref, {
          remainingQuantity: available - qtyNeeded
        });
        qtyNeeded = 0;
      } else {
        // Take all available and move to next batch
        const costForChunk = available * cost;
        totalCOGS += costForChunk;

        batchWrite.update(batchData.ref, {
          remainingQuantity: 0
        });
        qtyNeeded -= available;
      }
    }

    if (qtyNeeded > 0) {
        console.warn(`Sold ${qtyNeeded} of ${pId} without batch coverage.`);
    }
  }

  if (hasUpdates) {
    await batchWrite.commit();
  }
  return totalCOGS;
};
