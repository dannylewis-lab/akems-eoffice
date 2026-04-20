"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Save, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import ModuleDocUpload from "@/components/office/ModuleDocUpload";

export default function TPAModule({ bl, onUpdate, user, userData }) {
  const [tpaData, setTpaData] = useState(
    bl.tpa || { status: "Pending", reference: "", amount: "", payment_date: "", notes: "" }
  );
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        tpa: tpaData,
        updated_at: serverTimestamp(),
      });
      await logActivity(bl.id, "TPA Module Saved", `Status: ${tpaData.status}`, user, userData);
      toast.success("TPA module saved!");
      if (onUpdate) onUpdate();
    } catch (e) {
      toast.error("Save failed: " + e.message);
    }
    setSaving(false);
  };

  const statusColorMap = {
    Paid: "bg-green-100 text-green-700",
    "Pending Payment": "bg-yellow-100 text-yellow-700",
    "Not Required": "bg-gray-100 text-gray-500",
    Pending: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-amber-700 font-bold text-xs">TPA</div>
          <div className="text-left">
            <div className="font-semibold text-[#0f2557]">TPA Module</div>
            <div className="text-xs text-gray-400">Tanzania Port Authority payments & documents</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColorMap[tpaData.status] || "bg-gray-100 text-gray-600"}`}>
            {tpaData.status}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select
                value={tpaData.status}
                onChange={(e) => setTpaData({ ...tpaData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {["Pending", "Pending Payment", "Paid", "Not Required"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">TPA Reference No.</label>
              <input
                type="text"
                value={tpaData.reference}
                onChange={(e) => setTpaData({ ...tpaData, reference: e.target.value })}
                placeholder="e.g. TPA-2024-00123"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Amount (TZS)</label>
              <input
                type="number"
                value={tpaData.amount}
                onChange={(e) => setTpaData({ ...tpaData, amount: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Payment Date</label>
              <input
                type="date"
                value={tpaData.payment_date}
                onChange={(e) => setTpaData({ ...tpaData, payment_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <input
                type="text"
                value={tpaData.notes}
                onChange={(e) => setTpaData({ ...tpaData, notes: e.target.value })}
                placeholder="Internal notes..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <ModuleDocUpload blId={bl.id} module="tpa" docs={bl.tpa_docs || []} />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save TPA
          </button>
        </div>
      )}
    </div>
  );
}
