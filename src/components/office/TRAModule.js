"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Save, Loader2, ChevronDown, ChevronUp, CheckCircle, Circle, Paperclip } from "lucide-react";
import toast from "react-hot-toast";
import ModuleDocUpload from "@/components/office/ModuleDocUpload";

const TRA_DOCS = [
  { type: "TRA_INVOICE", label: "TRA Invoice" },
  { type: "TRA_ASSESSMENT", label: "TRA Assessment" },
  { type: "TRA_RELEASE", label: "TRA Release" },
  { type: "BL_COPY", label: "BL Copy" },
  { type: "TRA_PAYMENT", label: "TRA Payment" },
];

export default function TRAModule({ bl, onUpdate, user, userData }) {
  const [traData, setTraData] = useState(bl.tra || { status: "Pending", notes: "", checklist: {} });
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [openItems, setOpenItems] = useState({});

  const toggleItem = (type) =>
    setOpenItems((prev) => ({ ...prev, [type]: !prev[type] }));

  const checkedCount = TRA_DOCS.filter((d) => traData.checklist?.[d.type]).length;

  const toggleCheck = (type) => {
    setTraData((prev) => ({
      ...prev,
      checklist: { ...prev.checklist, [type]: !prev.checklist?.[type] },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        tra: traData,
        updated_at: serverTimestamp(),
      });
      await logActivity(bl.id, "TRA Module Saved", `Status: ${traData.status}`, user, userData);
      toast.success("TRA module saved!");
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
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-700 font-bold text-xs">TRA</div>
          <div className="text-left">
            <div className="font-semibold text-[#0f2557]">TRA Module</div>
            <div className="text-xs text-gray-400">{checkedCount}/{TRA_DOCS.length} documents received</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            traData.status === "Completed" ? "bg-green-100 text-green-700" :
            traData.status === "In Progress" ? "bg-yellow-100 text-yellow-700" :
            "bg-gray-100 text-gray-600"
          }`}>{traData.status}</span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select
                value={traData.status}
                onChange={(e) => setTraData({ ...traData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {["Pending", "In Progress", "Completed"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <input
                type="text"
                value={traData.notes}
                onChange={(e) => setTraData({ ...traData, notes: e.target.value })}
                placeholder="Internal notes..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Document Checklist</div>
            <div className="flex flex-col gap-2">
              {TRA_DOCS.map(({ type, label }) => {
                const checked = traData.checklist?.[type];
                const itemOpen = openItems[type];
                const itemDocs = bl[`tra_docs_${type}`] || [];
                return (
                  <div
                    key={type}
                    className={`rounded-xl border transition-colors ${
                      checked ? "bg-green-50 border-green-200" : "bg-gray-50 border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 p-3">
                      <button
                        type="button"
                        onClick={() => toggleCheck(type)}
                        className="shrink-0"
                      >
                        {checked
                          ? <CheckCircle className="w-4 h-4 text-green-500" />
                          : <Circle className="w-4 h-4 text-gray-300" />}
                      </button>
                      <span className={`text-sm font-medium flex-1 ${checked ? "text-green-700" : "text-gray-600"}`}>
                        {label}
                      </span>
                      {itemDocs.length > 0 && (
                        <span className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                          <Paperclip className="w-3 h-3" />{itemDocs.length}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleItem(type)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {itemOpen
                          ? <ChevronUp className="w-4 h-4" />
                          : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                    {itemOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-gray-200">
                        <ModuleDocUpload
                          blId={bl.id}
                          module="tra"
                          fieldOverride={`tra_docs_${type}`}
                          docs={itemDocs}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save TRA
          </button>
        </div>
      )}
    </div>
  );
}
