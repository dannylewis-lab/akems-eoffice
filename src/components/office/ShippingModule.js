"use client";
import { useState } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Save, Loader2, ChevronDown, ChevronUp, DollarSign } from "lucide-react";
import toast from "react-hot-toast";
import ModuleDocUpload from "@/components/office/ModuleDocUpload";

export default function ShippingModule({ bl, onUpdate, user, userData }) {
  const [data, setData] = useState(bl.shipping || {
    shipping_fee: "",
    deposit_type: "",
    tip_number: "",
    amount: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        shipping: data,
        updated_at: serverTimestamp(),
      });
      await logActivity(bl.id, "Shipping Module Saved", data.shipping_fee ? `Fee: TZS ${Number(data.shipping_fee).toLocaleString()}` : "", user, userData);
      toast.success("Shipping module saved!");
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
          <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center text-cyan-700 font-bold text-xs">SL</div>
          <div className="text-left">
            <div className="font-semibold text-[#0f2557]">Shipping Line Module</div>
            <div className="text-xs text-gray-400">
              {data.shipping_fee ? `Fee: TZS ${Number(data.shipping_fee).toLocaleString()}` : "No fee entered"}
            </div>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-5">
          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Shipping Fee</div>
            <div className="relative max-w-xs">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                value={data.shipping_fee}
                onChange={(e) => setData({ ...data, shipping_fee: e.target.value })}
                placeholder="0.00"
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Container Deposit</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Deposit Type</label>
                <select
                  value={data.deposit_type}
                  onChange={(e) => setData({ ...data, deposit_type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select type</option>
                  <option value="WITH_RECEIPT">With Receipt</option>
                  <option value="WITHOUT_RECEIPT">Without Receipt</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">TIP Number</label>
                <input
                  type="text"
                  value={data.tip_number}
                  onChange={(e) => setData({ ...data, tip_number: e.target.value })}
                  placeholder="TIP-XXXXX"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Deposit Amount (TZS)</label>
                <input
                  type="number"
                  value={data.amount}
                  onChange={(e) => setData({ ...data, amount: e.target.value })}
                  placeholder="0.00"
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
          </div>

          <div className="border-t border-gray-100 pt-4">
            <ModuleDocUpload blId={bl.id} module="shipping" docs={bl.shipping_docs || []} />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Shipping
          </button>
        </div>
      )}
    </div>
  );
}
