import { Navigate, Outlet, useOutletContext } from "react-router";
import { CheckSquare } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const outletContext = useOutletContext();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <div className="relative w-20 h-20 flex items-center justify-center">
          {/* Spinning outer ring */}
          <div className="absolute inset-0 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin" />
          {/* Static TaskFlow logo inside */}
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-sm">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>
        <p className="text-sm font-medium text-slate-500 tracking-wide">
          Loading TaskFlow...
        </p>
      </div>
    );
  }

  return user ? (
    <Outlet context={outletContext} />
  ) : (
    <Navigate to="/login" replace />
  );
}
