"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Send, MessageSquare, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function NotesSection({ blId }) {
  const { user, userData } = useAuth();
  const [notes, setNotes] = useState([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!blId) return;
    const q = query(
      collection(db, "notes"),
      where("bl_id", "==", blId),
      orderBy("timestamp", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [blId]);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, "notes"), {
        bl_id: blId,
        message: message.trim(),
        created_by: userData?.name || user.email,
        created_by_id: user.uid,
        timestamp: serverTimestamp(),
      });
      setMessage("");
    } catch (err) {
      console.error(err);
    }
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 p-5 border-b border-gray-100">
        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
          <MessageSquare className="w-4 h-4 text-gray-600" />
        </div>
        <div>
          <div className="font-semibold text-[#0f2557]">Notes & Activity Log</div>
          <div className="text-xs text-gray-400">{notes.length} entries</div>
        </div>
      </div>

      {/* Notes list */}
      <div className="max-h-72 overflow-y-auto p-5 space-y-3">
        {notes.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-6">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
            No notes yet. Add the first note below.
          </div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-[#0f2557] flex items-center justify-center text-white text-xs font-bold shrink-0">
                {note.created_by?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-medium text-gray-700">{note.created_by}</span>
                  <span className="text-[10px] text-gray-400">
                    {note.timestamp?.toDate ? format(note.timestamp.toDate(), "dd MMM yyyy, HH:mm") : ""}
                  </span>
                </div>
                <div className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 whitespace-pre-wrap">
                  {note.message}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 p-4 flex gap-2">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a note... (Enter to send)"
          rows={2}
          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSend}
          disabled={sending || !message.trim()}
          className="px-3 py-2 bg-[#0f2557] text-white rounded-lg hover:bg-blue-900 transition-colors disabled:opacity-50"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
