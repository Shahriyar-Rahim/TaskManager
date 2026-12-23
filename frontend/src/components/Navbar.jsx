import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  LogOut,
  MonitorSmartphone,
  CheckSquare,
  Search,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ searchQuery, setSearchQuery }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleCloseSearch = () => {
    setSearchQuery("");
    setSearchOpen(false);
  };

  const isTasks = pathname === "/dashboard";
  const isSessions = pathname === "/sessions";

  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5">
          {/* Brand Logo */}
          <Link
            to="/"
            className={`flex items-center gap-2 font-semibold text-base sm:text-lg tracking-tight text-slate-900 shrink-0 ${
              searchOpen && isTasks ? "hidden md:flex" : "flex"
            }`}
          >
            <span className="p-1.5 rounded-xl bg-indigo-50 text-indigo-600">
              <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <span>TaskFlow</span>
          </Link>

          {/* Compact Mobile Search Toggle / Expanded Bar */}
          {user && isTasks && (
            <div className="md:hidden flex items-center justify-end flex-1">
              {searchOpen ? (
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    className="w-full h-9 rounded-xl border border-indigo-300 bg-white pl-9 pr-8 text-xs text-slate-800 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleCloseSearch}
                    className="absolute right-2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Close search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 text-slate-600 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  aria-label="Open search"
                >
                  <Search className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {user ? (
            <nav className="hidden md:flex items-center gap-2 text-sm">
              <Link
                to="/dashboard"
                className={`px-3.5 py-2 rounded-xl font-medium transition-colors ${
                  isTasks
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                Tasks
              </Link>
              <Link
                to="/sessions"
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-medium transition-colors ${
                  isSessions
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <MonitorSmartphone className="w-4 h-4" />
                Devices ({user.activeDeviceCount ?? 1}/3)
              </Link>
              <button
                onClick={handleLogout}
                className="ml-2 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </nav>
          ) : (
            <nav className="flex items-center gap-2 text-xs sm:text-sm">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-xl text-slate-600 hover:text-slate-900 font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors"
              >
                Sign Up
              </Link>
            </nav>
          )}
        </div>
      </header>

      {/* Compact Floating Bottom Navigation Bar (Mobile) */}
      {user && (
        <nav className="md:hidden fixed bottom-3 inset-x-4 z-40">
          <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg shadow-slate-900/10 rounded-2xl p-1.5 grid grid-cols-3 gap-1">
            <Link
              to="/dashboard"
              className={`h-11 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-all ${
                isTasks
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 active:bg-slate-100"
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              Tasks
            </Link>

            <Link
              to="/sessions"
              className={`h-11 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-all ${
                isSessions
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-500 active:bg-slate-100"
              }`}
            >
              <MonitorSmartphone className="w-4 h-4" />
              <span>{user.activeDeviceCount ?? 1}/3</span>
            </Link>

            <button
              onClick={handleLogout}
              className="h-11 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-slate-500 active:bg-red-50 active:text-red-600 cursor-pointer transition-all"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
