"use client";
import { FileText, ExternalLink, Download, Paperclip } from "lucide-react";

const TRA_ITEMS = [
  { key: "TRA_INVOICE", label: "TRA Invoice" },
  { key: "TPA_PAYMENT", label: "TPA Payment" },
  { key: "TRA_ASSESSMENT", label: "TRA Assessment" },
  { key: "TRA_RELEASE", label: "TRA Release" },
  { key: "BL_COPY", label: "BL Copy" },
  { key: "TRA_PAYMENT", label: "TRA Payment" },
];

function toDownloadUrl(url) {
  return url.replace("/upload/", "/upload/fl_attachment/");
}

function DocRow({ entry }) {
  return (
    <div className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-100">
      <FileText className="w-4 h-4 text-gray-400 shrink-0" />
      <span className="text-sm text-gray-700 flex-1 truncate">{entry.name}</span>
      <span className="text-xs text-gray-400 whitespace-nowrap hidden sm:block">
        {entry.uploadedBy} · {entry.uploadedAt ? new Date(entry.uploadedAt).toLocaleDateString() : ""}
      </span>
      <a
        href={entry.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-500 hover:text-blue-700 shrink-0"
        title="View"
      >
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
      <button
        type="button"
        onClick={() => window.open(toDownloadUrl(entry.url), "_blank")}
        className="text-gray-400 hover:text-blue-600 shrink-0 transition-colors"
        title="Download"
      >
        <Download className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function Section({ label, color, docs }) {
  if (!docs || docs.length === 0) return null;
  return (
    <div>
      <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${color}`}>{label}</div>
      <div className="space-y-1.5">
        {docs.map((entry, i) => <DocRow key={i} entry={entry} />)}
      </div>
    </div>
  );
}

export default function BLDocumentsOverview({ bl }) {
  const sections = [
    { label: "TBS / Chemical", color: "text-purple-600", docs: bl.tbs_docs },
    ...TRA_ITEMS.map(({ key, label }) => ({
      label: `TRA — ${label}`,
      color: "text-blue-600",
      docs: bl[`tra_docs_${key}`],
    })),
    { label: "Shipping Line", color: "text-cyan-600", docs: bl.shipping_docs },
    { label: "ICD", color: "text-orange-600", docs: bl.icd_docs },
  ];

  const totalDocs = sections.reduce((sum, s) => sum + (s.docs?.length || 0), 0);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
      <div className="flex items-center gap-2 mb-5">
        <Paperclip className="w-4 h-4 text-gray-500" />
        <h2 className="font-display font-bold text-[#0f2557]">Attached Documents</h2>
        {totalDocs > 0 && (
          <span className="ml-auto text-xs text-gray-400">{totalDocs} file{totalDocs !== 1 ? "s" : ""}</span>
        )}
      </div>

      {totalDocs === 0 ? (
        <p className="text-sm text-gray-400 italic">No documents have been attached to this BL yet.</p>
      ) : (
        <div className="space-y-5">
          {sections.map((s) => (
            <Section key={s.label} label={s.label} color={s.color} docs={s.docs} />
          ))}
        </div>
      )}
    </div>
  );
}
