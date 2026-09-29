import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users as UsersIcon,
  RefreshCw,
  Search,
  Copy,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  UserPlus,
  MonitorSmartphone
} from "lucide-react";
import { AdminUser, AdminUserCounts, UserSession } from "../types";

/**
 * Customer accounts and sign-in history for ranch staff.
 *
 * Every registration and login is recorded server-side with the IP and client
 * that made it, so staff can answer "who opened an account, and when did they
 * last sign in, and from where".
 *
 * Passwords are never sent by the API and must never be displayed here.
 *
 * Caveat shown in the UI: the recorded IP is only the real customer IP when the
 * deployment sets TRUST_PROXY; otherwise it is the reverse proxy's address.
 */

interface AdminUsersProps {
  token: string;
  darkMode?: boolean;
  /** Called when the server rejects the staff token so the portal can sign out. */
  onUnauthorized?: (message: string) => void;
}

const formatDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};

const shortAgent = (agent?: string | null) => {
  if (!agent) return "—";
  // Trim the noisy parts so the row stays readable; full value is in the title.
  const cleaned = agent
    .replace(/^Mozilla\/5\.0\s*/, "")
    .replace(/\(([^)]{30})[^)]*\)/, "($1…)")
    .trim();
  return cleaned.length > 70 ? `${cleaned.slice(0, 70)}…` : cleaned;
};

