"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { logActivity } from "@/lib/activity";
import { Shield, UserPlus, Trash2, Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const MODULES = [
  { id: "tbs", label: "TBS/Chemical" },
  { id: "tra", label: "TRA" },
  { id: "shipping", label: "Shipping Line" },
  { id: "icd", label: "ICD" },
  { id: "tpa", label: "TPA" },
  { id: "deposit", label: "Deposit" },
];

export default function BLAccessControl({ bl, onUpdate, user, userData }) {
  const [users, setUsers] = useState([]);
  const [teamMemberUid, setTeamMemberUid] = useState(bl.team_member_uid || "");
  const [authorizedStaff, setAuthorizedStaff] = useState(bl.authorized_staff || {});
  const [addUid, setAddUid] = useState("");
  const [addModules, setAddModules] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDocs(collection(db, "users")).then((snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const toggleModule = (moduleId) => {
    setAddModules((prev) =>
      prev.includes(moduleId) ? prev.filter((m) => m !== moduleId) : [...prev, moduleId]
    );
  };

  const handleAddStaff = () => {
    if (!addUid) { toast.error("Select a staff member"); return; }
    if (addModules.length === 0) { toast.error("Select at least one module"); return; }
    if (addUid === teamMemberUid) { toast.error("This user is already the team member (has full access)"); return; }

    const selectedUser = users.find((u) => u.uid === addUid);
    setAuthorizedStaff((prev) => ({
      ...prev,
      [addUid]: { name: selectedUser?.name || selectedUser?.email || addUid, modules: addModules },
    }));
    setAddUid("");
    setAddModules([]);
  };

  const handleRemoveStaff = (uid) => {
    setAuthorizedStaff((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, "bls", bl.id), {
        team_member_uid: teamMemberUid || null,
        authorized_staff: authorizedStaff,
        updated_at: serverTimestamp(),
      });

      await logActivity(bl.id, "Access Control Updated", `Team member + ${Object.keys(authorizedStaff).length} staff`, user, userData);
      toast.success("Access control saved!");
      if (onUpdate) onUpdate();
    } catch (e) {
      toast.error("Save failed: " + e.message);
    }
    setSaving(false);
  };

  const teamMemberUser = users.find((u) => u.uid === teamMemberUid);

  // Filter users who are not already admin (admins see everything) and not self
  const staffUsers = users.filter((u) => u.uid !== userData?.uid && u.uid !== user?.uid);

  return (
    <div className="bg-white border border-blue-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 p-5 border-b border-gray-100 bg-blue-50">
        <Shield className="w-5 h-5 text-blue-700" />
        <div>
          <h3 className="font-semibold text-[#0f2557] text-sm">BL Access Control</h3>
          <p className="text-xs text-gray-500">Admin only — manage who can view this BL and which modules</p>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Team Member */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
            Team Member <span className="text-gray-400 font-normal normal-case">(full access to all modules)</span>
          </label>
          <select
            value={teamMemberUid}
            onChange={(e) => setTeamMemberUid(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">— No team member assigned —</option>
            {staffUsers.map((u) => (
              <option key={u.uid || u.id} value={u.uid || u.id}>
                {u.name || u.email} ({u.role || "staff"})
              </option>
            ))}
          </select>
          {teamMemberUser && (
            <p className="text-xs text-blue-600 mt-1.5">
              {teamMemberUser.name || teamMemberUser.email} can view all module details.
            </p>
          )}
        </div>

        {/* Authorized Staff */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
            Authorized Staff <span className="text-gray-400 font-normal normal-case">(per-module access)</span>
          </label>

          {Object.keys(authorizedStaff).length === 0 ? (
            <p className="text-xs text-gray-400 italic mb-3">No staff with limited access assigned yet.</p>
          ) : (
            <div className="mb-3 space-y-2">
              {Object.entries(authorizedStaff).map(([uid, data]) => (
                <div key={uid} className="flex items-center gap-3 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="w-7 h-7 rounded-full bg-[#0f2557] flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {(data.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-800 truncate">{data.name}</div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(data.modules || []).map((m) => (
                        <span key={m} className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-medium">
                          {MODULES.find((mod) => mod.id === m)?.label || m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveStaff(uid)}
                    className="text-red-400 hover:text-red-600 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add staff */}
          <div className="border border-dashed border-gray-300 rounded-xl p-4 space-y-3">
            <div className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5" /> Add Staff Member
            </div>
            <select
              value={addUid}
              onChange={(e) => setAddUid(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">— Select staff —</option>
              {staffUsers
                .filter((u) => !authorizedStaff[u.uid || u.id] && (u.uid || u.id) !== teamMemberUid)
                .map((u) => (
                  <option key={u.uid || u.id} value={u.uid || u.id}>
                    {u.name || u.email}
                  </option>
                ))}
            </select>

            <div>
              <div className="text-xs text-gray-500 mb-2">Select modules to grant access:</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MODULES.map(({ id, label }) => (
                  <label key={id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addModules.includes(id)}
                      onChange={() => toggleModule(id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddStaff}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-xs font-medium transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" /> Add to BL
            </button>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-[#0f2557] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition-colors disabled:opacity-70"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Access Settings
        </button>
      </div>
    </div>
  );
}
