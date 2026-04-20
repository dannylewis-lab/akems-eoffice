"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Save, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import ModuleDocUpload from "@/components/office/ModuleDocUpload";

export default function ICDModule({ bl, onUpdate, user, userData }) {
  const [data, setData] = useState(bl.icd || { status: "Pending", notes: "", entry_number: "", release_date: "" });
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        icd: data,
        updated_at: serverTimestamp(),
      });
      await logActivity(bl.id, "ICD Module Saved", `Status: ${data.status}${data.entry_number ? `, Entry: ${data.entry_number}` : ""}`, user, userData);
      toast.success("ICD module saved!");
      if (onUpdate) onUpdate();
    } catch (e) {
      toast.error("Save failed: " + e.message);
    }
    setSaving(false);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-orange-700 font-bold text-xs">ICD</div>
          <div className="text-left">
            <div className="font-semibold text-[#0f2557]">ICD Module</div>
            <div className="text-xs text-gray-400">{data.entry_number ? `Entry: ${data.entry_number}` : "No entry number yet"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            data.status === "Completed" ? "bg-green-100 text-green-700" :
            data.status === "Processing" ? "bg-yellow-100 text-yellow-700" :
            "bg-gray-100 text-gray-600"
          }`}>{data.status}</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">ICD Status</label>
              <select
                value={data.status}
                onChange={(e) => setData({ ...data, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {["Pending", "Processing", "Completed"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Entry Number</label>
              <input
                type="text"
                value={data.entry_number}
                onChange={(e) => setData({ ...data, entry_number: e.target.value })}
                placeholder="e.g. ICD-2024-001"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Release Date</label>
              <input
                type="date"
                value={data.release_date}
                onChange={(e) => setData({ ...data, release_date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <input
                type="text"
                value={data.notes}
                onChange={(e) => setData({ ...data, notes: e.target.value })}
                placeholder="Notes..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <ModuleDocUpload blId={bl.id} module="icd" docs={bl.icd_docs || []} />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save ICD
          </button>
        </div>
      )}
    </div>
  );
}
