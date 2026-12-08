import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Creates a Google Maps-style teardrop pin with an icon + label next to it
function createHazardPinIcon(hazard) {
  return L.divIcon({
    className: "",
    iconSize: [165, 42],
    iconAnchor: [16, 40],
    popupAnchor: [0, -38],
    html: `
      <div style="display: flex; align-items: center; gap: 6px; pointer-events: auto;">
        <div style="
          width: 32px;
          height: 32px;
          background-color: ${hazard.color};
          border: 2.5px solid #ffffff;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 3px 8px rgba(0, 0, 0, 0.45);
          flex-shrink: 0;
        ">
          <span style="transform: rotate(45deg); font-size: 14px; line-height: 1;">
            ${hazard.icon}
          </span>
        </div>
        <span style="
          color: ${hazard.labelColor};
          font-size: 11px;
          font-weight: 700;
          background: rgba(255, 255, 255, 0.95);
          padding: 2px 7px;
          border-radius: 6px;
          border: 1px solid rgba(0, 0, 0, 0.15);
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.25);
          white-space: nowrap;
        ">
          ${hazard.shortLabel}
        </span>
      </div>
    `,
  });
}

function MapUpdater({ start, end }) {
  const map = useMap();

  useEffect(() => {
    if (start && end) {
      map.invalidateSize();
      map.fitBounds([start, end], {
        padding: [50, 50],
        maxZoom: 13,
      });
    }
  }, [start, end, map]);

  return null;
}

// Helper: Fetch a real road route via a midpoint waypoint
async function fetchOsrmWithWaypoint(start, end, waypoint, signal) {
  const coordsParam = waypoint
    ? `${start[1]},${start[0]};${waypoint[1]},${waypoint[0]};${end[1]},${end[0]}`
    : `${start[1]},${start[0]};${end[1]},${end[0]}`;

  const url =
    `https://router.project-osrm.org/route/v1/driving/${coordsParam}` +
    `?overview=full&geometries=geojson&alternatives=true`;

  const response = await fetch(url, { signal });
  if (!response.ok) return [];

  const data = await response.json();
  if (data.code !== "Ok" || !data.routes?.length) return [];

  return data.routes.map((route) => ({
    distanceKm: route.distance / 1000,
    durationMin: Math.ceil(route.duration / 60),
    coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
  }));
}

