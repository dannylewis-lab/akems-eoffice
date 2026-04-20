"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { logActivity } from "@/lib/activity";
import TRAModule from "@/components/office/TRAModule";
import TBSModule from "@/components/office/TBSModule";
import ShippingModule from "@/components/office/ShippingModule";
import ICDModule from "@/components/office/ICDModule";
import TPAModule from "@/components/office/TPAModule";
import DepositModule from "@/components/office/DepositModule";
import NotesSection from "@/components/office/NotesSection";
import BLOverviewSummary from "@/components/office/BLOverviewSummary";
import ActivityLog from "@/components/office/ActivityLog";
import ConfirmModal from "@/components/office/ConfirmModal";
import BLAccessControl from "@/components/office/BLAccessControl";
import {
  ArrowLeft, Edit2, Save, X, Loader2, Package,
  Calendar, User, Ship, Box, Trash2, Printer, Activity,
} from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";

const BL_STATUSES = ["Documents Received", "Processing", "At Customs", "Cleared", "Delivered"];
const STATUS_COLORS = {
  "Documents Received": "bg-blue-100 text-blue-700",
  "Processing": "bg-yellow-100 text-yellow-700",
  "At Customs": "bg-purple-100 text-purple-700",
  "Cleared": "bg-green-100 text-green-700",
  "Delivered": "bg-gray-100 text-gray-700",
};

