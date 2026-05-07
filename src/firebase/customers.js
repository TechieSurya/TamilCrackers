import { db } from "./config";
import { collection, addDoc, getDocs, deleteDoc, doc, Timestamp } from "firebase/firestore";

const coll = collection(db, "customers");

export async function getCustomers() {
  const snapshot = await getDocs(coll);
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
}

export async function addCustomer(data) {
  const docRef = await addDoc(coll, { ...data, createdAt: Timestamp.now() });
  return docRef;
}

export async function deleteCustomer(id) {
  await deleteDoc(doc(db, "customers", id));
}
