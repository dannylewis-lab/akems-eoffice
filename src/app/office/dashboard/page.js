"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Package, CheckCircle, Clock, AlertTriangle, ArrowRight, Plus, TrendingUp } from "lucide-react";
import { format, startOfMonth, subMonths } from "date-fns";
import { DashboardSkeleton } from "@/components/office/Skeleton";
import dynamic from "next/dynamic";

const PieChart = dynamic(() => import("recharts").then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import("recharts").then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import("recharts").then(m => m.Cell), { ssr: false });
const Tooltip = dynamic(() => import("recharts").then(m => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import("recharts").then(m => m.ResponsiveContainer), { ssr: false });
const BarChart = dynamic(() => import("recharts").then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import("recharts").then(m => m.Bar), { ssr: false });
const XAxis = dynamic(() => import("recharts").then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import("recharts").then(m => m.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import("recharts").then(m => m.CartesianGrid), { ssr: false });

const STATUS_COLORS = {
  "Documents Received": "#3b82f6",
  "Processing": "#f59e0b",
  "At Customs": "#8b5cf6",
  "Cleared": "#10b981",
  "Delivered": "#6b7280",
};

const statusColors = {
  "Documents Received": "badge-processing",
  "Processing": "badge-processing",
  "At Customs": "badge-pending",
  "Cleared": "badge-completed",
  "Delivered": "badge-completed",
};

function buildMonthlyData(bls) {
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = subMonths(new Date(), 5 - i);
    return { month: format(d, "MMM"), start: startOfMonth(d), count: 0 };
  });
  bls.forEach((bl) => {
    const created = bl.created_at?.toDate?.();
    if (!created) return;
    months.forEach((m) => {
      if (format(created, "MMM yyyy") === format(m.start, "MMM yyyy")) m.count++;
    });
  });
  return months.map(({ month, count }) => ({ month, BLs: count }));
}

export default function DashboardPage() {
  const { user, userData } = useAuth();
  const [bls, setBls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchBls = async () => {
      const snap = await getDocs(query(collection(db, "bls"), orderBy("created_at", "desc")));
      setBls(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    fetchBls();
  }, [user]);

  if (loading) return <DashboardSkeleton />;

  const total = bls.length;
  const active = bls.filter((b) => !["Delivered"].includes(b.status)).length;
  const completed = bls.filter((b) => b.status === "Delivered").length;
  const pending = bls.filter((b) => b.status === "Documents Received").length;
  const recent = bls.slice(0, 6);

  // Pie chart data
  const pieData = Object.entries(
    bls.reduce((acc, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const monthlyData = buildMonthlyData(bls);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0f2557]">
            Welcome back, {userData?.name?.split(" ")[0] || "Staff"}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">{format(new Date(), "EEEE, dd MMMM yyyy")}</p>
        </div>
        <Link
          href="/office/bls/new"
          className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg hover:bg-blue-900 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          New BL
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total BLs", value: total, icon: Package, color: "bg-blue-50 text-blue-700", border: "border-blue-200" },
          { label: "Active BLs", value: active, icon: Clock, color: "bg-yellow-50 text-yellow-700", border: "border-yellow-200" },
          { label: "Completed", value: completed, icon: CheckCircle, color: "bg-green-50 text-green-700", border: "border-green-200" },
          { label: "New / Pending", value: pending, icon: AlertTriangle, color: "bg-red-50 text-red-700", border: "border-red-200" },
        ].map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white border ${border} rounded-2xl p-5`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="font-display text-3xl font-bold text-[#0f2557]">{value}</div>
            <div className="text-gray-400 text-sm mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {total > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Status breakdown pie */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-gray-400" />
              <h3 className="font-display font-bold text-[#0f2557] text-sm">Status Breakdown</h3>
            </div>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#e5e7eb"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="flex-1 space-y-2">
                {pieData.map(({ name, value }) => (
                  <li key={name} className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[name] || "#e5e7eb" }} />
                    <span className="flex-1 text-gray-600 truncate">{name}</span>
                    <span className="font-semibold text-gray-800">{value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Monthly volume bar */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-gray-400" />
              <h3 className="font-display font-bold text-[#0f2557] text-sm">Monthly Volume (6 months)</h3>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={monthlyData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={24} />
                <Tooltip cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="BLs" fill="#0f2557" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent BLs */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-display font-bold text-[#0f2557]">Recent Bill of Lading</h2>
          <Link href="/office/bls" className="text-sm text-blue-600 flex items-center gap-1 hover:gap-2 transition-all">
            View All <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No BLs yet. <Link href="/office/bls/new" className="text-blue-600">Create your first BL.</Link></p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recent.map((bl) => (
              <Link key={bl.id} href={`/office/bls/${bl.id}`} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Package className="w-4 h-4 text-blue-700" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{bl.tracking_code}</div>
                    <div className="text-gray-400 text-xs">{bl.client_name}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[bl.status] || "badge-pending"}`}>
                    {bl.status}
                  </span>
                  <span className="text-gray-300 text-xs">
                    {bl.created_at?.toDate ? format(bl.created_at.toDate(), "dd MMM") : ""}
                  </span>
                  <ArrowRight className="w-3 h-3 text-gray-300" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