export default function BLDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { userData, user } = useAuth();

  const [bl, setBl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    const blSnap = await getDoc(doc(db, "bls", id));
    if (!blSnap.exists()) { router.push("/office/bls"); return; }
    const blData = { id: blSnap.id, ...blSnap.data() };
    setBl(blData);
    setEditForm({
      client_name: blData.client_name,
      container_count: blData.container_count,
      cargo_description: blData.cargo_description,
      shipping_line: blData.shipping_line,
      status: blData.status,
      public_note: blData.public_note || "",
    });
    setLoading(false);
  };

  useEffect(() => { if (user) fetchData(); }, [id, user]);

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      const prevStatus = bl.status;
      await updateDoc(doc(db, "bls", id), {
        ...editForm,
        container_count: Number(editForm.container_count),
        updated_at: serverTimestamp(),
      });
      if (prevStatus !== editForm.status) {
        await logActivity(id, "Status Updated", `${prevStatus} → ${editForm.status}`, user, userData);
      } else {
        await logActivity(id, "BL Details Updated", "", user, userData);
      }
      toast.success("BL updated!");
      setEditing(false);
      fetchData();
    } catch {
      toast.error("Update failed");
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await updateDoc(doc(db, "bls", id), { deleted: true, deleted_at: serverTimestamp() });
      await logActivity(id, "BL Deleted", "", user, userData);
      toast.success("BL deleted");
      router.push("/office/bls");
    } catch {
      toast.error("Delete failed");
      setDeleting(false);
      setDeleteModal(false);
    }
  };

  const handlePrint = () => window.print();

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[300px]">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );

  if (!bl) return null;

  const isAdmin = userData?.role === "admin";
  const isTeamMember = bl.team_member_uid === user?.uid;
  const canViewAll = isAdmin || isTeamMember;

  // Global modules set on the staff's account (admin page) + any per-BL override (BLAccessControl)
  const globalModules = userData?.allowed_modules || [];
  const perBLModules = bl.authorized_staff?.[user?.uid]?.modules || [];
  const myAuthorizedModules = canViewAll
    ? ["tbs", "tra", "shipping", "icd", "tpa", "deposit"]
    : [...new Set([...globalModules, ...perBLModules])];

  const canViewModule = (moduleId) => myAuthorizedModules.includes(moduleId);

  const allTabs = [
    { id: "overview", label: "Overview" },
    { id: "tbs", label: "TBS/Chemical", module: "tbs" },
    { id: "tra", label: "TRA", module: "tra" },
    { id: "shipping", label: "Shipping Line", module: "shipping" },
    { id: "icd", label: "ICD", module: "icd" },
    { id: "tpa", label: "TPA", module: "tpa" },
    { id: "deposit", label: "Deposit", module: "deposit" },
    { id: "notes", label: "Notes" },
    { id: "activity", label: "Activity" },
  ];

  const tabs = allTabs.filter((t) => !t.module || canViewModule(t.module));

  return (
    <>
      <ConfirmModal
        open={deleteModal}
        title="Delete Bill of Lading"
        message={`You are about to permanently delete ${bl.tracking_code} and all its associated data including documents, notes, and activity logs.`}
        confirmLabel="Delete BL"
        confirmText={bl.tracking_code}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal(false)}
      />

      <div className="p-6 print:p-0">
        {/* Header */}
        <div className="flex items-start justify-between mb-6 flex-wrap gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <Link href="/office/bls" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft className="w-4 h-4 text-gray-500" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#0f2557] font-mono">{bl.tracking_code}</h1>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[bl.status] || "bg-gray-100 text-gray-600"}`}>
                  {bl.status}
                </span>
              </div>
              <p className="text-gray-400 text-sm">{bl.client_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm text-gray-600"
            >
              <Printer className="w-3.5 h-3.5" /> Print
            </button>
            {userData?.role === "admin" && (
              <button onClick={() => setDeleteModal(true)} className="flex items-center gap-1.5 px-3 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )}
            {!editing ? (
              <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
            ) : (
              <>
                <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 rounded-lg text-sm">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#0f2557] text-white rounded-lg text-sm hover:bg-blue-900 disabled:opacity-70"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  Save
                </button>
              </>
            )}
          </div>
        </div>

        {/* Print header */}
        <div className="hidden print:block mb-6 border-b pb-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-[#0f2557]">AKEMO&apos;S INVESTMENT</div>
              <div className="text-sm text-gray-500">Bill of Lading Summary</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold font-mono">{bl.tracking_code}</div>
              <div className="text-sm text-gray-500">{bl.status}</div>
              <div className="text-xs text-gray-400">Printed: {format(new Date(), "dd MMM yyyy, HH:mm")}</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 mb-6 border-b border-gray-100 print:hidden">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === t.id ? "bg-[#0f2557] text-white" : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              }`}
            >
              {t.id === "activity" && <Activity className="w-3.5 h-3.5" />}
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
              <h2 className="font-display font-bold text-[#0f2557] mb-4">BL Details</h2>
              {editing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "Client Name", key: "client_name" },
                    { label: "Shipping Line", key: "shipping_line" },
                    { label: "Containers", key: "container_count", type: "number" },
                  ].map(({ label, key, type = "text" }) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                      <input
                        type={type}
                        value={editForm[key]}
                        onChange={(e) => setEditForm({ ...editForm, [key]: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {BL_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Cargo Description</label>
                    <textarea
                      value={editForm.cargo_description}
                      onChange={(e) => setEditForm({ ...editForm, cargo_description: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Public Note</label>
                    <textarea
                      value={editForm.public_note}
                      onChange={(e) => setEditForm({ ...editForm, public_note: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {[
                    { icon: User, label: "Client", value: bl.client_name },
                    { icon: Ship, label: "Shipping Line", value: bl.shipping_line },
                    { icon: Box, label: "Containers", value: bl.container_count },
                    { icon: Package, label: "Cargo", value: bl.cargo_description },
                    { icon: User, label: "Assigned Staff", value: bl.assigned_staff },
                    { icon: Calendar, label: "Created", value: bl.created_at?.toDate ? format(bl.created_at.toDate(), "dd MMM yyyy") : "—" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label}>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                        <Icon className="w-3 h-3" /> {label}
                      </div>
                      <div className="text-sm font-medium text-gray-800">{value || "—"}</div>
                    </div>
                  ))}
                  {bl.public_note && (
                    <div className="sm:col-span-2 md:col-span-3 p-3 bg-blue-50 rounded-xl">
                      <div className="text-xs text-blue-500 font-medium mb-1">Public Note</div>
                      <div className="text-sm text-blue-800">{bl.public_note}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <BLOverviewSummary bl={bl} authorizedModules={myAuthorizedModules} />
            {isAdmin && (
              <BLAccessControl bl={bl} onUpdate={fetchData} user={user} userData={userData} />
            )}
          </div>
        )}

        {activeTab === "tbs" && <TBSModule bl={bl} onUpdate={fetchData} blId={id} user={user} userData={userData} />}
        {activeTab === "tra" && <TRAModule bl={bl} onUpdate={fetchData} blId={id} user={user} userData={userData} />}
        {activeTab === "shipping" && <ShippingModule bl={bl} onUpdate={fetchData} blId={id} user={user} userData={userData} />}
        {activeTab === "icd" && <ICDModule bl={bl} onUpdate={fetchData} blId={id} user={user} userData={userData} />}
        {activeTab === "tpa" && <TPAModule bl={bl} onUpdate={fetchData} user={user} userData={userData} />}
        {activeTab === "deposit" && <DepositModule bl={bl} onUpdate={fetchData} user={user} userData={userData} />}
        {activeTab === "notes" && <NotesSection blId={id} />}
        {activeTab === "activity" && <ActivityLog blId={id} />}
      </div>
    </>
  );
}
