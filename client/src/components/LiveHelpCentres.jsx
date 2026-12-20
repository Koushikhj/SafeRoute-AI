
import { useState } from "react";
import {
  MapPin,
  Navigation,
  Hospital,
  Shield,
  Flame,
  Phone,
  Loader2,
  AlertTriangle,
  LocateFixed,
} from "lucide-react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import api from "../services/api";

const categories = [
  { id: "all", label: "All Facilities" },
  { id: "hospital", label: "Hospitals" },
  { id: "police", label: "Police Stations" },
  { id: "fire_station", label: "Fire Stations" },
];

const facilityConfig = {
  hospital: {
    label: "Hospital",
    icon: Hospital,
    color: "#ef4444",
  },
  police: {
    label: "Police Station",
    icon: Shield,
    color: "#3b82f6",
  },
  fire_station: {
    label: "Fire Station",
    icon: Flame,
    color: "#f97316",
  },
};

function LiveHelpCentres() {
  const [centres, setCentres] = useState([]);
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [dataMode, setDataMode] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchHelpCentres = () => {
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    setCentres([]);
    setDataMode("");
    setSearched(false);

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const latitude = coords.latitude;
        const longitude = coords.longitude;

        setPosition([latitude, longitude]);

        try {
          const response = await api.get(
            "/help-centres/live",
            {
              params: { latitude, longitude },
              timeout: 90000,
            }
          );

          const facilities = (
            response.data.helpCentres || []
          )
            .map((centre) => ({
              ...centre,
              type:
                centre.type === "police_station"
                  ? "police"
                  : centre.type,
            }))
            .filter((centre) => {
              const coords = centre.location?.coordinates;

              return (
                facilityConfig[centre.type] &&
                Array.isArray(coords) &&
                coords.length === 2 &&
                coords.every(Number.isFinite) &&
                Math.abs(coords[0]) <= 180 &&
                Math.abs(coords[1]) <= 90
              );
            });

          setCentres(facilities);
          setDataMode(response.data.dataMode || "");
          setSearched(true);
        } catch (err) {
          setError(
            err.response?.data?.message ||
              "Unable to retrieve nearby help centres."
          );
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError(
          "Unable to access your location. Please enable location permission and try again."
        );
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  const hospitals = centres.filter(
    (c) => c.type === "hospital"
  ).length;

  const policeStations = centres.filter(
    (c) => c.type === "police"
  ).length;

  const fireStations = centres.filter(
    (c) => c.type === "fire_station"
  ).length;

  const filteredCentres = centres
    .filter(
      (centre) =>
        filter === "all" || centre.type === filter
    )
    .sort(
      (a, b) =>
        (a.distance ?? Infinity) -
        (b.distance ?? Infinity)
    );

  const getDirections = (centre) => {
    const [lon, lat] = centre.location.coordinates;

    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Hospital className="text-emerald-400" />
            Nearby Emergency Help Centres
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Discover hospitals, police stations and fire
            stations near your current location.
          </p>
        </div>

        <button
          onClick={fetchHelpCentres}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LocateFixed size={18} />
          )}

          {loading ? "Searching..." : "Find Nearby"}
        </button>
      </div>

      {/* Emergency information */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4">
        <div>
          <p className="font-semibold text-red-400">
            Need immediate emergency assistance?
          </p>
          <p className="text-sm text-slate-400">
            India's emergency helpline
          </p>
        </div>

        <a
          href="tel:112"
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-bold text-white"
        >
          <Phone size={16} />
          112
        </a>
      </div>

      {/* Error */}
      {error && (
        <div role="alert" className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center gap-3 py-10 text-slate-400">
          <Loader2
            size={32}
            className="animate-spin text-emerald-400"
          />
          Searching for nearby emergency facilities...
        </div>
      )}

      {/* Source information */}
      {dataMode && (
        <div className="text-sm text-slate-400">
          Data source:{" "}
          <span className="font-semibold text-emerald-400">
            {dataMode === "live"
              ? "Fresh OpenStreetMap results"
              : dataMode === "cached"
              ? "Cached OpenStreetMap results"
              : dataMode === "fallback"
              ? "India-wide stored facility database"
              : "Facility data"}
          </span>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            label: "Hospitals",
            count: hospitals,
            icon: Hospital,
            color: "text-red-400",
          },
          {
            label: "Police Stations",
            count: policeStations,
            icon: Shield,
            color: "text-blue-400",
          },
          {
            label: "Fire Stations",
            count: fireStations,
            icon: Flame,
            color: "text-orange-400",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-800 bg-slate-950 p-4"
          >
            <item.icon className={item.color} size={24} />

            <p className="mt-3 text-2xl font-bold text-white">
              {searched ? item.count : "—"}
            </p>

            <p className="text-sm text-slate-400">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setFilter(category.id)}
            aria-pressed={filter === category.id}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              filter === category.id
                ? "bg-emerald-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Interactive map */}
      {position && (
        <div className="relative z-0 overflow-hidden rounded-xl border border-slate-700">
          <MapContainer
            key={position.join(",")}
            center={position}
            zoom={13}
            scrollWheelZoom={false}
            style={{ height: "380px", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <CircleMarker
              center={position}
              radius={10}
              pathOptions={{
                color: "#ffffff",
                fillColor: "#10b981",
                fillOpacity: 1,
                weight: 3,
              }}
            >
              <Popup>Your current location</Popup>
            </CircleMarker>

            {filteredCentres.map((centre) => {
              const [lon, lat] =
                centre.location.coordinates;

              const config =
                facilityConfig[centre.type];

              return (
                <CircleMarker
                  key={centre.id || centre._id}
                  center={[lat, lon]}
                  radius={7}
                  pathOptions={{
                    color: config.color,
                    fillColor: config.color,
                    fillOpacity: 0.85,
                  }}
                >
                  <Popup>
                    <strong>{centre.name}</strong>

                    <p>{config.label}</p>

                    {Number.isFinite(centre.distance) && (
                      <p>
                        {centre.distance.toFixed(2)} km
                        away
                      </p>
                    )}

                    <a
                      href={getDirections(centre)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Get directions
                    </a>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      )}

      {/* Facility list */}
      {filteredCentres.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-white">
            Nearby Facilities ({filteredCentres.length})
          </h3>

          <div className="max-h-[480px] space-y-3 overflow-y-auto pr-2">
            {filteredCentres.map((centre) => {
              const config =
                facilityConfig[centre.type];

              const FacilityIcon = config.icon;

              return (
                <div
                  key={centre.id || centre._id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex items-start gap-3">
                    <FacilityIcon
                      size={24}
                      style={{ color: config.color }}
                      className="shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold text-white">
                        {centre.name}
                      </h4>

                      <p
                        className="mt-1 text-sm"
                        style={{ color: config.color }}
                      >
                        {config.label}
                      </p>

                      <p className="mt-2 flex items-start gap-2 text-sm text-slate-400">
                        <MapPin
                          size={15}
                          className="shrink-0"
                        />

                        {centre.address ||
                          "Address unavailable"}
                      </p>

                      {Number.isFinite(centre.distance) && (
                        <p className="mt-2 text-sm font-medium text-emerald-400">
                          {centre.distance.toFixed(2)} km away
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        <a
                          href={getDirections(centre)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 rounded-lg bg-emerald-600/15 px-3 py-2 text-sm text-emerald-400 hover:bg-emerald-600/25"
                        >
                          <Navigation size={15} />
                          Directions
                        </a>

                        {centre.phone && (
                          <a
                            href={`tel:${centre.phone.split(";")[0].trim()}`}
                            className="flex items-center gap-2 rounded-lg bg-blue-600/15 px-3 py-2 text-sm text-blue-400"
                          >
                            <Phone size={15} />
                            Call
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading &&
        !error &&
        filteredCentres.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-700 py-8 text-center text-sm text-slate-400">
            <MapPin
              size={32}
              className="mx-auto mb-3 text-slate-500"
            />

            {searched
              ? "No facilities found for this category."
              : 'Click "Find Nearby" to discover emergency facilities around you.'}
          </div>
        )}

      {/* Data disclaimer */}
      <p className="text-xs leading-relaxed text-slate-500">
        Facility data © OpenStreetMap contributors.
        Distances are approximate straight-line distances.
        Locations, contact numbers and current operational
        availability are not independently verified.
        For immediate emergencies, call 112.
      </p>
    </section>
  );
}

export default LiveHelpCentres;
