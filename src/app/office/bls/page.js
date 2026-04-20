"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Package, Plus, Search, Filter, ArrowRight, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import { BLListSkeleton } from "@/components/office/Skeleton";

const statusColors = {
  "Documents Received": "badge-processing",
  "Processing": "badge-processing",
  "At Customs": "badge-pending",
  "Cleared": "badge-completed",
  "Delivered": "badge-completed",
};

const allStatuses = ["All", "Documents Received", "Processing", "At Customs", "Cleared", "Delivered"];

export default function BLsPage() {
  const { user } = useAuth();
  const [bls, setBls] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    if (!user) return;
    const fetchBls = async () => {
      const snap = await getDocs(query(collection(db, "bls"), orderBy("created_at", "desc")));
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setBls(data);
      setFiltered(data);
      setLoading(false);
    };
    fetchBls();
  }, [user]);

  useEffect(() => {
    let result = bls;
    if (statusFilter !== "All") result = result.filter((b) => b.status === statusFilter);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.tracking_code?.toLowerCase().includes(s) ||
          b.client_name?.toLowerCase().includes(s) ||
          b.cargo_description?.toLowerCase().includes(s)
      );
    }
    setFiltered(result);
  }, [search, statusFilter, bls]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0f2557]">Bill of Lading</h1>
          <p className="text-gray-400 text-sm">{bls.length} total records</p>
        </div>
        <Link
          href="/office/bls/new"
          className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg hover:bg-blue-900 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          New BL
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by code, client, cargo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-9 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white"
          >
            {allStatuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <BLListSkeleton />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Tracking Code", "Client", "Cargo", "Containers", "Shipping Line", "Status", "Created", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((bl) => (
                  <tr key={bl.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-semibold text-[#0f2557]">{bl.tracking_code}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{bl.client_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 max-w-[150px] truncate">{bl.cargo_description}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 text-center">{bl.container_count}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{bl.shipping_line}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[bl.status] || "badge-pending"}`}>
                        {bl.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                      {bl.created_at?.toDate ? format(bl.created_at.toDate(), "dd MMM yyyy") : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/office/bls/${bl.id}`}
                        className="flex items-center gap-1 text-blue-600 text-xs hover:gap-2 transition-all font-medium"
                      >
                        Open <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
