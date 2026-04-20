"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { Clock, User, Activity } from "lucide-react";
import { format } from "date-fns";

export default function ActivityLog({ blId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "bls", blId, "activity"), orderBy("at", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, [blId]);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-5">
        <Activity className="w-4 h-4 text-gray-500" />
        <h2 className="font-display font-bold text-[#0f2557]">Activity Log</h2>
        <span className="ml-auto text-xs text-gray-400">{logs.length} event{logs.length !== 1 ? "s" : ""}</span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5 py-1">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <p className="text-sm text-gray-400 italic">No activity recorded yet.</p>
      ) : (
        <ol className="relative border-l border-gray-200 ml-3 space-y-5">
          {logs.map((log) => (
            <li key={log.id} className="ml-5">
              <span className="absolute -left-2.5 w-5 h-5 bg-[#0f2557] rounded-full flex items-center justify-center">
                <span className="w-2 h-2 bg-amber-400 rounded-full" />
              </span>
              <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                <div className="font-medium text-sm text-gray-800">{log.action}</div>
                {log.details && <div className="text-xs text-gray-500 mt-0.5">{log.details}</div>}
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><User className="w-3 h-3" />{log.by}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {log.at?.toDate ? format(log.at.toDate(), "dd MMM yyyy, HH:mm") : "—"}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
