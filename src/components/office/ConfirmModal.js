"use client";
import { useState, useEffect } from "react";
import { AlertTriangle, Loader2, ShieldAlert } from "lucide-react";

/**
 * Props:
 *  open          – boolean
 *  title         – string
 *  message       – string
 *  confirmLabel  – string (default "Delete")
 *  danger        – boolean (default true)  red styling
 *  loading       – boolean
 *  confirmText   – string (optional) – if provided, user must type this exact value to unlock the confirm button
 *  onConfirm     – () => void
 *  onCancel      – () => void
 */
export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Delete",
  danger = true,
  loading = false,
  confirmText,
  onConfirm,
  onCancel,
}) {
  const [typed, setTyped] = useState("");

  // Reset typed value whenever modal opens/closes
  useEffect(() => { if (!open) setTyped(""); }, [open]);

  if (!open) return null;

  const requiresTyping = Boolean(confirmText);
  const canConfirm = !requiresTyping || typed === confirmText;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">

        {/* Danger zone banner */}
        <div className={`px-5 py-3 flex items-center gap-2 ${danger ? "bg-red-600" : "bg-amber-500"}`}>
          <ShieldAlert className="w-4 h-4 text-white shrink-0" />
          <span className="text-white text-xs font-semibold uppercase tracking-widest">
            Danger Zone
          </span>
        </div>

        <div className="p-6">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 ${danger ? "bg-red-100" : "bg-amber-100"}`}>
            <AlertTriangle className={`w-6 h-6 ${danger ? "text-red-600" : "text-amber-600"}`} />
          </div>

          <h2 className="font-display text-lg font-bold text-center text-gray-800 mb-2">{title}</h2>
          <p className="text-sm text-gray-500 text-center mb-4">{message}</p>

          {/* This action is irreversible warning */}
          <div className={`flex items-start gap-2 p-3 rounded-xl mb-4 ${danger ? "bg-red-50 border border-red-200" : "bg-amber-50 border border-amber-200"}`}>
            <AlertTriangle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${danger ? "text-red-500" : "text-amber-500"}`} />
            <p className={`text-xs ${danger ? "text-red-700" : "text-amber-700"}`}>
              <strong>This action is irreversible.</strong> Once confirmed, this cannot be undone.
            </p>
          </div>

          {/* Type-to-confirm input */}
          {requiresTyping && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-1.5">
                Type <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-700">{confirmText}</code> to confirm:
              </p>
              <input
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={confirmText}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400 font-mono"
                autoComplete="off"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={loading}
              className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading || !canConfirm}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                danger ? "bg-red-600 hover:bg-red-700" : "bg-amber-500 hover:bg-amber-600"
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
