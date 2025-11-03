import { db } from "./config";
import { collection, addDoc } from "firebase/firestore";

export async function paySalary(employeeId, amount, month) {
  await addDoc(collection(db, "salaries"), { employeeId, amount, month, paidDate: new Date() });
}
