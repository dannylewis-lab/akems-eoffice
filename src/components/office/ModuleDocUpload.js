"use client";
import { useState, useRef } from "react";
import { db } from "@/lib/firebase";
import { doc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Paperclip, Upload, Loader2, X, FileText, ExternalLink, Download } from "lucide-react";
import toast from "react-hot-toast";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

// Insert fl_attachment into a Cloudinary URL to force browser download
function toDownloadUrl(url) {
  return url.replace("/upload/", "/upload/fl_attachment/");
}

// module: "tbs" | "tra" | "shipping" | "icd"
// blId: string
// docs: array of { name, url, publicId, uploadedAt, uploadedBy }
// fieldOverride: optional custom Firestore field name (defaults to `${module}_docs`)
export default function ModuleDocUpload({ blId, module, docs = [], fieldOverride }) {
  const { userData, user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef();

  const field = fieldOverride || `${module}_docs`;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File too large. Max 10 MB.");
      return;
    }

    setUploading(true);
    setProgress(0);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    formData.append("folder", `bl-documents/${blId}/${module}`);

    try {
      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
      };

      const result = await new Promise((resolve, reject) => {
        xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`);
        xhr.onload = () => {
          if (xhr.status === 200) resolve(JSON.parse(xhr.responseText));
          else reject(new Error("Upload failed"));
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(formData);
      });

      const entry = {
        name: file.name,
        url: result.secure_url,
        publicId: result.public_id,
        uploadedAt: new Date().toISOString(),
        uploadedBy: userData?.name || user?.email || "Staff",
      };

      await updateDoc(doc(db, "bls", blId), {
        [field]: arrayUnion(entry),
        updated_at: serverTimestamp(),
      });

      toast.success("Document uploaded!");
    } catch (err) {
      toast.error("Upload failed: " + err.message);
    }

    setUploading(false);
    setProgress(0);
    fileInputRef.current.value = "";
  };

  const handleDelete = async (entry) => {
    if (!confirm(`Remove "${entry.name}"?`)) return;
    try {
      await updateDoc(doc(db, "bls", blId), {
        [field]: arrayRemove(entry),
        updated_at: serverTimestamp(),
      });
      toast.success("Document removed");
    } catch (err) {
      toast.error("Failed to remove: " + err.message);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
          <Paperclip className="w-3.5 h-3.5" /> Attachments
        </div>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-60"
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {uploading ? `${progress}%` : "Attach File"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileChange}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
        />
      </div>

      {docs.length === 0 && !uploading && (
        <p className="text-xs text-gray-400 italic">No documents attached yet.</p>
      )}

      {docs.length > 0 && (
        <ul className="space-y-1.5">
          {docs.map((entry, i) => (
            <li key={i} className="flex items-center gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-100">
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
              <button
                type="button"
                onClick={() => handleDelete(entry)}
                className="text-gray-300 hover:text-red-500 shrink-0 transition-colors"
                title="Remove"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
