import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  MonitorSmartphone,
  LogOut,
  Trash2,
  ShieldAlert,
  CalendarClock,
  LogIn,
  Clock,
  Globe,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const formatDateTime = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function Sessions() {
  const { user, setUser, logoutAll, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSessions = async () => {
    try {
      setError("");
      const res = await api.get("/auth/sessions");
      setData(res.data);
      setUser((prev) =>
        prev
          ? { ...prev, activeDeviceCount: res.data.activeSessions.length }
          : prev,
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleLogoutDevice = async (sessionId, isCurrentDevice) => {
    try {
      await api.delete(`/auth/sessions/${sessionId}`);
      if (isCurrentDevice) {
        await logoutAll();
        navigate("/login");
      } else {
        await fetchSessions();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log out device");
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAll();
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log out all devices");
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure? This will permanently delete your account and all tasks.",
    );
    if (!confirmed) return;

    try {
      await deleteAccount();
      navigate("/register");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete account");
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl p-6 text-sm text-slate-500">
        Loading account & devices...
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-8">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="hidden sm:block text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
            Security
          </p>
          <h1 className="text-lg sm:text-3xl font-semibold tracking-tight text-slate-900">
            Account & Devices
          </h1>
          <p className="text-[11px] sm:text-base text-slate-500">
            Max {data?.maxAllowedDevices ?? 3} active devices allowed.
          </p>
        </div>

        <button
          onClick={handleLogoutAll}
          className="h-9 sm:h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-medium px-3 sm:px-5 shadow-sm cursor-pointer shrink-0 transition-all"
        >
          <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          <span>Logout All</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl sm:rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs sm:text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Compact Account Info Grid on Mobile */}
      <section className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-5">
        <div className="col-span-2 md:col-span-1">
          <InfoCard
            label="Account Created"
            value={formatDateTime(data?.createdAt)}
            icon={CalendarClock}
            iconBg="bg-indigo-50 text-indigo-600"
          />
        </div>
        <InfoCard
          label="Last Login"
          value={formatDateTime(data?.lastLoginAt)}
          icon={LogIn}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <InfoCard
          label="Last Logout"
          value={formatDateTime(data?.lastLogoutAt)}
          icon={Clock}
          iconBg="bg-slate-100 text-slate-600"
        />
      </section>

      {/* Active Devices */}
      <section className="space-y-2.5 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-lg font-semibold text-slate-900 flex items-center gap-1.5">
            <MonitorSmartphone className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
            Active ({data?.activeSessions?.length ?? 0}/
            {data?.maxAllowedDevices ?? 3})
          </h2>
          <span className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
            {user?.email}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:gap-4">
          {data?.activeSessions?.map((session) => (
            <div
              key={session.id}
              className="bg-white border border-slate-200/80 hover:border-indigo-200 rounded-xl sm:rounded-2xl p-3 sm:p-6 shadow-sm flex items-center justify-between gap-3 transition-all"
            >
              <div className="flex items-start gap-2.5 sm:gap-4 min-w-0">
                <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <MonitorSmartphone className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>

                <div className="min-w-0 space-y-0.5 sm:space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs sm:text-base font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-md">
                      {session.device}
                    </p>
                    {session.isCurrentDevice && (
                      <span className="text-[10px] sm:text-xs font-medium px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        This device
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Globe className="w-3 h-3 text-slate-400" />
                      {session.ip}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatDateTime(session.loginAt)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() =>
                  handleLogoutDevice(session.id, session.isCurrentDevice)
                }
                className="w-8 h-8 sm:w-auto sm:h-10 sm:px-4 inline-flex items-center justify-center gap-1.5 rounded-lg sm:rounded-xl bg-red-50/80 text-red-600 hover:bg-red-100 hover:text-red-700 text-xs sm:text-sm font-medium cursor-pointer transition-colors shrink-0"
                title="Logout device"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Logout device</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Session History */}
      <section className="space-y-2.5 sm:space-y-4">
        <h2 className="text-sm sm:text-lg font-semibold text-slate-900">
          Session History
        </h2>

        {/* Mobile Compact Card Stack */}
        <div className="md:hidden space-y-2">
          {data?.sessionHistory?.map((s) => (
            <div
              key={s.id}
              className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {s.device}
                </p>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ${
                    s.isActive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {s.isActive ? "Active" : "Ended"}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>In: {formatDateTime(s.loginAt)}</span>
                <span>Out: {formatDateTime(s.logoutAt)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200/80">
                <tr>
                  <th className="px-6 py-4">Device</th>
                  <th className="px-6 py-4">IP</th>
                  <th className="px-6 py-4">Login Time</th>
                  <th className="px-6 py-4">Logout Time</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.sessionHistory?.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-6 py-4 max-w-xs truncate font-medium text-slate-800">
                      {s.device}
                    </td>
                    <td className="px-6 py-4 text-slate-500">{s.ip}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {formatDateTime(s.loginAt)}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {formatDateTime(s.logoutAt)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          s.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {s.isActive ? "Active" : "Ended"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="bg-white border border-red-200 rounded-xl sm:rounded-2xl p-4 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-5">
        <div>
          <h2 className="text-sm sm:text-base font-semibold text-red-700 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5" />
            Delete Account
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Permanently remove your account and all tasks.
          </p>
        </div>

        <button
          onClick={handleDeleteAccount}
          className="h-10 sm:h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-medium px-4 sm:px-5 cursor-pointer shrink-0 transition-all shadow-sm"
        >
          <Trash2 className="w-4 h-4" />
          Delete Account
        </button>
      </section>
    </div>
  );
}

function InfoCard({ label, value, icon: Icon, iconBg }) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl px-3 py-2 sm:p-6 shadow-sm flex items-center justify-between gap-2 sm:gap-4">
      <div className="min-w-0">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wide text-slate-500 truncate">
          {label}
        </p>
        <p className="text-xs sm:text-base font-semibold text-slate-900 mt-0.5 sm:mt-1.5 truncate">
          {value}
        </p>
      </div>
      <div
        className={`w-7 h-7 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}
      >
        <Icon className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
      </div>
    </div>
  );
}
