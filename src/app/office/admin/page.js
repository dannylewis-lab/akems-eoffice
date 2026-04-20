"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection, getDocs, deleteDoc, doc, addDoc, updateDoc, serverTimestamp,
  query, where,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
  Users, Plus, Trash2, Loader2, Mail, User, Shield, X,
  CheckCircle, Send, UserCheck, ShieldCheck, ExternalLink,
  Pencil, Save, LayoutGrid,
} from "lucide-react";
import toast from "react-hot-toast";
import ConfirmModal from "@/components/office/ConfirmModal";

const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

const MODULES = [
  { id: "tbs",      label: "TBS / Chemical" },
  { id: "tra",      label: "TRA" },
  { id: "shipping", label: "Shipping Line" },
  { id: "icd",      label: "ICD" },
  { id: "tpa",      label: "TPA" },
  { id: "deposit",  label: "Deposit" },
];

async function createAuthUserViaRest(email, password) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: false }),
    }
  );
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data;
}

// Sign in via REST (doesn't affect the admin's session) — returns { uid, idToken } or null
async function restSignIn(email, password) {
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const data = await res.json();
  if (data.error) return null;
  return { uid: data.localId, idToken: data.idToken };
}

// Delete a Firebase Auth account using the user's own ID token
async function deleteAuthUserViaRest(idToken) {
  await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    }
  );
}