function RoadRoute({
  start,
  end,
  travelTime,
  onRoutesInfo,
  selectedRouteIndex,
  onSelectRoute,
}) {
  const [routes, setRoutes] = useState([]);
  const [routeError, setRouteError] = useState("");
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);

  useEffect(() => {
    if (!start || !end) return;

    const controller = new AbortController();

    const getRoadRoutes = async () => {
      setRoutes([]);
      setRouteError("");
      setIsLoadingRoutes(true);
      onRoutesInfo([]);

      try {
        // TODO (Backend Integration): Replace OSRM calls with your SafeRoute AI backend endpoint
        let collected = await fetchOsrmWithWaypoint(
          start,
          end,
          null,
          controller.signal
        );

        if (!collected.length) {
          throw new Error("No road routes found between these locations.");
        }

        if (collected.length < 4) {
          const midLat = (start[0] + end[0]) / 2;
          const midLng = (start[1] + end[1]) / 2;
          const dLat = end[0] - start[0];
          const dLng = end[1] - start[1];

          const waypoints = [
            [midLat - dLng * 0.22, midLng + dLat * 0.22],
            [midLat + dLng * 0.22, midLng - dLat * 0.22],
            [midLat - dLng * 0.38, midLng + dLat * 0.38],
          ];

          const extraResults = await Promise.all(
            waypoints.map((wp) =>
              fetchOsrmWithWaypoint(start, end, wp, controller.signal).catch(
                () => []
              )
            )
          );

          for (const group of extraResults) {
            for (const candidate of group) {
              const isDuplicate = collected.some(
                (existing) =>
                  Math.abs(existing.distanceKm - candidate.distanceKm) < 0.25 &&
                  Math.abs(existing.durationMin - candidate.durationMin) <= 1
              );
              if (!isDuplicate && collected.length < 4) {
                collected.push(candidate);
              }
            }
          }
        }

        const mockProfiles = [
          {
            baseScore: 95,
            toll: { hasToll: true, amount: "₹45 Toll" },
            highlights: [
              "Well-lit main highway",
              "1 Toll Plaza (₹45)",
              "High CCTV & patrol coverage",
            ],
            hazardTemplates: [
              {
                type: "toll",
                icon: "🛣️",
                shortLabel: "Toll Plaza (₹45)",
                title: "Highway Toll Plaza",
                detail: "FASTag & Cash lanes active — Fee: ₹45",
                color: "#7c3aed",
                labelColor: "#6d28d9",
                ratio: 0.45,
              },
            ],
          },
          {
            baseScore: 84,
            toll: { hasToll: true, amount: "₹65 Toll" },
            highlights: [
              "Active commercial highway",
              "1 Toll Plaza (₹65)",
              "Minor road construction",
            ],
            hazardTemplates: [
              {
                type: "toll",
                icon: "🛣️",
                shortLabel: "Toll Plaza (₹65)",
                title: "Expressway Toll Booth",
                detail: "NH Expressway Toll — Estimated fee: ₹65",
                color: "#7c3aed",
                labelColor: "#6d28d9",
                ratio: 0.35,
              },
              {
                type: "construction",
                icon: "🚧",
                shortLabel: "Road Work",
                title: "Road Construction",
                detail: "Flyover work — 1 lane narrowed, expect 5 min delay",
                color: "#ea580c",
                labelColor: "#c2410c",
                ratio: 0.7,
              },
            ],
          },
          {
            baseScore: 71,
            toll: { hasToll: false, amount: "Free (No Toll)" },
            highlights: [
              "Passes through Forest Reserve stretch",
              "Low street lighting at night",
            ],
            hazardTemplates: [
              {
                type: "forest",
                icon: "🌲",
                shortLabel: "Forest Area",
                title: "Forest Area Stretch (4.2 km)",
                detail:
                  "Dense tree cover, weak mobile signal & minimal streetlights",
                color: "#15803d",
                labelColor: "#166534",
                ratio: 0.5,
              },
            ],
          },
          {
            baseScore: 56,
            toll: { hasToll: true, amount: "₹110 Toll" },
            highlights: [
              "Forest bypass + Heavy road construction",
              "₹110 Toll Plaza on bypass",
            ],
            hazardTemplates: [
              {
                type: "forest",
                icon: "🌲",
                shortLabel: "Forest Zone",
                title: "Isolated Forest Zone",
                detail: "Wildlife crossing & zero street lighting",
                color: "#15803d",
                labelColor: "#166534",
                ratio: 0.28,
              },
              {
                type: "construction",
                icon: "🚧",
                shortLabel: "Construction",
                title: "Active Road Construction",
                detail: "Uneven gravel diversion for 1.8 km",
                color: "#ea580c",
                labelColor: "#c2410c",
                ratio: 0.56,
              },
              {
                type: "toll",
                icon: "🛣️",
                shortLabel: "Toll (₹110)",
                title: "Bypass Toll Gate",
                detail: "Estimated toll fee: ₹110",
                color: "#7c3aed",
                labelColor: "#6d28d9",
                ratio: 0.82,
              },
            ],
          },
        ];

        const nightPenalty = travelTime === "night" ? 10 : 0;

        const routeOptions = collected.slice(0, 4).map((route, index) => {
          const profile = mockProfiles[index % mockProfiles.length];
          const safetyScore = Math.max(35, profile.baseScore - nightPenalty);
          const totalPoints = route.coordinates.length;

          const hazards = profile.hazardTemplates.map((h, hIdx) => {
            const coordIndex = Math.min(
              totalPoints - 1,
              Math.max(1, Math.floor(totalPoints * h.ratio))
            );
            return {
              id: `${index}-${hIdx}`,
              type: h.type,
              icon: h.icon,
              shortLabel: h.shortLabel,
              title: h.title,
              detail: h.detail,
              color: h.color,
              labelColor: h.labelColor,
              position: route.coordinates[coordIndex],
            };
          });

          return {
            id: index,
            distance: route.distanceKm.toFixed(2),
            duration: route.durationMin,
            safetyScore,
            riskLevel:
              safetyScore >= 80
                ? "Safe"
                : safetyScore >= 65
                ? "Moderate"
                : "Caution",
            toll: profile.toll,
            hazards,
            highlights: profile.highlights,
            coordinates: route.coordinates,
          };
        });

        setRoutes(routeOptions);
        onRoutesInfo(routeOptions);
      } catch (error) {
        if (error.name !== "AbortError") {
          setRouteError(error.message);
          onRoutesInfo([]);
        }
      } finally {
        setIsLoadingRoutes(false);
      }
    };

    getRoadRoutes();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start, end, travelTime]);

  const getRouteColor = (score, isSelected) => {
    if (!isSelected) return "#64748b";
    if (score >= 80) return "#10b981";
    if (score >= 65) return "#f59e0b";
    return "#ef4444";
  };

  const sortedRoutes = [...routes].sort((a, b) =>
    a.id === selectedRouteIndex ? 1 : b.id === selectedRouteIndex ? -1 : 0
  );

  const selectedRoute = routes.find((r) => r.id === selectedRouteIndex);

  return (
    <>
      {sortedRoutes.map((route) => {
        const isSelected = route.id === selectedRouteIndex;
        return (
          <Polyline
            key={route.id}
            positions={route.coordinates}
            eventHandlers={{
              click: () => onSelectRoute(route.id),
            }}
            pathOptions={{
              color: getRouteColor(route.safetyScore, isSelected),
              weight: isSelected ? 7 : 4,
              opacity: isSelected ? 1 : 0.65,
            }}
          />
        );
      })}

      {/* Teardrop Pins with Icons & Labels on the Selected Route */}
      {selectedRoute?.hazards?.map((hazard) => (
        <Marker
          key={hazard.id}
          position={hazard.position}
          icon={createHazardPinIcon(hazard)}
        >
          <Popup>
            <div className="text-xs leading-relaxed min-w-[180px]">
              <p className="font-bold text-gray-900 text-sm mb-1">
                {hazard.icon} {hazard.title}
              </p>
              <p className="text-gray-700">{hazard.detail}</p>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Live Route Condition & Toll Banner on Top-Left of Map */}
      {selectedRoute && !isLoadingRoutes && (
        <div className="absolute top-3 left-12 z-[1000] max-w-[270px] bg-[#071426]/95 border border-gray-700 text-gray-100 p-3 rounded-xl shadow-lg text-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2 border-b border-gray-700/80 pb-1.5">
            <span className="font-semibold text-emerald-400">
              Route {selectedRoute.id + 1} Alerts
            </span>
            <span
              className={`px-2 py-0.5 rounded font-semibold ${
                selectedRoute.toll?.hasToll
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/40"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              }`}
            >
              🛣️ {selectedRoute.toll?.amount}
            </span>
          </div>

          <ul className="space-y-1">
            {selectedRoute.hazards.map((h) => (
              <li key={h.id} className="text-gray-300 flex items-start gap-1.5">
                <span>{h.icon}</span>
                <span>
                  <strong className="text-white">{h.title}:</strong> {h.detail}
                </span>
              </li>
            ))}
            <li className="text-[11px] text-gray-400 pt-0.5">
              Click any pin on the map for details • Click & drag map to move
            </li>
          </ul>
        </div>
      )}

      {isLoadingRoutes && (
        <div className="absolute top-3 left-12 z-[1000] bg-[#10243A] border border-emerald-500/40 text-emerald-400 px-4 py-2 rounded-lg text-sm shadow">
          Finding 3–4 safest road routes...
        </div>
      )}

      {routeError && (
        <div className="absolute top-3 left-12 z-[1000] bg-red-600 text-white px-3 py-2 rounded-lg text-sm">
          {routeError}
        </div>
      )}
    </>
  );
}

function MapView({
  startLocation,
  destination,
  startCoordinates,
  destinationCoordinates,
  travelTime,
  onRoutesInfo,
  selectedRouteIndex,
  onSelectRoute,
}) {
  const start = startCoordinates;
  const end = destinationCoordinates;
  const locationsAvailable = start && end;

  return (
    <div className="w-full h-[420px] rounded-xl overflow-hidden border border-gray-700 relative">
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        dragging={true}
        scrollWheelZoom={false}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {locationsAvailable && (
          <>
            <MapUpdater start={start} end={end} />

            <CircleMarker
              center={start}
              radius={9}
              pathOptions={{
                color: "#10b981",
                fillColor: "#10b981",
                fillOpacity: 1,
              }}
            >
              <Popup>Starting Location: {startLocation}</Popup>
            </CircleMarker>

            <CircleMarker
              center={end}
              radius={9}
              pathOptions={{
                color: "#ef4444",
                fillColor: "#ef4444",
                fillOpacity: 1,
              }}
            >
              <Popup>Destination: {destination}</Popup>
            </CircleMarker>

            <RoadRoute
              start={start}
              end={end}
              travelTime={travelTime}
              onRoutesInfo={onRoutesInfo}
              selectedRouteIndex={selectedRouteIndex}
              onSelectRoute={onSelectRoute}
            />
          </>
        )}
      </MapContainer>

      {locationsAvailable && (
        <div className="absolute bottom-3 right-3 z-[1000] bg-[#071426]/90 border border-gray-700 px-3 py-2 rounded-lg text-xs text-gray-200 flex flex-wrap gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Safe (80+)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            Moderate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
            Caution
          </span>
          <span className="flex items-center gap-1.5 border-l border-gray-700 pl-2">
            🌲 Forest
          </span>
          <span className="flex items-center gap-1.5">
            🚧 Work
          </span>
          <span className="flex items-center gap-1.5">
            🛣️ Toll
          </span>
        </div>
      )}

      {!locationsAvailable && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="bg-[#10243A] border border-gray-700 text-white px-4 py-3 rounded-lg text-sm text-center">
            Enter your starting location and destination, then click Find Safe Routes.
          </p>
        </div>
      )}
    </div>
  );
}

export default MapView;