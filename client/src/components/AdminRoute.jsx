import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../services/api";

function AdminRoute({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      const token = localStorage.getItem("saferoute_token");

      if (!token) {
        if (active) {
          setLoading(false);
        }
        return;
      }

      try {
        const response = await api.get("/auth/me");
        const user = response.data?.user;

        if (!user) {
          throw new Error("User information was not returned.");
        }

        localStorage.setItem(
          "saferoute_user",
          JSON.stringify(user)
        );

        if (active) {
          setIsAdmin(user.role === "admin");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to verify administrator access."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyAdmin();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080f1c] text-emerald-400">
        Verifying administrator access...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080f1c] p-6 text-white">
        <h2 className="text-xl font-bold text-red-400">
          Admin verification failed
        </h2>
        <p className="mt-3 text-slate-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-lg bg-emerald-500 px-5 py-2 font-semibold text-slate-950"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminRoute;
