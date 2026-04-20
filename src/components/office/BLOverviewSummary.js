"use client";
import { CheckCircle, Circle, Paperclip, FileText, ExternalLink, Download, DollarSign } from "lucide-react";

const TRA_ITEMS = [
  { key: "TRA_INVOICE",    label: "TRA Invoice" },
  { key: "TRA_ASSESSMENT", label: "TRA Assessment" },
  { key: "TRA_RELEASE",    label: "TRA Release" },
  { key: "BL_COPY",        label: "BL Copy" },
  { key: "TRA_PAYMENT",    label: "TRA Payment" },
];

function toDownloadUrl(url) {
  return url.replace("/upload/", "/upload/fl_attachment/");
}

/* ── small reusable pieces ── */

function StatusBadge({ status, colorMap }) {
  const cls = colorMap[status] || "bg-gray-100 text-gray-600";
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {status || "—"}
    </span>
  );
}

function Field({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <div className="text-xs text-gray-400 mb-0.5">{label}</div>
      <div className="text-sm font-medium text-gray-800">{value}</div>
    </div>
  );
}

function DocList({ docs }) {
  if (!docs || docs.length === 0) return null;
  return (
    <ul className="mt-2 space-y-1">
      {docs.map((d, i) => (
        <li key={i} className="flex items-center gap-2 text-xs text-gray-600 bg-white border border-gray-100 rounded-lg px-2.5 py-1.5">
          <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="flex-1 truncate">{d.name}</span>
          <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-600" title="View">
            <ExternalLink className="w-3 h-3" />
          </a>
          <button type="button" onClick={() => window.open(toDownloadUrl(d.url), "_blank")} className="text-gray-300 hover:text-blue-600" title="Download">
            <Download className="w-3 h-3" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function SectionHeader({ color, label, badge, docCount }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${color}`}>
          {label.split(" ")[0].slice(0, 3).toUpperCase()}
        </div>
        <span className="font-semibold text-[#0f2557] text-sm">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {docCount > 0 && (
          <span className="flex items-center gap-1 text-xs text-blue-500 font-medium">
            <Paperclip className="w-3 h-3" />{docCount}
          </span>
        )}
        {badge}
      </div>
    </div>
  );
}

/* ── TBS / Chemical ── */
function TBSSection({ bl }) {
  const tbs = bl.tbs || {};
  const docs = bl.tbs_docs || [];
  const checked = Object.values(tbs.checklist || {}).filter(Boolean).length;
  const total = 2;

  const statusMap = {
    Approved: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
    Submitted: "bg-yellow-100 text-yellow-700",
    Pending: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
      <SectionHeader
        color="bg-purple-100 text-purple-700"
        label="TBS / Chemical"
        docCount={docs.length}
        badge={tbs.required ? <StatusBadge status={tbs.status} colorMap={statusMap} /> : <span className="text-xs text-gray-400 italic">Not Required</span>}
      />

      {!tbs.required ? (
        <p className="text-xs text-gray-400">TBS/Chemical clearance not required for this shipment.</p>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status" value={tbs.status} />
            <Field label="Notes" value={tbs.notes} />
          </div>

          <div>
            <div className="text-xs text-gray-400 mb-1.5">Checklist ({checked}/{total})</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { key: "TBS_CERTIFICATE", label: "TBS Certificate" },
                { key: "CHEMICAL_REPORT", label: "Chemical Report" },
              ].map(({ key, label }) => {
                const done = tbs.checklist?.[key];
                return (
                  <div key={key} className={`flex items-center gap-2 text-xs px-2.5 py-1.5 rounded-lg border ${done ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-gray-200 text-gray-500"}`}>
                    {done ? <CheckCircle className="w-3.5 h-3.5 shrink-0" /> : <Circle className="w-3.5 h-3.5 shrink-0 text-gray-300" />}
                    {label}
                  </div>
                );
              })}
            </div>
          </div>

          <DocList docs={docs} />
        </div>
      )}
    </div>
  );
}

