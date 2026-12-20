import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import RouteMap from "../components/RouteMap";
import LiveHelpCentres from "../components/LiveHelpCentres";
import api from "../services/api";

import {
  ShieldCheck,
  LayoutDashboard,
  MapPin,
  Navigation,
  AlertTriangle,
  Users,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  ArrowUpRight,
  Route,
  ShieldAlert,
  Siren,
  Plus,
  Activity,
  Trash2,
  Star,
  Phone,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  CloudSun,
  Droplets,
  Wind,
  Thermometer
} from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [startLocation, setStartLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [mapVersion, setMapVersion] = useState(0);
  // Live weather states
const [weatherData, setWeatherData] = useState(null);
const [weatherLoading, setWeatherLoading] = useState(true);
const [weatherError, setWeatherError] = useState("");
  // SOS emergency states
const [sosLoading, setSosLoading] = useState(false);
const [activeSOS, setActiveSOS] = useState(null);
const [sosMessage, setSosMessage] = useState("");
const [sosError, setSosError] = useState("");

  // Logged-in user information
  const [user] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("saferoute_user") || "null"
      );
    } catch {
      return null;
    }
  });

  // Emergency contact states
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [contactsError, setContactsError] = useState("");

  const [showContactForm, setShowContactForm] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactActionId, setContactActionId] = useState(null);
  const [invitation, setInvitation] = useState(null);
  const [copyMessage, setCopyMessage] = useState("");
  const [inviteClock, setInviteClock] = useState(Date.now());
  useEffect(() => {
    if (!invitation) return;
    setInviteClock(Date.now());
    const timer = setInterval(() => setInviteClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [invitation]);

  const [contactForm, setContactForm] = useState({
    name: "",
    phone: "",
    relationship: "friend",

  });
  // Notification states
const [notifications, setNotifications] = useState([]);
const [notificationStats, setNotificationStats] = useState({
  total: 0,
  pending: 0,
  simulated: 0,
  sent: 0,
  failed: 0,
});
const [notificationsLoading, setNotificationsLoading] = useState(true);
const [notificationsError, setNotificationsError] = useState("");
const [retryLoading, setRetryLoading] = useState(false);
const [notificationPage, setNotificationPage] = useState(1);
const [notificationPagination, setNotificationPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  totalNotifications: 0,
  limit: 10,
});

  // Journey History states
  const [journeys, setJourneys] = useState([]);
  const [journeysLoading, setJourneysLoading] = useState(true);
  const [journeysError, setJourneysError] = useState("");
  const [journeyActionId, setJourneyActionId] = useState(null);
  const [journeySubmitting, setJourneySubmitting] = useState(false);
  // Incident reporting states
const [incidents, setIncidents] = useState([]);
const [incidentsLoading, setIncidentsLoading] = useState(false);
const [incidentsError, setIncidentsError] = useState("");
const [showIncidentForm, setShowIncidentForm] = useState(false);
const [incidentSubmitting, setIncidentSubmitting] = useState(false);

const [incidentForm, setIncidentForm] = useState({
  title: "",
  description: "",
  category: "accident",
  severity: "medium",
  address: "",
});

  // Logout functionality
  const handleLogout = () => {
    localStorage.removeItem("saferoute_token");
    localStorage.removeItem("saferoute_user");

    navigate("/login", { replace: true });
  };
  // Fetch notification history
const fetchNotifications = async (page = 1) => {
  try {
    setNotificationsLoading(true);
    setNotificationsError("");

    const response = await api.get(
      `/notifications?page=${page}&limit=10`
    );

    setNotifications(response.data.notifications || []);

    setNotificationPagination(
      response.data.pagination || {
        currentPage: page,
        totalPages: 1,
        totalNotifications: 0,
        limit: 10,
      }
    );
  } catch (error) {
    setNotificationsError(
      error.response?.data?.message ||
        "Unable to load notifications."
    );
  } finally {
    setNotificationsLoading(false);
  }
};

// Fetch notification statistics
const fetchNotificationStats = async () => {
  try {
    const response = await api.get("/notifications/stats");

    setNotificationStats(
      response.data.statistics || {
        total: 0,
        pending: 0,
        simulated: 0,
        sent: 0,
        failed: 0,
      }
    );
  } catch (error) {
    setNotificationsError(
      error.response?.data?.message ||
        "Unable to load notification statistics."
    );
  }
};

  // Load notification history and statistics when the dashboard opens
  // and whenever the notification page changes.
  useEffect(() => {
    fetchNotifications(notificationPage);
    fetchNotificationStats();
  }, [notificationPage]);

  // Retry notifications that are still pending.
  const handleRetryNotifications = async () => {
    setRetryLoading(true);
    setNotificationsError("");

    try {
      const response = await api.post("/notifications/retry");
      window.alert(
        response.data.message || "Pending notifications were processed."
      );

      await Promise.all([
        fetchNotifications(notificationPage),
        fetchNotificationStats(),
      ]);
    } catch (error) {
      setNotificationsError(
        error.response?.data?.message ||
          "Failed to retry pending notifications."
      );
    } finally {
      setRetryLoading(false);
    }
  };

  // Fetch emergency contacts from MongoDB
  const fetchContacts = async () => {
    try {
      setContactsLoading(true);
      setContactsError("");

      const response = await api.get("/emergency-contacts");

      const updatedContacts = response.data.contacts || [];
      setContacts(updatedContacts);
      setInvitation(previous => previous && updatedContacts.some(c => c._id === previous.contactId && !c.telegramVerified) ? previous : null);
    } catch (error) {
      setContactsError(
        error.response?.data?.message ||
          "Unable to load emergency contacts."
      );
    } finally {
      setContactsLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // Fetch the logged-in user's journey history from MongoDB
  const fetchJourneys = async () => {
    try {
      setJourneysLoading(true);
      setJourneysError("");

      const response = await api.get("/journeys/my-journeys");
      setJourneys(response.data.journeys || []);
    } catch (error) {
      setJourneysError(
        error.response?.data?.message || "Unable to load journey history."
      );
    } finally {
      setJourneysLoading(false);
    }
  };

  useEffect(() => {
    fetchJourneys();
  }, []);

  // Mark an ongoing journey as completed
  const handleCompleteJourney = async (journeyId) => {
    const confirmed = window.confirm("Mark this journey as completed?");
    if (!confirmed) return;

    setJourneyActionId(journeyId);
    setJourneysError("");

    try {
      await api.put(`/journeys/${journeyId}/complete`);
      await fetchJourneys();
    } catch (error) {
      setJourneysError(
        error.response?.data?.message || "Unable to complete this journey."
      );
    } finally {
      setJourneyActionId(null);
    }
  };
  // Get the user's current GPS coordinates
const getIncidentCoordinates = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve([
          position.coords.longitude,
          position.coords.latitude,
        ]);
      },
      (error) => {
        if (error.code === 1) {
          reject(new Error("Location permission denied. Please allow location access."));
        } else if (error.code === 2) {
          reject(new Error("Your current location is unavailable."));
        } else {
          reject(new Error("Unable to get your location. Please try again."));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  });
};
// Fetch live weather using the user's GPS location
const fetchLiveWeather = async () => {
  setWeatherLoading(true);
  setWeatherError("");

  try {
    const [longitude, latitude] = await getIncidentCoordinates();

    const response = await api.get("/weather/live", {
      params: { latitude, longitude },
    });

    setWeatherData(response.data);
  } catch (error) {
    setWeatherError(
      error.response?.data?.message ||
        error.message ||
        "Unable to load live weather."
    );
  } finally {
    setWeatherLoading(false);
  }
};

useEffect(() => {
  fetchLiveWeather();
}, []);
// Load nearby incidents from the backend
const handleLoadNearbyIncidents = async () => {
  setIncidentsLoading(true);
  setIncidentsError("");

  try {
    const coordinates = await getIncidentCoordinates();
    const [longitude, latitude] = coordinates;

    const response = await api.get(
      `/incidents/nearby?longitude=${longitude}&latitude=${latitude}&radius=5000`
    );

    setIncidents(response.data.incidents || []);
  } catch (error) {
    console.error("Failed to load nearby incidents:", error);

    setIncidentsError(
      error.response?.data?.message ||
        error.message ||
        "Unable to load nearby incidents."
    );
  } finally {
    setIncidentsLoading(false);
  }
};
useEffect(() => {
  handleLoadNearbyIncidents();

  const intervalId = setInterval(() => {
    handleLoadNearbyIncidents();
  }, 30000);

  return () => clearInterval(intervalId);
}, []);
// Submit a new incident report
const handleIncidentSubmit = async (e) => {
  e.preventDefault();

  if (!incidentForm.title.trim() || !incidentForm.description.trim()) {
    setIncidentsError("Please enter an incident title and description.");
    return;
  }

  setIncidentSubmitting(true);
  setIncidentsError("");

  try {
    const coordinates = await getIncidentCoordinates();

    const incidentData = {
      title: incidentForm.title.trim(),
      description: incidentForm.description.trim(),
      category: incidentForm.category,
      severity: incidentForm.severity,
      coordinates,
    };

    if (incidentForm.address.trim()) {
      incidentData.address = incidentForm.address.trim();
    }

    const response = await api.post("/incidents", incidentData);

    if (response.data.incident) {
      setIncidents((previous) => [
        response.data.incident,
        ...previous,
      ]);
    }

    setIncidentForm({
      title: "",
      description: "",
      category: "accident",
      severity: "medium",
      address: "",
    });

    setShowIncidentForm(false);

    alert("Incident reported successfully!");
  } catch (error) {
    console.error("Incident reporting failed:", error);

    setIncidentsError(
      error.response?.data?.message ||
        error.message ||
        "Unable to report the incident."
    );
  } finally {
    setIncidentSubmitting(false);
  }
};
  // Add emergency contact
  const handleAddContact = async (e) => {
    e.preventDefault();

    if (
      !contactForm.name.trim() ||
      !contactForm.phone.trim()
    ) {
      setContactsError("Please enter the contact name and phone number.");
      return;
    }


    setContactSubmitting(true);
    setContactsError("");

    try {
      await api.post("/emergency-contacts", {
        name: contactForm.name.trim(),
        phone: contactForm.phone.trim(),
        relationship: contactForm.relationship,

      });

      setContactForm({
        name: "",
        phone: "",
        relationship: "friend",

      });

      setShowContactForm(false);

      await fetchContacts();
    } catch (error) {
      setContactsError(
        error.response?.data?.message ||
          "Failed to add emergency contact."
      );
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleTelegramInvite = async (contactId) => {
    setContactActionId(contactId);
    setContactsError("");
    setInvitation(null);
    setCopyMessage("");
    try {
      const { data } = await api.post(`/emergency-contacts/${contactId}/telegram/invite`);
      if (!data.success || !data.invitationLink || !Number.isFinite(Date.parse(data.expiresAt))) {
        throw new Error("Invalid invitation response");
      }
      setInviteClock(Date.now());
      setInvitation({ contactId, link: data.invitationLink, expiresAt: data.expiresAt });
    } catch (error) {
      setContactsError(error.response?.data?.message || "Unable to generate Telegram invitation.");
    } finally {
      setContactActionId(null);
    }
  };

  const handleCopyInvitation = async () => {
    if (!invitation || Date.parse(invitation.expiresAt) <= Date.now()) return;
    try {
      await navigator.clipboard.writeText(invitation.link);
      setCopyMessage("Invitation copied. Share it privately with this contact.");
    } catch {
      setCopyMessage("Copy unavailable. Select and copy the link manually.");
    }
  };

  // Set primary emergency contact
  const handleSetPrimary = async (contactId) => {
    setContactActionId(contactId);
    setContactsError("");

    try {
      await api.patch(
        `/emergency-contacts/${contactId}/primary`
      );

      await fetchContacts();
    } catch (error) {
      setContactsError(
        error.response?.data?.message ||
          "Failed to update primary contact."
      );
    } finally {
      setContactActionId(null);
    }
  };

  // Delete emergency contact
  const handleDeleteContact = async (contactId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this emergency contact?"
    );

    if (!confirmed) return;

    setContactActionId(contactId);
    setContactsError("");

    try {
      await api.delete(`/emergency-contacts/${contactId}`);

      await fetchContacts();
    } catch (error) {
      setContactsError(
        error.response?.data?.message ||
          "Failed to delete emergency contact."
      );
    } finally {
      setContactActionId(null);
    }
  };

  // Save a new journey to the user's account
  const handleRoutePlan = async (e) => {
    e.preventDefault();

    if (journeySubmitting) return;
    if (!selectedRoute || startLocation === "Identifying location..." || destination === "Identifying location...") {
      setJourneysError("Select both locations and wait for route comparison and location names.");
      return;
    }
    if (!startLocation.trim() || !destination.trim()) {
      setJourneysError("Please enter both starting location and destination.");
      return;
    }

    setJourneySubmitting(true);
    setJourneysError("");

    try {
      const response = await api.post("/journeys", {
        startLocation: startLocation.trim(),
        endLocation: destination.trim(),
        ...selectedRoute,
      }, { timeout: 90000 });

      setStartLocation("");
      setDestination("");
      setSelectedRoute(null);
      setMapVersion(v => v + 1);
      await fetchJourneys();
      window.alert(response.data.message || "Journey saved successfully!");
    } catch (error) {
      setJourneysError(
        error.response?.data?.message || "Failed to save your journey."
      );
    } finally {
      setJourneySubmitting(false);
    }
  };

  // Restore SOS status from MongoDB on dashboard load and after cancellation.
  const fetchMySOS = async () => {
    try {
      const response = await api.get("/sos");
      const alerts = response.data.sosAlerts || [];
      setActiveSOS(alerts.find((alert) => alert.status === "active") || alerts[0] || null);
    } catch (error) {
      setSosError(error.response?.data?.message || "Unable to refresh SOS status. Please refresh the dashboard.");
    }
  };

  useEffect(() => {
    fetchMySOS();
  }, []);

  // Trigger SOS using the user's current GPS location
  const handleSOS = async () => {
    if (activeSOS?.status === "active") {
      setSosError("An SOS alert is already active. Cancel or resolve it before creating another.");
      return;
    }

    const confirmed = window.confirm(
      "Create a TEST SOS using your current location? Your GPS location may be sent to your verified and enabled Telegram contacts. Only proceed with consenting test recipients. This is not a live emergency service."
    );

    if (!confirmed) return;

    setSosLoading(true);
    setSosError("");
    setSosMessage("");

    if (!navigator.geolocation) {
      setSosError("Geolocation is not supported by this browser.");
      setSosLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { longitude, latitude } = position.coords;

          const response = await api.post("/sos", {
            coordinates: [longitude, latitude],
            message: "TEST SOS triggered from SafeRoute AI dashboard. No emergency.",
          }, { timeout: 30000 });

          setActiveSOS(response.data.sos);
          setSosMessage(
            response.data.notifications?.message ||
              "SOS alert created successfully. Notification status is unavailable."
          );
          await Promise.all([
            fetchNotifications(notificationPage),
            fetchNotificationStats(),
          ]);
        } catch (error) {
          setSosError(
            error.response?.data?.message ||
              "Failed to trigger SOS. Please try again."
          );
        } finally {
          setSosLoading(false);
        }
      },
      (error) => {
        const locationErrors = {
          1: "Location permission was denied. Allow location access in your browser and try again.",
          2: "Your current location is unavailable. Check your device location settings and try again.",
          3: "The location request timed out. Please try again.",
        };

        setSosError(
          locationErrors[error.code] ||
            "Unable to retrieve your current location."
        );
        setSosLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // Cancel the currently active SOS alert
  const handleCancelSOS = async () => {
    if (!activeSOS?._id || activeSOS.status !== "active") return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this active SOS alert?"
    );

    if (!confirmed) return;

    setSosLoading(true);
    setSosError("");
    setSosMessage("");

    try {
      const response = await api.patch(
        `/sos/${activeSOS._id}/cancel`
      );

      setActiveSOS(response.data.sos);
      setSosMessage(response.data.message || "SOS alert cancelled.");
      await fetchMySOS();
      await Promise.all([
        fetchNotifications(notificationPage),
        fetchNotificationStats(),
      ]);
    } catch (error) {
      setSosError(
        error.response?.data?.message ||
          "Unable to cancel the SOS alert. Please try again."
      );
    } finally {
      setSosLoading(false);
    }
  };

  // Dashboard statistics
  const stats = [
    {
      title: "Routes Planned",
      value: journeysLoading ? "..." : journeys.length.toString().padStart(2, "0"),
      change: "Your journey activity",
      icon: Route,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      title: "Nearby Incidents",
      value: incidents.length.toString().padStart(2, "0"),
change: "Nearby reports loaded",
      icon: AlertTriangle,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
    },
    {
      title: "Emergency Contacts",
      value: contacts.length.toString().padStart(2, "0"),
      change: "Saved contacts",
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
    },
    {
      title: "SOS Mode",
      value: "Test",
      change: "Test alerts only",
      icon: ShieldCheck,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
    },
  ];

  // Get styling based on incident severity
const getIncidentStyle = (severityValue) => {
  const severity = String(severityValue || "medium").toLowerCase();

  if (severity === "critical" || severity === "high") {
    return {
      color: "text-red-400",
      bg: "bg-red-400/10",
    };
  }

  if (severity === "medium") {
    return {
      color: "text-amber-400",
      bg: "bg-amber-400/10",
    };
  }

  return {
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  };
};

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, id: "overview" },
    { name: "Plan a Route", icon: Navigation, id: "route-planner" },
    { name: "Emergency SOS", icon: Siren, id: "emergency-sos" },
    { name: "Incidents", icon: AlertTriangle, id: "nearby-incidents" },
    { name: "Emergency Contacts", icon: Users, id: "emergency-contacts" },
    { name: "Notifications", icon: Bell, id: "notification-center" },
    { name: "Journey History", icon: Route, id: "journey-history" },
    { name: "Nearby Help Centres", icon: MapPin, id: "help-centres" },
  ];

  const navigateToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    setSidebarOpen(false);
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-h-screen bg-[#080f1c] text-white">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-white/10 bg-[#0b1727] p-6 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400/10 p-2 text-emerald-400">
              <ShieldCheck size={27} />
            </div>

            <span className="text-xl font-bold">
              SafeRoute<span className="text-emerald-400">AI</span>
            </span>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 lg:hidden"
          >
            <X size={23} />
          </button>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Main Menu
        </p>

        <nav aria-label="Dashboard navigation" className="mb-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.id}
                onClick={() => navigateToSection(item.id)}
                aria-current={activeSection === item.id ? "location" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                  activeSection === item.id
                    ? "bg-emerald-400/10 font-semibold text-emerald-400"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5">
          <ShieldCheck className="mb-3 text-emerald-400" size={27} />

          <p className="font-semibold">Stay Safe!</p>

          <p className="mt-2 text-xs leading-6 text-slate-400">
            Plan ahead and stay aware throughout your journey.
          </p>

          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-400"
          >
            Visit Homepage <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          onClick={handleLogout}
          className="mt-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-red-400"
        >
          <LogOut size={19} />
          Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-72">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#080f1c]/90 px-5 py-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-slate-300 lg:hidden"
            >
              <Menu size={25} />
            </button>

            <div>
              <p className="text-sm text-slate-400">
                Welcome back,
              </p>

              <h2 className="text-lg font-bold md:text-xl">
                {user?.name || "Traveller"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Go to notifications"
              onClick={() => navigateToSection("notification-center")}
              className="relative rounded-xl border border-white/10 p-3 text-slate-400 hover:text-emerald-400"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400/15 font-bold text-emerald-400">
              {user?.name?.charAt(0)?.toUpperCase() || "T"}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-5 p-3 sm:space-y-8 sm:p-5 md:p-8">
          {/* Welcome Banner */}
          <section id="overview" className="scroll-mt-28 relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-r from-[#102b2a] to-[#102033] p-5 sm:p-7 md:p-10">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300">
                <Activity size={15} />
                YOUR SAFETY DASHBOARD
              </div>

              <h1 className="text-2xl font-bold leading-tight sm:text-3xl md:text-4xl">
                Your Journey,
                <span className="text-emerald-400">
                  {" "}Your Safety.
                </span>
              </h1>

              <p className="mt-4 max-w-xl leading-7 text-slate-300">
                Manage your journeys, explore nearby incidents and access
                your emergency safety tools from one place.
              </p>

              <button
                onClick={() => navigateToSection("route-planner")}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 font-semibold text-[#080f1c] transition hover:bg-emerald-300"
              >
                Plan a Journey <ArrowUpRight size={18} />
              </button>
            </div>
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Overview</h2>
              <span className="text-xs text-slate-500">
                Contact count is live
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/10 bg-[#101c2d] p-3 sm:p-5 transition hover:border-emerald-400/30"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        {stat.title}
                      </p>

                      <div
                        className={`rounded-xl p-3 ${stat.bg} ${stat.color}`}
                      >
                        <Icon size={21} />
                      </div>
                    </div>

                    <h3 className="mt-5 text-2xl font-bold">
                      {stat.title === "Emergency Contacts" &&
                      contactsLoading
                        ? "..."
                        : stat.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      {stat.change}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
          {/* Route Planner and SOS */}
          <section className="grid gap-6 xl:grid-cols-3">
            <div
              id="route-planner"
              className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#101c2d] p-6 xl:col-span-2"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
                  <Navigation size={23} />
                </div>

                <div>
                  <h2 className="text-xl font-bold">
                    Plan Your Route
                  </h2>

                  <p className="text-sm text-slate-400">
                    Search for your starting point and destination or select them on the map.
                  </p>
                </div>
              </div>

              {/* Interactive Map */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold">
                  Explore Your Location
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Click anywhere on the map to select a location.
                </p>

                <div className="mt-4">
                  <RouteMap
  key={mapVersion}
  disabled={journeySubmitting}
  onRouteSelected={setSelectedRoute}
  onLocationName={(field, name) => {
    if (field === "start") {
      setStartLocation(name);
    } else if (field === "destination") {
      setDestination(name);
    } else if (field === "clear") {
      setStartLocation("");
      setDestination("");
    }
  }}
/>
                </div>
              </div>

              <form
                onSubmit={handleRoutePlan}
                className="space-y-4"
              >
                {journeysError && (
                  <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                    {journeysError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={journeySubmitting || !selectedRoute || !startLocation || !destination || startLocation === "Identifying location..." || destination === "Identifying location..."}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-4 font-semibold text-[#080f1c] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Search size={19} />
                  {journeySubmitting ? "Saving Journey..." : "Save Journey"}
                </button>
              </form>
            </div>

            {/* SOS */}
<div
  id="emergency-sos"
  className="scroll-mt-28 flex min-w-0 flex-col items-center rounded-2xl border border-red-400/20 bg-gradient-to-b from-red-500/10 to-[#101c2d] p-5 text-center sm:p-7"
>
  <span className="mb-5 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1.5 text-xs font-bold tracking-widest text-amber-300">
    TEST MODE
  </span>

  <h2 className="text-2xl font-bold">Emergency SOS</h2>

  <p className="mt-3 text-sm leading-6 text-slate-400">
    Share your GPS location with verified emergency contacts through a test alert.
  </p>

  <div className="relative my-10 flex items-center justify-center">
    {!sosLoading && activeSOS?.status !== "active" && (
      <div className="pointer-events-none absolute inset-0 rounded-full bg-red-500/20 motion-safe:animate-ping" />
    )}

    <button
      type="button"
      onClick={handleSOS}
      disabled={sosLoading || activeSOS?.status === "active"}
      aria-label="Send test SOS alert"
      aria-busy={sosLoading}
      className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full border-4 border-red-400/50 bg-gradient-to-br from-red-500 to-red-700 text-white shadow-[0_0_35px_rgba(239,68,68,0.3)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-300 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
    >
      {sosLoading ? (
        <RefreshCw size={32} className="animate-spin" />
      ) : (
        <Siren size={32} />
      )}

      <span className="mt-2 text-3xl font-black tracking-wider">
        SOS
      </span>

      <span className="mt-1 text-[10px] font-semibold tracking-wide">
        {sosLoading
          ? "PROCESSING..."
          : activeSOS?.status === "active"
            ? "ALERT ACTIVE"
            : "SEND TEST ALERT"}
      </span>
    </button>
  </div>

  <div className="w-full space-y-4 rounded-2xl border border-white/5 bg-[#080f1c] p-4 text-left">

    <div className="flex items-center gap-3">
      <MapPin size={19} className="shrink-0 text-emerald-400" />
      <span className="text-sm text-slate-300">GPS Location</span>
      <span className="ml-auto text-xs text-slate-400">On request</span>
    </div>

    <div className="flex items-center gap-3">
      <Users size={19} className="shrink-0 text-emerald-400" />
      <span className="text-sm text-slate-300">Verified Contacts</span>
      <span className="ml-auto font-bold text-emerald-400">
        {contactsLoading
          ? "..."
          : contactsError
            ? "Unavailable"
            : contacts.filter(
                contact => contact.telegramVerified && contact.telegramEnabled
              ).length}
      </span>
    </div>

    <div className="flex items-center gap-3">
      <MessageSquare size={19} className="shrink-0 text-blue-400" />
      <span className="text-sm text-slate-300">Alert Channel</span>
      <span className="ml-auto text-xs font-semibold text-blue-400">
        Telegram
      </span>
    </div>
  </div>

  {sosError && (
    <div role="alert" className="mt-4 w-full rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-left text-sm text-red-300">
      {sosError}
    </div>
  )}

  {sosMessage && (
    <div role="status" className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-left text-sm text-slate-200">
      {sosMessage}
    </div>
  )}

  {activeSOS && (
    <div className="mt-5 w-full rounded-xl border border-white/10 bg-[#080f1c] p-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold">Latest SOS</span>
        <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
          activeSOS.status === "active"
            ? "bg-red-400/10 text-red-400"
            : "bg-slate-400/10 text-slate-300"
        }`}>
          {activeSOS.status}
        </span>
      </div>

      {Array.isArray(activeSOS.location?.coordinates) &&
        activeSOS.location.coordinates.length === 2 && (
          <a
            href={`https://www.google.com/maps?q=${activeSOS.location.coordinates[1]},${activeSOS.location.coordinates[0]}`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300"
          >
            <MapPin size={16} />
            View SOS Location
          </a>
        )}

      {activeSOS.status === "active" && (
        <button
          type="button"
          onClick={handleCancelSOS}
          disabled={sosLoading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/10 disabled:opacity-50"
        >
          <XCircle size={17} />
          Cancel Active SOS
        </button>
      )}
    </div>
  )}

  <button
    type="button"
    onClick={() => navigateToSection("notification-center")}
    className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300"
  >
    <Bell size={16} />
    View Notification History
  </button>

  <div className="mt-5 w-full rounded-xl border border-amber-400/10 bg-amber-400/5 p-3">
    <p className="text-xs leading-5 text-amber-200/80">
      Test alerts only. GPS permission and recipient consent are required.
      This is not a live emergency service.
    </p>
  </div>
</div>
          </section>
          {/* Nearby Emergency Help Centres */}
<section id="help-centres" className="scroll-mt-28">
  <LiveHelpCentres />
</section>

          {/* Incidents and Contacts */}
          <section className="grid gap-6 xl:grid-cols-2">
            
{/* Recent Incidents */}
<div id="nearby-incidents" className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#101c2d] p-6">
  <div className="mb-6 flex items-center justify-between">
    <div>
      <h2 className="text-xl font-bold">Recent Incidents</h2>
      <p className="mt-1 text-sm text-slate-400">
        Community reports near your current location
      </p>
    </div>

    <div className="rounded-xl bg-amber-400/10 p-3 text-amber-400">
      <AlertTriangle size={21} />
    </div>
  </div>

  {/* Incident error */}
  {incidentsError && (
    <div className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-400">
      {incidentsError}
    </div>
  )}

  {/* Incident reporting form */}
  {showIncidentForm && (
    <form
      onSubmit={handleIncidentSubmit}
      className="mb-5 space-y-3 rounded-xl border border-white/10 bg-[#080f1c] p-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Report an Incident</h3>
        <button
          type="button"
          onClick={() => {
            setShowIncidentForm(false);
            setIncidentsError("");
          }}
          className="text-slate-400 hover:text-white"
        >
          <X size={19} />
        </button>
      </div>

      <input
        type="text"
        placeholder="Incident title"
        value={incidentForm.title}
        onChange={(e) =>
          setIncidentForm({
            ...incidentForm,
            title: e.target.value,
          })
        }
        maxLength={120}
        required
        className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm outline-none focus:border-emerald-400"
      />

      <textarea
        placeholder="Describe what happened..."
        value={incidentForm.description}
        onChange={(e) =>
          setIncidentForm({
            ...incidentForm,
            description: e.target.value,
          })
        }
        maxLength={1000}
        required
        rows={3}
        className="w-full resize-y rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm outline-none focus:border-emerald-400"
      />

      <select
        value={incidentForm.category}
        onChange={(e) =>
          setIncidentForm({
            ...incidentForm,
            category: e.target.value,
          })
        }
        className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
      >
        <option value="accident">Accident</option>
        <option value="crime">Crime</option>
        <option value="road_hazard">Road Hazard</option>
        <option value="natural_disaster">Natural Disaster</option>
        <option value="medical_emergency">Medical Emergency</option>
        <option value="other">Other</option>
      </select>

      <select
        value={incidentForm.severity}
        onChange={(e) =>
          setIncidentForm({
            ...incidentForm,
            severity: e.target.value,
          })
        }
        className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
      >
        <option value="low">Low Severity</option>
        <option value="medium">Medium Severity</option>
        <option value="high">High Severity</option>
        <option value="critical">Critical Severity</option>
      </select>

      <input
        type="text"
        placeholder="Address (optional)"
        value={incidentForm.address}
        onChange={(e) =>
          setIncidentForm({
            ...incidentForm,
            address: e.target.value,
          })
        }
        maxLength={250}
        className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm outline-none focus:border-emerald-400"
      />

      <p className="text-xs text-slate-500">
        Your current GPS location will be attached when you submit.
        Please allow location access.
      </p>

      <button
        type="submit"
        disabled={incidentSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 font-semibold text-[#080f1c] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={17} />
        {incidentSubmitting ? "Submitting..." : "Submit Incident"}
      </button>
    </form>
  )}

  {/* Incident list */}
  <div className="space-y-4">
    {incidentsLoading ? (
      <p className="py-6 text-center text-sm text-slate-400">
        Loading nearby incidents...
      </p>
    ) : incidents.length === 0 ? (
      <div className="rounded-xl border border-dashed border-white/10 bg-[#080f1c] p-6 text-center">
        <AlertTriangle
          size={30}
          className="mx-auto mb-3 text-slate-500"
        />
        <p className="font-semibold">No nearby incidents loaded</p>
        <p className="mt-2 text-xs text-slate-500">
          Refresh nearby reports to check for community incidents.
        </p>
      </div>
    ) : (
      incidents.map((incident) => {
        const style = getIncidentStyle(incident.severity);

        return (
          <div
            key={incident._id}
            className="rounded-xl border border-white/5 bg-[#080f1c] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-white/5 p-3 text-slate-400">
                  <MapPin size={19} />
                </div>

                <div className="min-w-0">
                  <p className="font-semibold">
                    {incident.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {incident.address || "GPS location"} Â·{" "}
                    {incident.createdAt
                      ? new Date(incident.createdAt).toLocaleString()
                      : "Recently reported"}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold capitalize ${style.bg} ${style.color}`}
              >
                {incident.severity || "Medium"}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-400">
              {incident.description}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-lg bg-white/5 px-3 py-1 text-xs capitalize text-slate-400">
                {incident.category?.replaceAll("_", " ") || "Other"}
              </span>

              <span className="rounded-lg bg-white/5 px-3 py-1 text-xs capitalize text-slate-400">
                Status: {incident.status || "Pending"}
              </span>
            </div>
          </div>
        );
      })
    )}
  </div>

  {/* Incident actions */}
  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
    <button
      type="button"
      onClick={handleLoadNearbyIncidents}
      disabled={incidentsLoading}
      className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-white/5 disabled:opacity-50"
    >
      <RefreshCw
        size={17}
        className={incidentsLoading ? "animate-spin" : ""}
      />
      {incidentsLoading ? "Refreshing..." : "Refresh Nearby"}
    </button>

    <button
      type="button"
      onClick={() => {
        setIncidentsError("");
        setShowIncidentForm((previous) => !previous);
      }}
      className="flex items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-sm font-semibold text-[#080f1c] transition hover:bg-emerald-300"
    >
      <Plus size={17} />
      Report an Incident
    </button>
  </div>
</div>


            {/* Emergency Contacts */}
            <div id="emergency-contacts" className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#101c2d] p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold">
                    Emergency Contacts
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Your saved contacts ({contacts.length}/10)
                  </p>
                </div>

                <div className="rounded-xl bg-purple-400/10 p-3 text-purple-400">
                  <Users size={21} />
                </div>
              </div>

              <button type="button" onClick={fetchContacts} disabled={contactsLoading || contactActionId !== null}
                className="mb-4 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-emerald-400 disabled:opacity-50">
                <RefreshCw size={16} className={contactsLoading ? "animate-spin" : ""} /> Refresh verification status
              </button>
              {/* Error message */}
              {contactsError && (
                <div className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-400">
                  {contactsError}
                </div>
              )}

              {/* Add Contact Form */}
              {showContactForm && (
                <form
                  onSubmit={handleAddContact}
                  className="mb-5 space-y-3 rounded-xl border border-white/10 bg-[#080f1c] p-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">
                      Add Emergency Contact
                    </h3>

                    <button
                      type="button"
                      onClick={() => setShowContactForm(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Contact name"
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        name: e.target.value,
                      })
                    }
                    maxLength={80}
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm outline-none focus:border-emerald-400"
                  />

                  <input
                    type="tel"
                    placeholder="Phone number (e.g. +919876543210)"
                    value={contactForm.phone}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        phone: e.target.value,
                      })
                    }
                    pattern="\+?[0-9]{7,15}"
                    title="Enter 7 to 15 digits, optionally starting with +"
                    required
                    className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm outline-none focus:border-emerald-400"
                  />

                  <select
                    value={contactForm.relationship}
                    onChange={(e) =>
                      setContactForm({
                        ...contactForm,
                        relationship: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#101c2d] px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
                  >
                    <option value="parent">Parent</option>
                    <option value="sibling">Sibling</option>
                    <option value="friend">Friend</option>
                    <option value="spouse">Spouse</option>
                    <option value="relative">Relative</option>
                    <option value="other">Other</option>
                  </select>

                  <p className="rounded-xl border border-sky-400/20 bg-sky-400/5 p-3 text-xs text-slate-300">
                    Save the contact first, then generate a private Telegram invitation. The recipient must accept before receiving test alerts.
                  </p>

                  <button
                    type="submit"
                    disabled={contactSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 font-semibold text-[#080f1c] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus size={17} />
                    {contactSubmitting ? "Adding..." : "Save Contact"}
                  </button>
                </form>
              )}

              {/* Contact List */}
              <div className="space-y-4">
                {contactsLoading ? (
                  <p className="py-6 text-center text-sm text-slate-400">
                    Loading emergency contacts...
                  </p>
                ) : contacts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 bg-[#080f1c] p-6 text-center">
                    <Users
                      size={30}
                      className="mx-auto mb-3 text-slate-500"
                    />

                    <p className="font-semibold">
                      No emergency contacts yet
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Add your first emergency contact to get started.
                    </p>
                  </div>
                ) : (
                  contacts.map((contact) => (
                    <div
                      key={contact._id}
                      className="rounded-xl border border-white/5 bg-[#080f1c] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 font-bold text-emerald-400">
                            {contact.name?.charAt(0)?.toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">
                              {contact.name}
                            </p>

                            <p className="mt-1 text-xs capitalize text-slate-500">
                              {contact.relationship}
                            </p>
                            <span className={`mt-2 inline-flex rounded-md px-2 py-1 text-xs ${contact.telegramVerified && contact.telegramEnabled ? "bg-emerald-400/10 text-emerald-400" : "bg-slate-400/10 text-slate-400"}`}>
                              {contact.telegramVerified && contact.telegramEnabled ? "Telegram verified" : contact.telegramVerified ? "Telegram disabled" : "Telegram not verified"}
                            </span>
                          </div>
                        </div>

                        {contact.isPrimary && (
                          <span className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-400/10 px-2 py-1 text-xs font-semibold text-emerald-400">
                            <Star size={12} fill="currentColor" />
                            Primary
                          </span>
                        )}
                      </div>

                      <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                        {!contact.telegramVerified ? (
                          <button type="button" disabled={contactActionId !== null || contactsLoading}
                            onClick={() => handleTelegramInvite(contact._id)}
                            className="w-full rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-2 text-sm font-semibold text-sky-300 disabled:opacity-50">
                            {contactActionId === contact._id ? "Please wait..." : "Generate Telegram Invitation"}
                          </button>
                        ) : (
                          <p className="text-xs text-slate-400">Recipient can withdraw consent using /stop in Telegram.</p>
                        )}
                        {invitation?.contactId === contact._id && !contact.telegramVerified && (
                          <div className="space-y-2 rounded-lg bg-[#101c2d] p-3 text-xs text-slate-300">
                            {Date.parse(invitation.expiresAt) > inviteClock ? (
                              <>
                                <p>Expires at {new Date(invitation.expiresAt).toLocaleTimeString()}. Share only with the intended recipient.</p>
                                <input aria-label="Private Telegram invitation link" readOnly value={invitation.link} onFocus={e => e.target.select()} className="w-full rounded border border-white/10 bg-[#080f1c] p-2" />
                                <button type="button" onClick={handleCopyInvitation} className="rounded-lg bg-sky-500 px-3 py-2 font-semibold text-white">Copy invitation link</button>
                                <p role="status">{copyMessage}</p>
                                <p>Ask the recipient to open the link, press Start and accept. Then refresh verification status.</p>
                              </>
                            ) : <p className="text-amber-300">Invitation expired. Generate a new invitation.</p>}
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <a
                          href={`tel:${contact.phone}`}
                          className="flex items-center gap-2 text-xs text-slate-400 transition hover:text-emerald-400"
                        >
                          <Phone size={14} />
                          {contact.phone}
                        </a>

                        <div className="flex items-center gap-2">
                          {!contact.isPrimary && (
                            <button
                              type="button"
                              disabled={contactActionId !== null || contactsLoading}
                              onClick={() =>
                                handleSetPrimary(contact._id)
                              }
                              title="Set as primary"
                              className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-emerald-400/30 hover:text-emerald-400 disabled:opacity-50"
                            >
                              <Star size={15} />
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={contactActionId !== null || contactsLoading}
                            onClick={() =>
                              handleDeleteContact(contact._id)
                            }
                            title="Delete contact"
                            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-400/30 hover:text-red-400 disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Manage Contacts Button */}
              {!showContactForm && (
                <button
                  type="button"
                  disabled={contacts.length >= 10 || contactsLoading}
                  onClick={() => {
                    setContactsError("");
                    setShowContactForm(true);
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={17} />
                  {contacts.length >= 10
                    ? "Contact Limit Reached"
                    : "Add Emergency Contact"}
                </button>
              )}
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
            Â© 2026 SafeRoute AI. Stay aware. Stay safe.
          </footer>
        
{/* Live Weather */}
<section className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#102b35] to-[#101c2d] p-6">
  <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <div className="flex items-center gap-2">
        <CloudSun className="text-emerald-400" size={23} />
        <h2 className="text-xl font-bold">Live Weather</h2>
      </div>
      <p className="mt-1 text-sm text-slate-400">
        Current weather at your GPS location
      </p>
    </div>

    <button
      type="button"
      onClick={fetchLiveWeather}
      disabled={weatherLoading}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-emerald-400 hover:bg-white/5 disabled:opacity-50"
    >
      <RefreshCw
        size={16}
        className={weatherLoading ? "animate-spin" : ""}
      />
      Refresh Weather
    </button>
  </div>

  {weatherLoading ? (
    <p className="py-8 text-center text-sm text-slate-400">
      Fetching live weather...
    </p>
  ) : weatherError ? (
    <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-4">
      <p className="text-sm text-red-300">{weatherError}</p>
      <p className="mt-2 text-xs text-slate-400">
        Allow browser location access and try again.
      </p>
    </div>
  ) : weatherData?.current ? (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-5xl font-bold">
            {weatherData.current.temperature}Â°C
          </p>
          <p className="mt-2 text-lg text-emerald-300">
            {weatherData.current.weatherDescription}
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Feels like {weatherData.current.feelsLike}Â°C
          </p>
        </div>

        <CloudSun size={75} className="text-emerald-300" />
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-[#080f1c]/70 p-4">
          <Droplets size={19} className="text-blue-400" />
          <p className="mt-3 text-xs text-slate-400">Humidity</p>
          <p className="mt-1 text-lg font-bold">
            {weatherData.current.humidity}%
          </p>
        </div>

        <div className="rounded-xl bg-[#080f1c]/70 p-4">
          <Wind size={19} className="text-cyan-400" />
          <p className="mt-3 text-xs text-slate-400">Wind Speed</p>
          <p className="mt-1 text-lg font-bold">
            {weatherData.current.windSpeed} km/h
          </p>
        </div>

        <div className="rounded-xl bg-[#080f1c]/70 p-4">
          <Droplets size={19} className="text-indigo-400" />
          <p className="mt-3 text-xs text-slate-400">Precipitation</p>
          <p className="mt-1 text-lg font-bold">
            {weatherData.current.precipitation} mm
          </p>
        </div>

        <div className="rounded-xl bg-[#080f1c]/70 p-4">
          <Thermometer size={19} className="text-orange-400" />
          <p className="mt-3 text-xs text-slate-400">Feels Like</p>
          <p className="mt-1 text-lg font-bold">
            {weatherData.current.feelsLike}Â°C
          </p>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-500">
        Source: {weatherData.source} Â· Updated:{" "}
        {new Date(weatherData.current.time).toLocaleString()}
      </p>
    </>
  ) : null}
</section>

          
{/* Journey History */}
          <section
            id="journey-history"
            className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#101c2d] p-6"
          >
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">Journey History</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Your saved journeys and their current status.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchJourneys}
                disabled={journeysLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw size={16} className={journeysLoading ? "animate-spin" : ""} />
                Refresh Journeys
              </button>
            </div>

            {journeysError && (
              <div role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">
                {journeysError}
              </div>
            )}

            {journeysLoading ? (
              <div className="rounded-xl border border-white/5 bg-[#080f1c] p-8 text-center text-sm text-slate-400">
                Loading journey history...
              </div>
            ) : journeys.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-[#080f1c] p-8 text-center">
                <Route size={30} className="mx-auto mb-3 text-slate-500" />
                <p className="font-semibold">No journeys saved yet</p>
                <p className="mt-2 text-sm text-slate-500">
                  Use the Route Planner above to save your first journey.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {journeys.map((journey) => {
                  const status = String(journey.status || "unknown").toLowerCase();
                  const statusClass = status === "completed"
                    ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                    : status === "ongoing"
                      ? "border-amber-400/20 bg-amber-400/10 text-amber-300"
                      : "border-white/10 bg-white/5 text-slate-300";

                  return (
                    <article key={journey._id} className="rounded-xl border border-white/5 bg-[#080f1c] p-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-400">
                              Journey
                            </span>
                            <span className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize ${statusClass}`}>
                              {status}
                            </span>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex min-w-0 items-start gap-2">
                              <MapPin size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                              <div className="min-w-0">
                                <p className="text-xs text-slate-500">From</p>
                                <p className="break-words text-sm font-medium text-slate-200">{journey.startLocation}</p>
                              </div>
                            </div>
                            <div className="flex min-w-0 items-start gap-2">
                              <Navigation size={17} className="mt-0.5 shrink-0 text-blue-400" />
                              <div className="min-w-0">
                                <p className="text-xs text-slate-500">To</p>
                                <p className="break-words text-sm font-medium text-slate-200">{journey.endLocation}</p>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-300">
                            <span>Distance: {journey.routeCoordinates?.length >= 2 ? `${journey.distance.toFixed(2)} km` : "Not recorded"}</span>
                            <span>Estimated time: {journey.routeCoordinates?.length >= 2 ? `${Math.round(journey.duration)} min` : "Not recorded"}</span>
                            <span className="font-semibold">{journey.safetyScore && Number.isFinite(journey.safetyScore.score) ? `Saved estimate: ${journey.safetyScore.score}/100 (${journey.safetyScore.riskLevel} risk)` : "Safety assessment not recorded"}</span>
                          </div>
                          {journey.safetyScore && <p className="mt-1 text-xs text-slate-500">Historical estimate at time of saving, not a guarantee of safety.</p>}
                          <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                            <Clock size={14} />
                            Started {journey.startedAt || journey.createdAt
                              ? new Date(journey.startedAt || journey.createdAt).toLocaleString()
                              : "date unavailable"}
                          </p>
                          {journey.completedAt && (
                            <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                              <CheckCircle2 size={14} />
                              Completed {new Date(journey.completedAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        {status === "ongoing" && (
                          <button
                            type="button"
                            onClick={() => handleCompleteJourney(journey._id)}
                            disabled={journeyActionId === journey._id}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-400/30 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 size={16} />
                            {journeyActionId === journey._id ? "Updating..." : "Complete Journey"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          
{/* Notification Centre */}
          <section
            id="notification-center"
            className="scroll-mt-28 rounded-2xl border border-white/10 bg-[#101c2d] p-6"
          >
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">Notification Centre</h2>
                <p className="mt-1 text-sm text-slate-400">
                  View emergency notification activity and delivery status.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  Promise.all([
                    fetchNotifications(notificationPage),
                    fetchNotificationStats(),
                  ])
                }
                disabled={notificationsLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={notificationsLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {[
                { label: "Total", value: notificationStats.total, icon: MessageSquare },
                { label: "Pending", value: notificationStats.pending, icon: Clock },
                { label: "Simulated", value: notificationStats.simulated, icon: Activity },
                { label: "Sent", value: notificationStats.sent, icon: CheckCircle2 },
                { label: "Failed", value: notificationStats.failed, icon: XCircle },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/5 bg-[#080f1c] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-slate-400">{item.label}</p>
                      <Icon size={16} className="text-emerald-400" />
                    </div>
                    <p className="mt-3 text-2xl font-bold tabular-nums">
                      {item.value ?? 0}
                    </p>
                  </div>
                );
              })}
            </div>

            {notificationsError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300"
              >
                {notificationsError}
              </div>
            )}

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-400">
                {notificationPagination.totalNotifications} notification(s) recorded
              </p>

              <button
                type="button"
                onClick={handleRetryNotifications}
                disabled={retryLoading || notificationStats.pending === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3 text-sm font-semibold text-[#080f1c] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RefreshCw
                  size={16}
                  className={retryLoading ? "animate-spin" : ""}
                />
                {retryLoading ? "Retrying..." : "Retry Legacy SMS"}
              </button>
            </div>

            {notificationsLoading ? (
              <div className="rounded-xl border border-white/5 bg-[#080f1c] p-8 text-center text-sm text-slate-400">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 bg-[#080f1c] p-8 text-center">
                <Bell size={30} className="mx-auto mb-3 text-slate-500" />
                <p className="font-semibold">No notifications yet</p>
                <p className="mt-2 text-sm text-slate-500">
                  Emergency notification records will appear here when available.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const status = String(notification.status || "unknown").toLowerCase();
                  const statusStyles = {
                    pending: "border-amber-400/20 bg-amber-400/10 text-amber-300",
                    simulated: "border-blue-400/20 bg-blue-400/10 text-blue-300",
                    sent: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
                    failed: "border-red-400/20 bg-red-400/10 text-red-300",
                  };

                  return (
                    <article
                      key={notification._id}
                      className="rounded-xl border border-white/5 bg-[#080f1c] p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">
                              {notification.recipientName || "Emergency contact"}
                            </p>
                            <span
                              className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize ${
                                statusStyles[status] ||
                                "border-white/10 bg-white/5 text-slate-300"
                              }`}
                            >
                              {status}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-500">
                            {notification.recipientPhone || "Phone unavailable"}
                            {" Â· "}
                            {notification.channel || "Notification"}
                          </p>

                          {notification.message && (
                            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-300">
                              {notification.message}
                            </p>
                          )}

                          {notification.failureReason && (
                            <p className="mt-2 text-xs text-red-300">
                              Reason: {notification.failureReason}
                            </p>
                          )}
                        </div>

                        <p className="shrink-0 text-xs text-slate-500">
                          {notification.createdAt
                            ? new Date(notification.createdAt).toLocaleString()
                            : "Date unavailable"}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
              <p className="text-xs text-slate-500">
                Page {notificationPagination.currentPage} of {notificationPagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPage((page) => Math.max(1, page - 1))
                  }
                  disabled={
                    notificationPage <= 1 || notificationsLoading
                  }
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationPage((page) =>
                      Math.min(notificationPagination.totalPages, page + 1)
                    )
                  }
                  disabled={
                    notificationPage >= notificationPagination.totalPages ||
                    notificationsLoading
                  }
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Telegram sent status means provider acceptance, not confirmed reading. Legacy SMS is simulated. Telegram retries are disabled; current Telegram alerts are tests only.
            </p>
          </section>

          
</div>
      </main>
    </div>
  );
}

export default Dashboard;