function buildStaffMailto({ name, email, role, adminName }) {
  const subject = encodeURIComponent("Welcome to AKEMO'S E-OFFICE – Your Account is Ready");
  const body = encodeURIComponent(
`Dear ${name},

Your staff account on AKEMO'S E-OFFICE portal has been set up by ${adminName}.

─────────────────────────────────
YOUR LOGIN CREDENTIALS
─────────────────────────────────
Portal URL : https://akems-eoffice.vercel.app/office/login
Email      : ${email}
Password   : 123456 (temporary)
Role       : ${role.charAt(0).toUpperCase() + role.slice(1)}
─────────────────────────────────

IMPORTANT – FIRST LOGIN STEPS:
1. Go to the portal URL above and sign in.
2. You will be taken directly to the Settings page.
3. Enter your temporary password (123456) as the current password.
4. Choose a strong new password and save it.
   Your account will not be fully active until this is done.

If you experience any issues logging in, please contact your administrator immediately.

──────────────────────────────────────────────
This is an automated security notification from AKEMO'S E-OFFICE.
Please do not share your login credentials with anyone.
──────────────────────────────────────────────`
  );
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

function buildAdminMailto({ staffName, staffEmail, staffRole, adminEmail, adminName }) {
  const subject = encodeURIComponent("Security Notice – New Staff Account Created");
  const body = encodeURIComponent(
`Hello ${adminName},

This is a security notification confirming that a new staff account was created on AKEMO'S E-OFFICE under your admin account.

─────────────────────────────────
ACCOUNT DETAILS
─────────────────────────────────
Name       : ${staffName}
Email      : ${staffEmail}
Role       : ${staffRole.charAt(0).toUpperCase() + staffRole.slice(1)}
Created by : ${adminName} (${adminEmail})
Date/Time  : ${new Date().toLocaleString("en-TZ", { timeZone: "Africa/Dar_es_Salaam", dateStyle: "full", timeStyle: "short" })} EAT
─────────────────────────────────

The new staff member has been given a temporary password and will be required to change it on first login.

If you did not perform this action, please secure your admin account immediately.

──────────────────────────────────────────────
This is an automated security notification from AKEMO'S E-OFFICE.
──────────────────────────────────────────────`
  );
  return `mailto:${adminEmail}?subject=${subject}&body=${body}`;
}

// ── Module checkboxes (reused in create form & edit modal) ──
function ModuleSelector({ selected, onChange }) {
  const allSelected = MODULES.every((m) => selected.includes(m.id));
  const toggleAll = () => onChange(allSelected ? [] : MODULES.map((m) => m.id));
  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((m) => m !== id) : [...selected, id]);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500">Choose which modules this staff can access on every BL:</span>
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs text-blue-600 hover:underline"
        >
          {allSelected ? "Deselect all" : "Select all"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {MODULES.map(({ id, label }) => (
          <label
            key={id}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border cursor-pointer transition-colors text-sm ${
              selected.includes(id)
                ? "border-blue-400 bg-blue-50 text-blue-800"
                : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300"
            }`}
          >
            <input
              type="checkbox"
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              checked={selected.includes(id)}
              onChange={() => toggle(id)}
            />
            {label}
          </label>
        ))}
      </div>
      {selected.length === 0 && (
        <p className="text-xs text-amber-600 mt-2">No modules selected — this staff will have no access to BL content.</p>
      )}
    </div>
  );
}

export default function AdminPage() {
  const { user, userData } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "staff", allowedModules: [] });
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [successInfo, setSuccessInfo] = useState(null);
  const [staffSent, setStaffSent] = useState(false);
  const [adminSent, setAdminSent] = useState(false);

  // Edit modules state
  const [editTarget, setEditTarget] = useState(null); // { id, name, allowed_modules }
  const [editModules, setEditModules] = useState([]);
  const [savingModules, setSavingModules] = useState(false);

  useEffect(() => {
    if (userData && userData.role !== "admin") router.push("/office/dashboard");
  }, [userData, router]);

  const fetchUsers = async () => {
    const snap = await getDocs(collection(db, "users"));
    setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    fetchUsers();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (!form.email.trim()) { toast.error("Email is required"); return; }

    setCreating(true);
    try {
      const email = form.email.trim();

      // 1. Check Firestore first — catches re-adds of active staff
      const emailSnap = await getDocs(query(collection(db, "users"), where("email", "==", email)));
      if (!emailSnap.empty) {
        toast.error("A staff member with this email is already in the system.");
        setCreating(false);
        return;
      }

      let uid;
      try {
        const created = await createAuthUserViaRest(email, "123456");
        uid = created.localId;
      } catch (authErr) {
        if (!authErr.message.includes("EMAIL_EXISTS")) throw authErr;

        // Auth user exists but no Firestore doc (e.g. deleted staff whose Auth was never cleaned up).
        // Try signing in with the default password to recover their UID.
        const recovered = await restSignIn(email, "123456");
        if (!recovered) {
          // Password was changed — this is a genuinely active account we cannot reuse
          toast.error("This email has an existing login that cannot be reused. Please use a different email address.");
          setCreating(false);
          return;
        }
        // Orphaned Auth account with default password still set — safe to reuse
        uid = recovered.uid;
      }

      await addDoc(collection(db, "users"), {
        uid,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        allowed_modules: form.allowedModules,
        must_change_password: true,
        created_by: userData?.name || user.email,
        created_at: serverTimestamp(),
      });

      setSuccessInfo({ name: form.name.trim(), email: form.email.trim(), role: form.role });
      setStaffSent(false);
      setAdminSent(false);
      setShowModal(false);
      setForm({ name: "", email: "", role: "staff", allowedModules: [] });
      fetchUsers();
      toast.success("Staff account created!");
    } catch (err) {
      toast.error("Failed: " + err.message);
    }
    setCreating(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const targetUser = users.find((u) => u.id === deleteTarget);

      // Delete Firebase Auth account via server-side Admin SDK (works regardless of password)
      if (targetUser?.uid) {
        await fetch("/api/delete-auth-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uid: targetUser.uid }),
        });
      }

      // Delete Firestore record
      await deleteDoc(doc(db, "users", deleteTarget));
      toast.success("Staff account fully removed");
      fetchUsers();
    } catch {
      toast.error("Delete failed");
    }
    setDeleting(false);
    setDeleteTarget(null);
  };

  const openEditModules = (u) => {
    setEditTarget(u);
    setEditModules(u.allowed_modules || []);
  };

  const handleSaveModules = async () => {
    if (!editTarget) return;
    setSavingModules(true);
    try {
      await updateDoc(doc(db, "users", editTarget.id), { allowed_modules: editModules });
      toast.success("Access updated");
      setEditTarget(null);
      fetchUsers();
    } catch {
      toast.error("Failed to update access");
    }
    setSavingModules(false);
  };

  const handleDismiss = () => {
    setSuccessInfo(null);
    setStaffSent(false);
    setAdminSent(false);
  };

  if (userData?.role !== "admin") return null;

  return (
    <div className="p-6">
      <ConfirmModal
        open={!!deleteTarget}
        title="Remove Staff Account"
        message={`You are about to permanently delete ${users.find(u => u.id === deleteTarget)?.name || "this staff member"}'s account including their login credentials. This cannot be undone.`}
        confirmLabel="Delete Permanently"
        confirmText={users.find(u => u.id === deleteTarget)?.name}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0f2557]">Admin Panel</h1>
          <p className="text-gray-400 text-sm">Manage staff accounts and module access</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Staff
        </button>
      </div>

      {/* ── Post-creation notification panel ── */}
      {successInfo && (
        <div className="mb-6 bg-white border border-green-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-green-50 border-b border-green-200 px-5 py-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-green-800">Account created successfully</p>
              <p className="text-sm text-green-700 mt-0.5">
                <strong>{successInfo.name}</strong> has been added as{" "}
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${successInfo.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                  {successInfo.role}
                </span>{" "}
                with module access configured. Now send the notification emails below.
              </p>
            </div>
            <button onClick={handleDismiss} className="text-green-400 hover:text-green-600 shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Send Notification Emails</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className={`border rounded-xl p-4 transition-colors ${staffSent ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Notify New Staff</p>
                    <p className="text-xs text-gray-500 truncate">{successInfo.email}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mb-3 leading-relaxed">Sends their login credentials, portal link, and instructions to set a new password.</p>
                {staffSent ? (
                  <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium">
                    <CheckCircle className="w-3.5 h-3.5" /> Email opened in your mail client
                  </div>
                ) : (
                  <a
                    href={buildStaffMailto({ name: successInfo.name, email: successInfo.email, role: successInfo.role, adminName: userData?.name || user.email })}
                    onClick={() => setStaffSent(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0f2557] text-white rounded-lg text-xs font-medium hover:bg-blue-900 transition-colors"
                  >
                    <Send className="w-3 h-3" /> Send to Staff <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                )}
              </div>
              <div className={`border rounded-xl p-4 transition-colors ${adminSent ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Security Record</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mb-3 leading-relaxed">Sends a security notice to your inbox confirming the account creation for your records.</p>
                {adminSent ? (
                  <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium">
                    <CheckCircle className="w-3.5 h-3.5" /> Email opened in your mail client
                  </div>
                ) : (
                  <a
                    href={buildAdminMailto({ staffName: successInfo.name, staffEmail: successInfo.email, staffRole: successInfo.role, adminEmail: user.email, adminName: userData?.name || user.email })}
                    onClick={() => setAdminSent(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-medium hover:bg-amber-600 transition-colors"
                  >
                    <Send className="w-3 h-3" /> Send to Myself <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Temporary password is <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-600">123456</code> — staff will be forced to change it on first login.
            </p>
          </div>
        </div>
      )}

      {/* ── Staff table ── */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 p-5 border-b border-gray-100">
          <Users className="w-5 h-5 text-blue-600" />
          <h2 className="font-semibold text-[#0f2557]">Staff Accounts</h2>
          <span className="ml-auto text-xs text-gray-400">{users.length} member{users.length !== 1 ? "s" : ""}</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-gray-400 text-sm">No staff accounts yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Name", "Email", "Role", "Module Access", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#0f2557] flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {u.name?.charAt(0)?.toUpperCase() || "?"}
                        </div>
                        <span className="text-sm font-medium text-gray-800 whitespace-nowrap">{u.name || "—"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                        {u.role || "staff"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "admin" ? (
                        <span className="text-xs text-purple-600 font-medium">All modules</span>
                      ) : (u.allowed_modules || []).length === 0 ? (
                        <span className="text-xs text-gray-400 italic">No access</span>
                      ) : (u.allowed_modules || []).length === MODULES.length ? (
                        <span className="text-xs text-green-600 font-medium">All modules</span>
                      ) : (
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {(u.allowed_modules || []).map((m) => (
                            <span key={m} className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-medium">
                              {MODULES.find((mod) => mod.id === m)?.label || m}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {u.must_change_password ? (
                        <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full w-fit whitespace-nowrap">
                          Awaiting password change
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full w-fit">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {u.role !== "admin" && (
                          <button
                            onClick={() => openEditModules(u)}
                            className="text-blue-400 hover:text-blue-600 transition-colors"
                            title="Edit module access"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteTarget(u.id)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                          title="Remove staff"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Edit Module Access Modal ── */}
      {editTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0f2557]">Edit Module Access</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {editTarget.name} — changes apply to all BLs
                </p>
              </div>
              <button onClick={() => setEditTarget(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-9 h-9 rounded-full bg-[#0f2557] flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {editTarget.name?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{editTarget.name}</p>
                  <p className="text-xs text-gray-500">{editTarget.email}</p>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2">
                <LayoutGrid className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 leading-relaxed">
                  The modules selected below will be accessible to this staff member across <strong>every Bill of Lading</strong>.
                </p>
              </div>

              <ModuleSelector selected={editModules} onChange={setEditModules} />

              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleSaveModules}
                  disabled={savingModules}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#0f2557] text-white rounded-lg text-sm font-semibold hover:bg-blue-900 disabled:opacity-70 transition-colors"
                >
                  {savingModules ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {savingModules ? "Saving..." : "Save Access"}
                </button>
                <button
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Create Staff Modal ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0f2557]">Add Staff Account</h2>
                <p className="text-xs text-gray-400 mt-0.5">Set credentials and module access in one step</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5">
              <div className="mb-5 p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2.5">
                <Mail className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 leading-relaxed">
                  Account will use temporary password <code className="bg-blue-100 px-1 rounded font-mono">123456</code>.
                  Staff must change it on first login. After creation you will send notification emails.
                </p>
              </div>

              <form onSubmit={handleCreate} className="space-y-5">
                {/* Account details section */}
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Account Details</p>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g. John Doe"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="staff@akemsinvestment.co.tz"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                    <div className="relative">
                      <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      >
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Module access section — hidden for admin role */}
                {form.role === "staff" && (
                  <div className="space-y-3 pt-1 border-t border-gray-100">
                    <div>
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-4 mb-1">Module Access</p>
                      <p className="text-xs text-gray-400">Applies to every Bill of Lading this staff can view.</p>
                    </div>
                    <ModuleSelector
                      selected={form.allowedModules}
                      onChange={(modules) => setForm({ ...form, allowedModules: modules })}
                    />
                  </div>
                )}

                {form.role === "admin" && (
                  <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl text-xs text-purple-700">
                    Admin accounts have full access to all modules on every BL.
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#0f2557] text-white rounded-lg text-sm font-semibold hover:bg-blue-900 disabled:opacity-70 transition-colors"
                  >
                    {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    {creating ? "Creating Account..." : "Create Account"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
