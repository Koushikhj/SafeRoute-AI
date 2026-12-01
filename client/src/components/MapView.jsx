import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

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
        // 1. Fetch direct routes
        let collected = await fetchOsrmWithWaypoint(
          start,
          end,
          null,
          controller.signal
        );

        if (!collected.length) {
          throw new Error("No road routes found between these locations.");
        }

        // 2. If fewer than 4 routes returned, query real road detours via perpendicular waypoints
        if (collected.length < 4) {
          const midLat = (start[0] + end[0]) / 2;
          const midLng = (start[1] + end[1]) / 2;
          const dLat = end[0] - start[0];
          const dLng = end[1] - start[1];

          // Perpendicular offsets (left, right, wider bypass) to snap onto different real roads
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
              // Avoid duplicate routes with nearly identical distance & duration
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
            highlights: ["Well-lit main avenues", "High pedestrian & CCTV coverage"],
          },
          {
            baseScore: 84,
            highlights: ["Active commercial roads", "Steady evening traffic"],
          },
          {
            baseScore: 71,
            highlights: ["2 dimly lit stretches", "Moderate traffic flow"],
          },
          {
            baseScore: 56,
            highlights: ["Isolated bypass segments", "Limited street lighting"],
          },
        ];

        const nightPenalty = travelTime === "night" ? 10 : 0;

        const routeOptions = collected.slice(0, 4).map((route, index) => {
          const profile = mockProfiles[index % mockProfiles.length];
          const safetyScore = Math.max(35, profile.baseScore - nightPenalty);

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
            highlights: profile.highlights,
            cautionPoint:
              safetyScore < 80
                ? route.coordinates[Math.floor(route.coordinates.length / 2)]
                : null,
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

  // Draw unselected routes first so the active route always renders on top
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

      {selectedRoute?.cautionPoint && (
        <CircleMarker
          center={selectedRoute.cautionPoint}
          radius={8}
          pathOptions={{
            color: "#f59e0b",
            fillColor: "#f59e0b",
            fillOpacity: 0.9,
          }}
        >
          <Popup>
            <strong>Safety Alert:</strong> {selectedRoute.highlights[0]}
          </Popup>
        </CircleMarker>
      )}

      {isLoadingRoutes && (
        <div className="absolute top-3 left-3 z-[1000] bg-[#10243A] border border-emerald-500/40 text-emerald-400 px-4 py-2 rounded-lg text-sm shadow">
          Finding 3–4 safest road routes...
        </div>
      )}

      {routeError && (
        <div className="absolute top-3 left-3 z-[1000] bg-red-600 text-white px-3 py-2 rounded-lg text-sm">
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
        scrollWheelZoom={true}
        className="w-full h-full"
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