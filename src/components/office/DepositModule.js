"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Save, Loader2, ChevronDown, ChevronUp, DollarSign } from "lucide-react";
import toast from "react-hot-toast";
import ModuleDocUpload from "@/components/office/ModuleDocUpload";

export default function DepositModule({ bl, onUpdate, user, userData }) {
  const [depositData, setDepositData] = useState(
    bl.deposit || { type: "Amount", amount: "", tip_number: "", status: "Pending", notes: "" }
  );
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        deposit: depositData,
        updated_at: serverTimestamp(),
      });
      await logActivity(
        bl.id,
        "Deposit Module Saved",
        `Type: ${depositData.type}, Status: ${depositData.status}`,
        user,
        userData
      );
      toast.success("Deposit module saved!");
      if (onUpdate) onUpdate();
    } catch (e) {
      toast.error("Save failed: " + e.message);
    }
    setSaving(false);
  };

  const statusColorMap = {
    Paid: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    "Not Required": "bg-gray-100 text-gray-500",
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center text-green-700">
            <DollarSign className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="font-semibold text-[#0f2557]">Deposit Module</div>
            <div className="text-xs text-gray-400">
              {depositData.type === "TIP" ? "TIP deposit" : "Cash amount deposit"} · receipt upload
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColorMap[depositData.status] || "bg-gray-100 text-gray-600"}`}>
            {depositData.status}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          {/* Deposit type toggle */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Deposit Type</label>
            <div className="flex gap-2">
              {["Amount", "TIP"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDepositData({ ...depositData, type: t })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    depositData.type === t
                      ? "bg-[#0f2557] text-white border-[#0f2557]"
                      : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {depositData.type === "Amount" ? (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount (TZS)</label>
                <input
                  type="number"
                  value={depositData.amount}
                  onChange={(e) => setDepositData({ ...depositData, amount: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">TIP Number</label>
                <input
                  type="text"
                  value={depositData.tip_number}
                  onChange={(e) => setDepositData({ ...depositData, tip_number: e.target.value })}
                  placeholder="e.g. TIP-2024-00456"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select
                value={depositData.status}
                onChange={(e) => setDepositData({ ...depositData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {["Pending", "Paid", "Not Required"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <input
                type="text"
                value={depositData.notes}
                onChange={(e) => setDepositData({ ...depositData, notes: e.target.value })}
                placeholder="Internal notes..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Receipt</div>
            <ModuleDocUpload blId={bl.id} module="deposit" docs={bl.deposit_docs || []} />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Deposit
          </button>
        </div>
      )}
    </div>
  );
}
