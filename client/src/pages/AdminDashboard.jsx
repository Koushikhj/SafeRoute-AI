
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  MapPin,
  Users,
  LayoutDashboard,
  Search,
  Check,
  X,
  Loader2,
  LogOut,
  Siren,
  Activity,
  Radio,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  // Incident state
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  // SOS state
  const [sosAlerts, setSosAlerts] = useState([]);
  const [sosLoading, setSosLoading] = useState(true);
  const [sosError, setSosError] = useState("");

  // Load incidents
  const loadIncidents = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/incidents/admin/all");
      setIncidents(response.data.incidents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load incidents. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load all SOS alerts
  const loadSOSAlerts = useCallback(async () => {
    try {
      setSosError("");
      const response = await api.get("/sos/admin/all");
      setSosAlerts(response.data.sosAlerts || []);
    } catch (err) {
      setSosError(
        err.response?.data?.message ||
          "Unable to load SOS alerts. Please try again."
      );
    } finally {
      setSosLoading(false);
    }
  }, []);

  // Initial data loading
  useEffect(() => {
    loadIncidents();
    loadSOSAlerts();
  }, [loadIncidents, loadSOSAlerts]);

  // Refresh both sections
  const refreshDashboard = () => {
    loadIncidents();
    loadSOSAlerts();
  };

  // Update incident status
  const updateIncident = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      await api.patch(`/incidents/${id}/status`, { status });

      setSuccess(`Incident successfully marked as ${status}.`);
      await loadIncidents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update incident status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Incident statistics
  const stats = useMemo(
    () => ({
      total: incidents.length,
      pending: incidents.filter((i) => i.status === "pending").length,
      verified: incidents.filter((i) => i.status === "verified").length,
      resolved: incidents.filter((i) => i.status === "resolved").length,
      rejected: incidents.filter((i) => i.status === "rejected").length,
    }),
    [incidents]
  );

  // SOS statistics
  const sosStats = useMemo(
    () => ({
      total: sosAlerts.length,
      active: sosAlerts.filter((s) => s.status === "active").length,
      resolved: sosAlerts.filter((s) => s.status === "resolved").length,
      cancelled: sosAlerts.filter((s) => s.status === "cancelled").length,
    }),
    [sosAlerts]
  );

  // Incident search and filtering
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesFilter =
        filter === "all" || incident.status === filter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        (incident.title || "").toLowerCase().includes(searchText) ||
        (incident.description || "").toLowerCase().includes(searchText) ||
        (incident.category || "").toLowerCase().includes(searchText) ||
        (incident.reportedBy?.name || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [incidents, filter, search]);

  // Incident status styles
  const statusStyle = (status) => {
    const styles = {
      pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      verified: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      resolved: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      rejected: "bg-red-500/10 text-red-400 border-red-500/20",
    };

    return styles[status] || "bg-slate-700 text-slate-300";
  };

  // SOS status styles
  const sosStatusStyle = (status) => {
    const styles = {
      active: "bg-red-500/10 text-red-400 border-red-500/30",
      resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
      cancelled: "bg-slate-500/10 text-slate-400 border-slate-500/30",
    };

    return styles[status] || "bg-slate-700 text-slate-300";
  };

  const formatDate = (date) => {
    if (!date) return "Unknown";
    return new Date(date).toLocaleString();
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("saferoute_token");
    localStorage.removeItem("saferoute_user");
    navigate("/login");
  };

  const statCards = [
    {
      title: "Total Incidents",
      value: stats.total,
      icon: AlertTriangle,
      color: "text-purple-400",
    },
    {
      title: "Pending Reports",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-400",
    },
    {
      title: "Verified",
      value: stats.verified,
      icon: CheckCircle,
      color: "text-emerald-400",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      icon: CheckCircle,
      color: "text-blue-400",
    },
    {
      title: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  const sosStatCards = [
    {
      title: "Total SOS Alerts",
      value: sosStats.total,
      icon: Siren,
      color: "text-purple-400",
    },
    {
      title: "Active Emergencies",
      value: sosStats.active,
      icon: Radio,
      color: "text-red-400",
    },
    {
      title: "Resolved Alerts",
      value: sosStats.resolved,
      icon: CheckCircle,
      color: "text-emerald-400",
    },
    {
      title: "Cancelled Alerts",
      value: sosStats.cancelled,
      icon: XCircle,
      color: "text-slate-400",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080f1c] text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0b1423]">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck size={32} className="text-emerald-400" />
            <div>
              <h1 className="text-xl font-bold">SafeRoute AI</h1>
              <p className="text-xs text-slate-400">Administrator Panel</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-emerald-400">
              Administrator
            </span>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8">
        {/* Dashboard heading */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <LayoutDashboard size={18} />
              <span className="text-sm font-medium">Admin Overview</span>
            </div>

            <h2 className="text-3xl font-bold">Dashboard</h2>

            <p className="text-slate-400 mt-2">
              Monitor platform incidents and emergency SOS alerts.
            </p>
          </div>

          <button
            onClick={refreshDashboard}
            disabled={loading || sosLoading}
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh Dashboard
          </button>
        </div>

        {/* Incident statistics */}
        <section className="mb-10">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle size={19} className="text-purple-400" />
            Incident Overview
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-800 bg-[#111d2e] p-5"
                >
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-slate-400">
                      {card.title}
                    </span>
                    <Icon className={card.color} size={21} />
                  </div>

                  <p className="text-3xl font-bold">{card.value}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SOS Monitoring */}
        <section className="rounded-xl border border-red-500/20 bg-[#111d2e] mb-10">
          <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Siren size={22} className="text-red-400" />
                <h3 className="text-xl font-semibold">
                  Emergency SOS Monitoring
                </h3>
              </div>

              <p className="text-sm text-slate-400 mt-2">
                Monitor SOS alerts submitted by registered users.
              </p>
            </div>

            <button
              onClick={loadSOSAlerts}
              disabled={sosLoading}
              className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={sosLoading ? "animate-spin" : ""}
              />
              Refresh SOS
            </button>
          </div>

          {/* SOS statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5">
            {sosStatCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-slate-800 bg-[#080f1c] p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-slate-400">
                      {card.title}
                    </span>
                    <Icon size={21} className={card.color} />
                  </div>

                  <p className="text-3xl font-bold">{card.value}</p>
                </div>
              );
            })}
          </div>

          {/* SOS error */}
          {sosError && (
            <div className="mx-5 mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {sosError}
            </div>
          )}

          {/* SOS loading */}
          {sosLoading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="animate-spin mx-auto mb-3" size={28} />
              Loading SOS alerts...
            </div>
          ) : sosAlerts.length === 0 ? (
            <div className="p-12 text-center">
              <Siren className="mx-auto mb-3 text-slate-600" size={35} />
              <p className="text-slate-300">No SOS alerts found.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {sosAlerts.map((alert) => {
                const coordinates =
                  alert.location?.coordinates || [];

                return (
                  <article key={alert._id} className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <Siren
                            size={19}
                            className={
                              alert.status === "active"
                                ? "text-red-400"
                                : "text-slate-400"
                            }
                          />

                          <h4 className="font-semibold">
                            {alert.user?.name || "Unknown User"}
                          </h4>

                          <span
                            className={`rounded-full border px-3 py-1 text-xs capitalize ${sosStatusStyle(
                              alert.status
                            )}`}
                          >
                            {alert.status || "unknown"}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Users size={13} />
                            {alert.user?.email || "Email unavailable"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {formatDate(alert.createdAt)}
                          </span>
                        </div>

                        <div className="mt-4 rounded-lg bg-[#080f1c] p-3">
                          <p className="text-xs text-slate-500 mb-1">
                            Emergency Message
                          </p>

                          <p className="text-sm text-slate-300">
                            {alert.message || "No message provided."}
                          </p>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <MapPin
                            size={15}
                            className="text-red-400"
                          />

                          <span>
                            {coordinates.length === 2
                              ? `Latitude: ${coordinates[1]}, Longitude: ${coordinates[0]}`
                              : "Location unavailable"}
                          </span>
                        </div>

                        {alert.resolvedAt && (
                          <p className="mt-2 text-xs text-emerald-400">
                            Resolved at: {formatDate(alert.resolvedAt)}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-slate-600">
                          Alert ID: {alert._id}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
            Showing {sosAlerts.length} SOS alerts
          </div>
        </section>

        {/* Incident Management */}
        <section className="rounded-xl border border-slate-800 bg-[#111d2e]">
          <div className="p-5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold">
                Incident Management
              </h3>

              <p className="text-sm text-slate-400 mt-1">
                Review, verify and manage user-reported incidents.
              </p>
            </div>

            <button
              onClick={loadIncidents}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh Incidents
            </button>
          </div>

          {/* Search and filter */}
          <div className="p-5 flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search incidents, category or reporter..."
                className="w-full rounded-lg border border-slate-700 bg-[#080f1c] py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-[#080f1c] px-4 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="all">All Incidents</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {error && (
            <div className="mx-5 mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="mx-5 mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
              {success}
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="animate-spin mx-auto mb-3" size={28} />
              Loading incidents...
            </div>
          ) : filteredIncidents.length === 0 ? (
            <div className="p-12 text-center">
              <AlertTriangle
                className="mx-auto mb-3 text-slate-600"
                size={35}
              />

              <p className="text-slate-300">No incidents found.</p>

              <p className="text-sm text-slate-500 mt-1">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredIncidents.map((incident) => {
                const id = incident._id || incident.id;

                const coordinates =
                  incident.location?.coordinates || [];

                return (
                  <article key={id} className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <h4 className="font-semibold text-lg">
                            {incident.title || "Untitled Incident"}
                          </h4>

                          <span
                            className={`rounded-full border px-3 py-1 text-xs capitalize ${statusStyle(
                              incident.status
                            )}`}
                          >
                            {incident.status || "unknown"}
                          </span>
                        </div>

                        <p className="text-sm text-slate-400 leading-relaxed">
                          {incident.description ||
                            "No description provided."}
                        </p>

                        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs text-slate-400">
                          <span>
                            Category:{" "}
                            <strong className="text-slate-300">
                              {incident.category || "Unknown"}
                            </strong>
                          </span>

                          <span>
                            Severity:{" "}
                            <strong className="text-slate-300">
                              {incident.severity || "Unknown"}
                            </strong>
                          </span>

                          <span className="flex items-center gap-1">
                            <Users size={13} />
                            {incident.reportedBy?.name ||
                              "Unknown reporter"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {formatDate(incident.createdAt)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                          <MapPin
                            size={14}
                            className="text-emerald-400"
                          />

                          {incident.address ||
                            (coordinates.length === 2
                              ? `${coordinates[1]}, ${coordinates[0]}`
                              : "Location unavailable")}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {incident.status === "pending" && (
                          <>
                            <button
                              disabled={updatingId === id}
                              onClick={() =>
                                updateIncident(id, "verified")
                              }
                              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                            >
                              <Check size={15} />
                              Verify
                            </button>

                            <button
                              disabled={updatingId === id}
                              onClick={() =>
                                updateIncident(id, "rejected")
                              }
                              className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                            >
                              <X size={15} />
                              Reject
                            </button>
                          </>
                        )}

                        {incident.status === "verified" && (
                          <button
                            disabled={updatingId === id}
                            onClick={() =>
                              updateIncident(id, "resolved")
                            }
                            className="flex items-center gap-2 rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-400 disabled:opacity-50"
                          >
                            <CheckCircle size={15} />
                            Mark Resolved
                          </button>
                        )}

                        {updatingId === id && (
                          <Loader2
                            className="animate-spin text-emerald-400"
                            size={18}
                          />
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
            Showing {filteredIncidents.length} of {incidents.length} incidents
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
