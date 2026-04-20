import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function logActivity(blId, action, details, user, userData) {
  try {
    await addDoc(collection(db, "bls", blId, "activity"), {
      action,
      details: details || "",
      by: userData?.name || user?.email || "Staff",
      at: serverTimestamp(),
    });
  } catch {
    // Non-critical — silently fail
  }
}
