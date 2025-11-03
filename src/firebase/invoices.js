import { db } from "./config";
import { collection, addDoc } from "firebase/firestore";

export async function createInvoice(invoice) {
  await addDoc(collection(db, "invoices"), invoice);
}
