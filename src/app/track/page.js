"use client";
import { useState } from "react";
import PublicNav from "@/components/public/PublicNav";
import PublicFooter from "@/components/public/PublicFooter";
import WhatsAppButton from "@/components/public/WhatsAppButton";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Search, Package, Clock, User, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";

const statusColors = {
  "Documents Received": "bg-blue-100 text-blue-700",
  "Processing": "bg-yellow-100 text-yellow-700",
  "At Customs": "bg-purple-100 text-purple-700",
  "Cleared": "bg-green-100 text-green-700",
  "Delivered": "bg-gray-100 text-gray-700",
};

const statusSteps = ["Documents Received", "Processing", "At Customs", "Cleared", "Delivered"];

export default function TrackPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const q = query(
        collection(db, "bls"),
        where("tracking_code", "==", code.trim().toUpperCase())
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setError("No shipment found with that tracking code. Please check and try again.");
      } else {
        const data = { id: snap.docs[0].id, ...snap.docs[0].data() };
        setResult(data);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    }
    setLoading(false);
  };

  const stepIndex = result ? statusSteps.indexOf(result.status) : -1;

  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      <section className="bg-[#0f2557] pt-28 pb-16 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Package className="w-12 h-12 text-amber-400 mx-auto mb-4" />
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Track Your Shipment</h1>
          <p className="text-blue-200 mb-8">Enter your BL number or tracking code to get the latest status of your cargo.</p>

          <form onSubmit={handleSearch} className="flex gap-3 max-w-lg mx-auto">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. BL-20240001"
              className="flex-1 px-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-amber-400 text-[#0f2557] font-semibold rounded-lg hover:bg-amber-300 transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Track
            </button>
          </form>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fadeInUp">
              {/* Summary Card */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wide mb-1">Tracking Code</div>
                    <div className="font-display text-2xl font-bold text-[#0f2557]">{result.tracking_code}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[result.status] || "bg-gray-100 text-gray-700"}`}>
                    {result.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <User className="w-4 h-4 text-blue-500" />
                    <span className="text-sm"><span className="text-gray-400">Client: </span>{result.client_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Package className="w-4 h-4 text-blue-500" />
                    <span className="text-sm"><span className="text-gray-400">Cargo: </span>{result.cargo_description}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span className="text-sm"><span className="text-gray-400">Last Updated: </span>
                      {result.updated_at?.toDate ? format(result.updated_at.toDate(), "dd MMM yyyy, HH:mm") : "N/A"}
                    </span>
                  </div>
                  {result.shipping_line && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <CheckCircle className="w-4 h-4 text-blue-500" />
                      <span className="text-sm"><span className="text-gray-400">Shipping Line: </span>{result.shipping_line}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Steps */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h3 className="font-display font-bold text-[#0f2557] mb-6">Shipment Progress</h3>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                  <div className="space-y-6">
                    {statusSteps.map((step, i) => {
                      const done = i <= stepIndex;
                      const current = i === stepIndex;
                      return (
                        <div key={step} className="flex items-center gap-4 relative">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 ${done ? "bg-[#0f2557] border-[#0f2557]" : "bg-white border-gray-300"}`}>
                            {done ? <CheckCircle className="w-4 h-4 text-white" /> : <div className="w-2 h-2 bg-gray-300 rounded-full" />}
                          </div>
                          <div>
                            <div className={`font-medium text-sm ${done ? "text-[#0f2557]" : "text-gray-400"}`}>{step}</div>
                            {current && <div className="text-xs text-blue-500">Current Status</div>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Public Notes */}
              {result.public_note && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="text-sm font-medium text-blue-700 mb-1">Note from AKEMO&apos;S:</div>
                  <div className="text-blue-800 text-sm">{result.public_note}</div>
                </div>
              )}
            </div>
          )}

          {!result && !error && !loading && (
            <div className="text-center text-gray-400 py-16">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p>Enter your tracking code above to see shipment details.</p>
            </div>
          )}
        </div>
      </section>

      <WhatsAppButton />
      <PublicFooter />
    </div>
  );
}