export default function AdminUsers({ token, darkMode = false, onUnauthorized }: AdminUsersProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [counts, setCounts] = useState<AdminUserCounts | null>(null);
  const [trustProxyConfigured, setTrustProxyConfigured] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [copiedKey, setCopiedKey] = useState("");

  const card = darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]";
  const muted = darkMode ? "text-white/50" : "text-[#1A1A1A]/50";
  const inner = darkMode ? "border-white/10 bg-white/5" : "border-[#1A1A1A]/10 bg-[#F8F7F4]";

  const loadUsers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users", { headers: { "x-admin-token": token } });
      const data = await response.json().catch(() => null);

      if (response.status === 401) {
        onUnauthorized?.("That staff token was rejected. Please check ADMIN_TOKEN on the server.");
        return;
      }
      if (!response.ok) {
        throw new Error(data?.error || `Could not load accounts (${response.status}).`);
      }

      setUsers(data.users || []);
      setCounts(data.counts || null);
      setTrustProxyConfigured(Boolean(data.trustProxyConfigured));
    } catch (err: any) {
      setError(err?.message || "Could not load accounts.");
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const copyToClipboard = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return users;
    return users.filter((u) =>
      [u.name, u.email, u.phone, u.address, u.signupIp, u.lastLoginIp]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(needle))
    );
  }, [users, query]);

  const summaryChips = [
    { label: "Accounts", value: counts?.users ?? users.length },
    { label: "Sign-ins 24h", value: counts?.sessions24h ?? 0 },
    { label: "No logout recorded", value: counts?.openSessions ?? 0 },
    { label: "Total sign-ins", value: counts?.totalSessions ?? 0 },
  ];

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className={`border p-5 shadow-sm ${card}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}>
              Customer accounts
            </span>
            <h2 className="font-sans text-xl font-normal italic mt-1">Who opened an account</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {summaryChips.map((chip) => (
              <div key={chip.label} className={`border px-3 py-2 ${inner}`}>
                <span className={`block font-mono text-[8px] uppercase tracking-wider ${muted}`}>{chip.label}</span>
                <span className="font-mono text-sm font-bold">{chip.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mt-5">
          <div className="relative flex-1">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${muted}`} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, phone, address or IP"
              className={`w-full border pl-9 pr-3 py-2.5 font-mono text-xs focus:outline-none ${
                darkMode
                  ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#FF6347]"
                  : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#800020]"
              }`}
            />
          </div>
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest border transition-colors disabled:opacity-50 ${
              darkMode ? "border-white/20 hover:bg-white/10" : "border-[#1A1A1A]/15 hover:bg-[#1A1A1A]/5"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {!trustProxyConfigured && (
        <div className={`border p-4 text-[11px] leading-relaxed flex items-start gap-2.5 ${
          darkMode ? "bg-amber-500/10 border-amber-500/30 text-amber-300" : "bg-amber-50 border-amber-200 text-amber-800"
        }`}>
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>IP addresses may be unreliable.</strong> <code className="font-mono">TRUST_PROXY</code> is not set on
            the server, so if the site runs behind a reverse proxy or CDN these will be the proxy's address rather than the
            customer's. Set <code className="font-mono">TRUST_PROXY=1</code> once that matches your hosting setup.
          </span>
        </div>
      )}

      {error && (
        <div className={`border p-4 text-[11px] flex items-start gap-2 ${
          darkMode ? "bg-red-500/10 border-red-500/30 text-red-300" : "bg-red-50 border-red-200 text-red-700"
        }`}>
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <div className={`border border-dashed p-10 text-center font-mono text-[10px] uppercase tracking-wider ${card} ${muted}`}>
          {users.length === 0 ? "No accounts have been created yet." : "No accounts match that search."}
        </div>
      )}

      {filtered.map((user) => {
        const isOpen = Boolean(expanded[user.id]);
        const openSessions = user.sessions.filter((s) => !s.endedAt).length;

        return (
          <div key={user.id} className={`border shadow-sm ${card}`}>
            {/* Header */}
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b ${darkMode ? "border-white/10" : "border-[#1A1A1A]/10"}`}>
              <div className="flex items-center gap-3 min-w-0">
                <span className={`p-2 border ${inner}`}>
                  <UserPlus className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <span className="font-sans text-base font-bold block truncate">{user.name}</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-[11px] truncate ${muted}`}>{user.email}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`email-${user.id}`, user.email)}
                      className={`shrink-0 p-1 border transition-colors ${darkMode ? "border-white/10 hover:bg-white/10" : "border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5"}`}
                      title="Copy email address"
                    >
                      {copiedKey === `email-${user.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono text-[10px]">
                <div className="text-right">
                  <span className={`block uppercase tracking-wider ${muted}`}>Sign-ins</span>
                  <span className="font-bold">{user.loginCount}</span>
                </div>
                <div className="text-right">
                  <span className={`block uppercase tracking-wider ${muted}`}>Joined</span>
                  <span className="font-bold">{user.joinedDate}</span>
                </div>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Account details */}
              <div className="space-y-3">
                <span className={`font-mono text-[9px] uppercase tracking-widest font-bold ${muted}`}>Account</span>

                <div className={`border p-3 font-sans text-xs space-y-1.5 ${inner}`}>
                  <div className="flex justify-between gap-3">
                    <span className={muted}>Phone</span>
                    <span className="font-mono">{user.phone || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className={muted}>Address</span>
                    <span className="text-right">{user.address || "—"}</span>
                  </div>
                  <div className="flex justify-between gap-3 items-center">
                    <span className={muted}>Signup IP</span>
                    <span className="flex items-center gap-2">
                      <code className="font-mono text-[11px]">{user.signupIp || "—"}</code>
                      {user.signupIp && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(`ip-${user.id}`, user.signupIp || "")}
                          className={`p-1 border transition-colors ${darkMode ? "border-white/10 hover:bg-white/10" : "border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5"}`}
                          title="Copy IP address"
                        >
                          {copiedKey === `ip-${user.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        </button>
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className={muted}>Last sign-in</span>
                    <span className="font-mono text-right">
                      {formatDateTime(user.lastLoginAt)}
                      {user.lastLoginIp ? <span className="block opacity-70">{user.lastLoginIp}</span> : null}
                    </span>
                  </div>
                </div>
              </div>

              {/* Login sessions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[9px] uppercase tracking-widest font-bold ${muted}`}>
                    Login sessions ({user.sessions.length})
                  </span>
                  {user.sessions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => ({ ...prev, [user.id]: !isOpen }))}
                      className={`flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}
                    >
                      {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                      {isOpen ? "Hide" : "Show"}
                    </button>
                  )}
                </div>

                {user.sessions.length === 0 ? (
                  <div className={`border border-dashed p-4 font-mono text-[10px] uppercase tracking-wider ${inner} ${muted}`}>
                    No sign-ins recorded yet.
                  </div>
                ) : (
                  <>
                    {/* Newest session is always summarised so the answer is visible at a glance */}
                    <SessionRow session={user.sessions[0]} darkMode={darkMode} muted={muted} inner={inner} label="Latest" />

                    {isOpen &&
                      user.sessions.slice(1).map((session) => (
                        <SessionRow
                          key={session.sessionId}
                          session={session}
                          darkMode={darkMode}
                          muted={muted}
                          inner={inner}
                        />
                      ))}

                    {!isOpen && user.sessions.length > 1 && (
                      <p className={`font-mono text-[10px] ${muted}`}>
                        {user.sessions.length - 1} earlier session{user.sessions.length - 1 === 1 ? "" : "s"} hidden
                        {openSessions > 0 ? ` · ${openSessions} without a logout` : ""}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}

      <p className={`font-sans text-[10px] leading-relaxed ${muted}`}>
        Sign-in history includes IP addresses, which are personal data. Keep it only as long as you need it for
        fraud/abuse checks and your own records. Passwords are never shown here — and note they are currently stored in
        plain text, which should be changed to hashed passwords before taking real signups.
      </p>
    </div>
  );
}

function SessionRow({
  session,
  darkMode,
  muted,
  inner,
  label
}: {
  session: UserSession;
  darkMode: boolean;
  muted: string;
  inner: string;
  label?: string;
}) {
  const open = !session.endedAt;

  return (
    <div className={`border p-3 font-mono text-[10px] space-y-1.5 ${inner}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <MonitorSmartphone className="w-3.5 h-3.5 opacity-60" />
          <span className="font-bold">{session.ip || "IP unknown"}</span>
          {label && <span className={`uppercase tracking-wider ${muted}`}>{label}</span>}
        </span>
        <span
          className={`px-1.5 py-0.5 border uppercase tracking-wider text-[9px] font-bold ${
            open
              ? darkMode
                ? "border-amber-500/40 text-amber-400"
                : "border-amber-500/40 text-amber-700"
              : darkMode
                ? "border-emerald-500/40 text-emerald-400"
                : "border-emerald-600/40 text-emerald-700"
          }`}
        >
          {open ? "No logout" : "Closed"}
        </span>
      </div>
      <div className={`flex justify-between gap-3 ${muted}`}>
        <span>Started</span>
        <span className="text-right">{formatDateTime(session.startedAt)}</span>
      </div>
      <div className={`flex justify-between gap-3 ${muted}`}>
        <span>{open ? "Last seen" : "Ended"}</span>
        <span className="text-right">{formatDateTime(open ? session.lastSeenAt : session.endedAt)}</span>
      </div>
      <div className={`flex justify-between gap-3 ${muted}`}>
        <span className="shrink-0">Client</span>
        <span className="text-right break-words" title={session.userAgent || ""}>
          {shortAgent(session.userAgent)}
        </span>
      </div>
    </div>
  );
}
