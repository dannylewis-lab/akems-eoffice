"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Save, Loader2, ChevronDown, ChevronUp, CheckCircle, Circle } from "lucide-react";
import toast from "react-hot-toast";
import ModuleDocUpload from "@/components/office/ModuleDocUpload";

const TBS_DOCS = [
  { type: "TBS_CERTIFICATE", label: "TBS Certificate" },
  { type: "CHEMICAL_REPORT", label: "Chemical Report" },
];

export default function TBSModule({ bl, onUpdate, blId, user, userData }) {
  const [tbsData, setTbsData] = useState(bl.tbs || { required: false, status: "Pending", notes: "", checklist: {} });
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const toggleCheck = (type) => {
    setTbsData((prev) => ({
      ...prev,
      checklist: { ...prev.checklist, [type]: !prev.checklist?.[type] },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        tbs: tbsData,
        updated_at: serverTimestamp(),
      });
      await logActivity(bl.id, "TBS/Chemical Module Saved", `Status: ${tbsData.status}`, user, userData);
      toast.success("TBS/Chemical module saved!");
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
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-700 font-bold text-xs">TBS</div>
          <div className="text-left">
            <div className="font-semibold text-[#0f2557]">TBS / Chemical Module</div>
            <div className="text-xs text-gray-400">{tbsData.required ? "Required" : "Not Required"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            tbsData.status === "Approved" ? "bg-green-100 text-green-700" :
            tbsData.status === "Rejected" ? "bg-red-100 text-red-700" :
            tbsData.status === "Submitted" ? "bg-yellow-100 text-yellow-700" :
            "bg-gray-100 text-gray-600"
          }`}>{tbsData.status}</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-xl">
            <input
              type="checkbox"
              id="tbs-required"
              checked={tbsData.required}
              onChange={(e) => setTbsData({ ...tbsData, required: e.target.checked })}
              className="w-4 h-4 accent-purple-600"
            />
            <label htmlFor="tbs-required" className="text-sm font-medium text-purple-700">
              TBS/Chemical clearance is required for this shipment
            </label>
          </div>

          {tbsData.required && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                  <select
                    value={tbsData.status}
                    onChange={(e) => setTbsData({ ...tbsData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {["Pending", "Submitted", "Approved", "Rejected"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                  <input
                    type="text"
                    value={tbsData.notes}
                    onChange={(e) => setTbsData({ ...tbsData, notes: e.target.value })}
                    placeholder="Notes..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Document Checklist</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TBS_DOCS.map(({ type, label }) => {
                    const checked = tbsData.checklist?.[type];
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleCheck(type)}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                          checked ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {checked
                          ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                          : <Circle className="w-4 h-4 text-gray-300 shrink-0" />}
                        <span className={`text-sm font-medium ${checked ? "text-green-700" : "text-gray-600"}`}>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="border-t border-gray-100 pt-4">
            <ModuleDocUpload blId={bl.id} module="tbs" docs={bl.tbs_docs || []} />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save TBS
          </button>
        </div>
      )}
    </div>
  );
}
