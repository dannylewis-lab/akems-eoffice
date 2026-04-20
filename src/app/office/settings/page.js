"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db, auth } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { Save, Loader2, Lock, User, AlertTriangle, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { user, userData, refreshUserData } = useAuth();
  const [name, setName] = useState(userData?.name || "");
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwChanged, setPwChanged] = useState(false);

  const mustChange = userData?.must_change_password === true;

  const handleSaveName = async () => {
    setSavingName(true);
    try {
      const q = query(collection(db, "users"), where("uid", "==", user.uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await updateDoc(doc(db, "users", snap.docs[0].id), { name });
        toast.success("Name updated!");
        if (refreshUserData) refreshUserData();
      }
    } catch {
      toast.error("Failed to update name");
    }
    setSavingName(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    if (newPassword !== confirmPassword) { toast.error("Passwords do not match"); return; }
    if (mustChange && newPassword === "123456") { toast.error("You cannot keep the default password. Please choose a new one."); return; }

    setSavingPw(true);
    try {
      // Re-authenticate first
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, cred);

      // Update Firebase Auth password
      await updatePassword(auth.currentUser, newPassword);

      // Clear must_change_password flag in Firestore
      const q = query(collection(db, "users"), where("uid", "==", user.uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await updateDoc(doc(db, "users", snap.docs[0].id), { must_change_password: false });
        if (refreshUserData) refreshUserData();
      }

      setPwChanged(true);
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const msg =
        err.code === "auth/wrong-password" || err.code === "auth/invalid-credential"
          ? "Current password is incorrect"
          : err.code === "auth/too-many-requests"
          ? "Too many attempts. Try again later."
          : err.message;
      toast.error(msg);
    }
    setSavingPw(false);
  };

  return (
    <div className="p-6 max-w-xl">
      <h1 className="font-display text-2xl font-bold text-[#0f2557] mb-6">Settings</h1>

      {/* Force-change banner */}
      {mustChange && !pwChanged && (
        <div className="mb-5 bg-amber-50 border border-amber-300 rounded-2xl p-5 flex gap-3">
          <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-amber-800 mb-1">Password change required</div>
            <p className="text-sm text-amber-700">
              Your account was set up with a temporary password (<code className="bg-amber-100 px-1 rounded font-mono">123456</code>).
              You must set a new password before continuing. Use the form below.
            </p>
          </div>
        </div>
      )}

      {pwChanged && (
        <div className="mb-5 bg-green-50 border border-green-200 rounded-2xl p-4 flex gap-3 items-center">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <p className="text-sm text-green-700 font-medium">Password changed successfully. Your account is now fully active.</p>
        </div>
      )}

      {/* Profile — hidden while must-change is pending */}
      {!mustChange && (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 mb-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-blue-600" />
            <h2 className="font-semibold text-[#0f2557]">Profile</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full px-3 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 text-gray-400"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input
                value={userData?.role || "staff"}
                disabled
                className="w-full px-3 py-2 border border-gray-100 rounded-lg text-sm bg-gray-50 text-gray-400 capitalize"
              />
            </div>
            <button
              onClick={handleSaveName}
              disabled={savingName}
              className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 disabled:opacity-70"
            >
              {savingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Profile
            </button>
          </div>
        </div>
      )}

      {/* Change Password */}
      <div className={`bg-white border rounded-2xl shadow-sm p-6 ${mustChange && !pwChanged ? "border-amber-300 ring-2 ring-amber-200" : "border-gray-100"}`}>
        <div className="flex items-center gap-2 mb-4">
          <Lock className={`w-4 h-4 ${mustChange && !pwChanged ? "text-amber-500" : "text-blue-600"}`} />
          <h2 className="font-semibold text-[#0f2557]">
            {mustChange && !pwChanged ? "Set Your Password" : "Change Password"}
          </h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Current Password {mustChange && <span className="text-xs text-gray-400">(use 123456 if first login)</span>}
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Min 6 characters"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Repeat new password"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-medium disabled:opacity-70 ${
              mustChange && !pwChanged ? "bg-amber-500 hover:bg-amber-600" : "bg-[#0f2557] hover:bg-blue-900"
            }`}
          >
            {savingPw ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {savingPw ? "Updating..." : mustChange && !pwChanged ? "Set New Password" : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
