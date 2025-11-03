import { db } from "./config";
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs } from "firebase/firestore";

export async function getCustomers() {
  const snapshot = await getDocs(collection(db, "customers"));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function addCustomer(data) {
  await addDoc(collection(db, "customers"), data);
}

export async function updateCustomer(id, data) {
  await updateDoc(doc(db, "customers", id), data);
}

export async function deleteCustomer(id) {
  await deleteDoc(doc(db, "customers", id));
}
