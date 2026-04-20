"use client";
import { useState } from "react";
import { storage, db } from "@/lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp, query, where, getDocs, updateDoc, doc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Upload, FileText, Loader2, CheckCircle, Eye, Trash2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";

export default function DocumentUploader({ blId, trackingCode, documentType, label, existingDoc, onUploadSuccess, multiple = false }) {
  const { user, userData } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error("File too large. Max 10MB.");
      return;
    }
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
    if (!allowed.includes(file.type)) {
      toast.error("Only PDF, JPG, PNG files allowed.");
      return;
    }

    setUploading(true);
    try {
      const timestamp = Date.now();
      const ext = file.name.split(".").pop();
      const fileName = `${trackingCode}_${documentType}_${timestamp}.${ext}`;
      const storageRef = ref(storage, `bl-documents/${blId}/${documentType}/${fileName}`);

      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      // Save to Firestore
      await addDoc(collection(db, "documents"), {
        bl_id: blId,
        document_type: documentType,
        file_url: url,
        file_name: fileName,
        original_name: file.name,
        file_size: file.size,
        file_type: file.type,
        uploaded_by: userData?.name || user.email,
        uploaded_by_id: user.uid,
        uploaded_at: serverTimestamp(),
      });

      toast.success(`${label} uploaded successfully!`);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      toast.error("Upload failed: " + err.message);
    }
    setUploading(false);
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const hasDoc = existingDoc && existingDoc.length > 0;
  const latestDoc = hasDoc ? existingDoc[existingDoc.length - 1] : null;

  return (
    <div className="border border-gray-200 rounded-xl p-4 bg-white">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {hasDoc ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <AlertCircle className="w-4 h-4 text-gray-300" />
          )}
          <span className="text-sm font-medium text-gray-700">{label}</span>
        </div>
        {hasDoc && (
          <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Uploaded</span>
        )}
      </div>

      {/* Existing doc */}
      {latestDoc && (
        <div className="mb-3 p-2.5 bg-gray-50 rounded-lg flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-blue-500 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs text-gray-700 truncate font-medium">{latestDoc.original_name || latestDoc.file_name}</div>
              <div className="text-[10px] text-gray-400">
                {latestDoc.uploaded_by} · {latestDoc.uploaded_at?.toDate ? format(latestDoc.uploaded_at.toDate(), "dd MMM yyyy") : ""}
                {latestDoc.file_size ? ` · ${formatSize(latestDoc.file_size)}` : ""}
              </div>
            </div>
          </div>
          <a
            href={latestDoc.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 shrink-0"
          >
            <Eye className="w-3 h-3" />
            View
          </a>
        </div>
      )}

      {/* Upload area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-3 text-center transition-colors ${
          dragOver ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-gray-300"
        }`}
      >
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />
        {uploading ? (
          <div className="flex items-center justify-center gap-2 text-blue-600 text-xs py-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            Uploading...
          </div>
        ) : (
          <div className="text-xs text-gray-400 flex items-center justify-center gap-1 py-1">
            <Upload className="w-3 h-3" />
            {hasDoc ? "Replace file" : "Upload file"} · PDF, JPG, PNG · Max 10MB
          </div>
        )}
      </div>
    </div>
  );
}