/* ── TRA ── */
function TRASection({ bl }) {
  const tra = bl.tra || {};
  const checkedCount = TRA_ITEMS.filter(({ key }) => tra.checklist?.[key]).length;
  const totalDocs = TRA_ITEMS.reduce((sum, { key }) => sum + (bl[`tra_docs_${key}`]?.length || 0), 0);

  const statusMap = {
    Completed: "bg-green-100 text-green-700",
    "In Progress": "bg-yellow-100 text-yellow-700",
    Pending: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
      <SectionHeader
        color="bg-blue-100 text-blue-700"
        label="TRA"
        docCount={totalDocs}
        badge={<StatusBadge status={tra.status} colorMap={statusMap} />}
      />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Notes" value={tra.notes} />
          <div>
            <div className="text-xs text-gray-400 mb-0.5">Progress</div>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-blue-500 h-1.5 rounded-full transition-all"
                  style={{ width: `${(checkedCount / TRA_ITEMS.length) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 shrink-0">{checkedCount}/{TRA_ITEMS.length}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {TRA_ITEMS.map(({ key, label }) => {
            const done = tra.checklist?.[key];
            const itemDocs = bl[`tra_docs_${key}`] || [];
            return (
              <div key={key} className={`rounded-lg border px-2.5 py-2 ${done ? "bg-green-50 border-green-200" : "bg-white border-gray-200"}`}>
                <div className={`flex items-center gap-1.5 text-xs font-medium ${done ? "text-green-700" : "text-gray-500"}`}>
                  {done ? <CheckCircle className="w-3.5 h-3.5 shrink-0" /> : <Circle className="w-3.5 h-3.5 shrink-0 text-gray-300" />}
                  <span className="flex-1 truncate">{label}</span>
                  {itemDocs.length > 0 && (
                    <span className="flex items-center gap-0.5 text-blue-500">
                      <Paperclip className="w-3 h-3" />{itemDocs.length}
                    </span>
                  )}
                </div>
                <DocList docs={itemDocs} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── Shipping Line ── */
function ShippingSection({ bl }) {
  const s = bl.shipping || {};
  const docs = bl.shipping_docs || [];

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
      <SectionHeader
        color="bg-cyan-100 text-cyan-700"
        label="Shipping Line"
        docCount={docs.length}
        badge={
          s.shipping_fee
            ? <span className="text-xs font-semibold text-cyan-700 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full">
                TZS {Number(s.shipping_fee).toLocaleString()}
              </span>
            : null
        }
      />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Shipping Fee" value={s.shipping_fee ? `TZS ${Number(s.shipping_fee).toLocaleString()}` : null} />
          <Field label="Deposit Type" value={s.deposit_type === "WITH_RECEIPT" ? "With Receipt" : s.deposit_type === "WITHOUT_RECEIPT" ? "Without Receipt" : s.deposit_type} />
          <Field label="TIP Number" value={s.tip_number} />
          <Field label="Deposit Amount" value={s.amount ? `TZS ${Number(s.amount).toLocaleString()}` : null} />
          {s.notes && <div className="col-span-2"><Field label="Notes" value={s.notes} /></div>}
        </div>

        {!s.shipping_fee && !s.tip_number && (
          <p className="text-xs text-gray-400 italic">No shipping details entered yet.</p>
        )}

        <DocList docs={docs} />
      </div>
    </div>
  );
}

/* ── ICD ── */
function ICDSection({ bl }) {
  const icd = bl.icd || {};
  const docs = bl.icd_docs || [];

  const statusMap = {
    Completed: "bg-green-100 text-green-700",
    Processing: "bg-yellow-100 text-yellow-700",
    Pending: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
      <SectionHeader
        color="bg-orange-100 text-orange-700"
        label="ICD"
        docCount={docs.length}
        badge={<StatusBadge status={icd.status} colorMap={statusMap} />}
      />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Entry Number" value={icd.entry_number} />
          <Field label="Release Date" value={icd.release_date} />
          {icd.notes && <div className="col-span-2"><Field label="Notes" value={icd.notes} /></div>}
        </div>

        {!icd.entry_number && !icd.release_date && (
          <p className="text-xs text-gray-400 italic">No ICD details entered yet.</p>
        )}

        <DocList docs={docs} />
      </div>
    </div>
  );
}

/* ── TPA ── */
function TPASection({ bl }) {
  const tpa = bl.tpa || {};
  const docs = bl.tpa_docs || [];

  const statusMap = {
    Paid: "bg-green-100 text-green-700",
    "Pending Payment": "bg-yellow-100 text-yellow-700",
    "Not Required": "bg-gray-100 text-gray-500",
    Pending: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
      <SectionHeader
        color="bg-amber-100 text-amber-700"
        label="TPA"
        docCount={docs.length}
        badge={<StatusBadge status={tpa.status || "Pending"} colorMap={statusMap} />}
      />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Reference No." value={tpa.reference} />
          <Field label="Amount (TZS)" value={tpa.amount ? `TZS ${Number(tpa.amount).toLocaleString()}` : null} />
          <Field label="Payment Date" value={tpa.payment_date} />
          {tpa.notes && <div className="col-span-2"><Field label="Notes" value={tpa.notes} /></div>}
        </div>

        {!tpa.reference && !tpa.amount && (
          <p className="text-xs text-gray-400 italic">No TPA details entered yet.</p>
        )}

        <DocList docs={docs} />
      </div>
    </div>
  );
}

/* ── Deposit ── */
function DepositSection({ bl }) {
  const deposit = bl.deposit || {};
  const docs = bl.deposit_docs || [];

  const statusMap = {
    Paid: "bg-green-100 text-green-700",
    Pending: "bg-yellow-100 text-yellow-700",
    "Not Required": "bg-gray-100 text-gray-500",
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
      <SectionHeader
        color="bg-green-100 text-green-700"
        label="Deposit"
        docCount={docs.length}
        badge={<StatusBadge status={deposit.status || "Pending"} colorMap={statusMap} />}
      />

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type" value={deposit.type} />
          {deposit.type === "TIP" ? (
            <Field label="TIP Number" value={deposit.tip_number} />
          ) : (
            <Field label="Amount (TZS)" value={deposit.amount ? `TZS ${Number(deposit.amount).toLocaleString()}` : null} />
          )}
          {deposit.notes && <div className="col-span-2"><Field label="Notes" value={deposit.notes} /></div>}
        </div>

        {!deposit.type && !deposit.amount && !deposit.tip_number && (
          <p className="text-xs text-gray-400 italic">No deposit details entered yet.</p>
        )}

        <DocList docs={docs} />
      </div>
    </div>
  );
}

/* ── Main export ── */
export default function BLOverviewSummary({ bl, authorizedModules }) {
  // If not passed (e.g. admin context), default to all modules
  const allowed = authorizedModules || ["tbs", "tra", "shipping", "icd", "tpa", "deposit"];
  const can = (id) => allowed.includes(id);

  const totalDocs =
    (can("tbs") ? bl.tbs_docs?.length || 0 : 0) +
    (can("tra") ? TRA_ITEMS.reduce((s, { key }) => s + (bl[`tra_docs_${key}`]?.length || 0), 0) : 0) +
    (can("shipping") ? bl.shipping_docs?.length || 0 : 0) +
    (can("icd") ? bl.icd_docs?.length || 0 : 0) +
    (can("tpa") ? bl.tpa_docs?.length || 0 : 0) +
    (can("deposit") ? bl.deposit_docs?.length || 0 : 0);

  return (
    <div className="space-y-4">
      {totalDocs > 0 && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Paperclip className="w-4 h-4" />
          <span>{totalDocs} document{totalDocs !== 1 ? "s" : ""} attached across authorized modules</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {can("tbs")      && <TBSSection      bl={bl} />}
        {can("tra")      && <TRASection      bl={bl} />}
        {can("shipping") && <ShippingSection bl={bl} />}
        {can("icd")      && <ICDSection      bl={bl} />}
        {can("tpa")      && <TPASection      bl={bl} />}
        {can("deposit")  && <DepositSection  bl={bl} />}
      </div>

      {allowed.length === 0 && (
        <p className="text-sm text-gray-400 italic">You do not have access to any modules for this BL.</p>
      )}
    </div>
  );
}
