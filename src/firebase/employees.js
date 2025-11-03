import { db } from "./config";
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";

export async function getEmployees() {
  const snap = await getDocs(collection(db, "employees"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function addEmployee(data) {
  await addDoc(collection(db, "employees"), data);
}

export async function updateEmployee(id, data) {
  await updateDoc(doc(db, "employees", id), data);
}

export async function deleteEmployee(id) {
  await deleteDoc(doc(db, "employees", id));
}
