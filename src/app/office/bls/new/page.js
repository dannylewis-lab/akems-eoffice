"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

const generateTrackingCode = () => {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BL-${year}${rand}`;
};

export default function NewBLPage() {
  const { user, userData } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    client_name: "",
    container_count: 1,
    cargo_description: "",
    shipping_line: "",
    status: "Documents Received",
    public_note: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const docRef = await addDoc(collection(db, "bls"), {
        ...form,
        container_count: Number(form.container_count),
        tracking_code: generateTrackingCode(),
        assigned_staff: userData?.name || user.email,
        assigned_staff_id: user.uid,
        // Access control — admin assigns team member + per-module staff after creation
        team_member_uid: null,
        authorized_staff: {},
        // TBS Module
        tbs: { required: false, status: "Pending", notes: "" },
        // TRA Module defaults
        tra: { status: "Pending", notes: "" },
        // Shipping Line Module
        shipping: { shipping_fee: "", deposit_type: "", tip_number: "", amount: "", notes: "" },
        // ICD Module
        icd: { status: "Pending", notes: "" },
        // TPA Module
        tpa: { status: "Pending", reference: "", amount: "", payment_date: "", notes: "" },
        // Deposit Module
        deposit: { type: "Amount", amount: "", tip_number: "", status: "Pending", notes: "" },
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      });
      toast.success("BL created successfully!");
      router.push(`/office/bls/${docRef.id}`);
    } catch (err) {
      toast.error("Failed to create BL: " + err.message);
    }
    setLoading(false);
  };

  const Field = ({ label, name, type = "text", required, options, rows }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {options ? (
        <select
          name={name}
          value={form[name]}
          onChange={handleChange}
          required={required}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : rows ? (
        <textarea
          name={name}
          value={form[name]}
          onChange={handleChange}
          rows={rows}
          required={required}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ) : (
        <input
          type={type}
          name={name}
          value={form[name]}
          onChange={handleChange}
          required={required}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      )}
    </div>
  );

  return (
    <div className="p-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/office/bls" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-4 h-4 text-gray-500" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0f2557]">New Bill of Lading</h1>
          <p className="text-gray-400 text-sm">A tracking code will be auto-generated</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 space-y-5">
        <Field label="Client Name" name="client_name" required />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Number of Containers" name="container_count" type="number" required />
          <Field label="Shipping Line" name="shipping_line" required />
        </div>
        <Field label="Cargo Description" name="cargo_description" required rows={3} />
        <Field
          label="Initial Status"
          name="status"
          options={["Documents Received", "Processing", "At Customs", "Cleared", "Delivered"]}
        />
        <Field label="Public Note (visible on tracking page)" name="public_note" rows={2} />

        <div className="pt-2 flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#0f2557] text-white rounded-lg font-medium hover:bg-blue-900 transition-colors disabled:opacity-70 text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? "Creating..." : "Create BL"}
          </button>
          <Link href="/office/bls" className="px-6 py-2.5 border border-gray-200 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
