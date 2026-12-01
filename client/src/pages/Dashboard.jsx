import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  MapPin,
  Navigation,
  CloudSun,
  ShieldAlert,
  Siren,
  Sun,
  Moon,
  PhoneCall,
  X,
} from "lucide-react";

import MapView from "../components/MapView";

function Dashboard() {
  const [startLocation, setStartLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [travelMode, setTravelMode] = useState("driving");
  const [travelTime, setTravelTime] = useState("day");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [startCoordinates, setStartCoordinates] = useState(null);
  const [destinationCoordinates, setDestinationCoordinates] = useState(null);

  const [isSearching, setIsSearching] = useState(false);
  const [routeOptions, setRouteOptions] = useState([]);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  const safestRouteIndex = routeOptions.length
    ? routeOptions.reduce(
        (best, route, index, arr) =>
          (route.safetyScore ?? 0) > (arr[best].safetyScore ?? 0) ? index : best,
        0
      )
    : -1;

  const fastestRouteIndex = routeOptions.length
    ? routeOptions.reduce(
        (best, route, index, arr) =>
          route.duration < arr[best].duration ? index : best,
        0
      )
    : -1;

  const selectedRoute = routeOptions.find((r) => r.id === selectedRouteIndex);

  const handleRouteSearch = async (e) => {
    e.preventDefault();

    setIsSearching(true);
    setMessage("");
    setIsError(false);

    setStartCoordinates(null);
    setDestinationCoordinates(null);
    setRouteOptions([]);
    setSelectedRouteIndex(0);

    try {
      const searchPlace = async (place) => {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(
          place
        )}`;
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Location search failed.");
        }

        const data = await response.json();

        if (data.length === 0) {
          throw new Error(`Could not find: ${place}`);
        }

        return [Number(data[0].lat), Number(data[0].lon)];
      };

      const start = await searchPlace(startLocation);
      await new Promise((resolve) => setTimeout(resolve, 1100));
      const end = await searchPlace(destination);

      setStartCoordinates(start);
      setDestinationCoordinates(end);
      setMessage("Both locations found! Comparing safest routes...");
    } catch (error) {
      setIsError(true);
      setMessage(error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const getScoreBadgeStyle = (score) => {
    if (score >= 80) {
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/40";
    }
    if (score >= 65) {
      return "bg-amber-500/15 text-amber-400 border-amber-500/40";
    }
    return "bg-red-500/15 text-red-400 border-red-500/40";
  };

  return (
    <div className="min-h-screen bg-[#071426] text-white">
      {/* Header */}
      <header className="border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <ShieldCheck className="text-emerald-400" size={32} />
            <h1 className="text-xl font-bold">
              SafeRoute <span className="text-emerald-400">AI</span>
            </h1>
          </Link>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setShowEmergencyModal(true)}
              className="flex items-center gap-1.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/50 text-red-400 px-3 py-1.5 rounded-lg text-sm font-medium transition"
            >
              <Siren size={16} />
              SOS Help
            </button>
            <Link to="/" className="text-gray-300 hover:text-emerald-400">
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Welcome */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold">Welcome to SafeRoute AI!</h2>
          <p className="text-gray-400 mt-2">
            Plan your journey and compare routes ranked by real-time safety insights.
          </p>
        </div>

        {/* Route Planner */}
        <section className="bg-[#10243A] border border-gray-700 rounded-2xl p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Navigation className="text-emerald-400" size={26} />
              <h3 className="text-xl font-semibold">Plan Your Journey</h3>
            </div>

            {/* Travel Time & Mode Toggles */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex bg-[#071426] p-1 rounded-lg border border-gray-700 text-sm">
                <button
                  type="button"
                  onClick={() => setTravelTime("day")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                    travelTime === "day"
                      ? "bg-emerald-500 text-white font-medium"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Sun size={15} />
                  Daytime
                </button>
                <button
                  type="button"
                  onClick={() => setTravelTime("night")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                    travelTime === "night"
                      ? "bg-emerald-500 text-white font-medium"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Moon size={15} />
                  Night Mode
                </button>
              </div>

              <select
                value={travelMode}
                onChange={(e) => setTravelMode(e.target.value)}
                className="bg-[#071426] border border-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2 outline-none focus:border-emerald-400"
              >
                <option value="driving">Car / Cab</option>
                <option value="two-wheeler">Two-Wheeler</option>
                <option value="walking">Walking</option>
              </select>
            </div>
          </div>

          <form
            onSubmit={handleRouteSearch}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {/* Starting Location */}
            <div>
              <label className="block text-gray-300 mb-2">
                Starting Location
              </label>
              <div className="flex items-center gap-3 bg-[#071426] border border-gray-600 focus-within:border-emerald-400 rounded-lg px-3">
                <MapPin className="text-emerald-400" size={20} />
                <input
                  type="text"
                  placeholder="Enter starting location"
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  className="w-full bg-transparent py-3 outline-none"
                  required
                />
              </div>
            </div>

            {/* Destination */}
            <div>
              <label className="block text-gray-300 mb-2">Destination</label>
              <div className="flex items-center gap-3 bg-[#071426] border border-gray-600 focus-within:border-emerald-400 rounded-lg px-3">
                <Navigation className="text-emerald-400" size={20} />
                <input
                  type="text"
                  placeholder="Enter destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-transparent py-3 outline-none"
                  required
                />
              </div>
            </div>

            {/* Find Routes Button */}
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isSearching}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 py-3 rounded-lg font-semibold transition"
              >
                {isSearching ? "Searching Locations..." : "Find Safe Routes"}
              </button>
            </div>
          </form>

          {message && (
            <p
              className={`mt-4 text-sm ${
                isError ? "text-red-400" : "text-emerald-400"
              }`}
            >
              {message}
            </p>
          )}
        </section>

        {/* Interactive Map */}
        <section className="bg-[#10243A] border border-gray-700 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <MapPin className="text-emerald-400" size={26} />
            <div>
              <h3 className="text-xl font-semibold">Explore the Map</h3>
              <p className="text-gray-400 text-sm">
                Click any route line on the map or select a card below to inspect safety details.
              </p>
            </div>
          </div>

          <MapView
            startLocation={startLocation}
            destination={destination}
            startCoordinates={startCoordinates}
            destinationCoordinates={destinationCoordinates}
            travelTime={travelTime}
            onRoutesInfo={setRouteOptions}
            selectedRouteIndex={selectedRouteIndex}
            onSelectRoute={setSelectedRouteIndex}
          />
        </section>

        {/* Multiple Route Comparison */}
        <section className="bg-[#10243A] border border-gray-700 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="text-emerald-400" size={26} />
            <div>
              <h3 className="text-xl font-semibold">
                Compare Multiple Routes
              </h3>
              <p className="text-gray-400 text-sm">
                Compare AI safety scores, travel duration, and road conditions.
              </p>
            </div>
          </div>

          {routeOptions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {routeOptions.map((route, index) => {
                const isSafest = index === safestRouteIndex;
                const isFastest = index === fastestRouteIndex;
                const isSelected = selectedRouteIndex === route.id;

                let routeName = `Route Option ${index + 1}`;
                if (isSafest) {
                  routeName = "Safest Route (Recommended)";
                } else if (isFastest) {
                  routeName = "Fastest Route";
                }

                return (
                  <div
                    key={route.id}
                    className={`bg-[#071426] border rounded-xl p-5 flex flex-col justify-between transition ${
                      isSelected
                        ? "border-emerald-400 ring-2 ring-emerald-400/60"
                        : "border-gray-700"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-lg font-semibold text-white">
                          {routeName}
                        </h4>

                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${getScoreBadgeStyle(
                            route.safetyScore
                          )}`}
                        >
                          {route.safetyScore}/100 {route.riskLevel}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-800">
                        <div>
                          <p className="text-gray-400 text-xs">Travel Time</p>
                          <p className="text-white text-lg font-bold mt-0.5">
                            {route.duration >= 60
                              ? `${Math.floor(route.duration / 60)} hr ${
                                  route.duration % 60
                                } min`
                              : `${route.duration} min`}
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-400 text-xs">Distance</p>
                          <p className="text-white text-lg font-bold mt-0.5">
                            {route.distance} km
                          </p>
                        </div>
                      </div>

                      {/* Route Safety Highlights */}
                      {route.highlights?.length > 0 && (
                        <ul className="mt-4 space-y-1.5 text-xs text-gray-300">
                          {route.highlights.map((item, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRouteIndex(route.id)}
                      className={`mt-5 w-full py-2.5 rounded-lg font-semibold transition ${
                        isSelected
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-700 hover:bg-slate-600 text-white"
                      }`}
                    >
                      {isSelected ? "Selected on Map" : "View on Map"}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-400 bg-[#071426] p-5 rounded-xl">
              Enter your starting location and destination to view available routes and safety scores.
            </p>
          )}
        </section>

        {/* Live Insights & Quick Actions */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-[#10243A] border border-gray-700 rounded-xl p-5">
            <Navigation className="text-emerald-400 mb-3" size={28} />
            <h3 className="font-semibold text-lg">Active Mode</h3>
            <p className="text-gray-400 text-sm mt-1 capitalize">
              {travelMode} • {travelTime === "night" ? "Night Analysis" : "Daylight Analysis"}
            </p>
          </div>

          <div className="bg-[#10243A] border border-gray-700 rounded-xl p-5">
            <ShieldCheck className="text-emerald-400 mb-3" size={28} />
            <h3 className="font-semibold text-lg">Safety Analysis</h3>
            <p className="text-gray-400 text-sm mt-1">
              {selectedRoute
                ? `Selected route rated ${selectedRoute.safetyScore}/100 (${selectedRoute.riskLevel}).`
                : "Search a route to view AI risk insights."}
            </p>
          </div>

          <div className="bg-[#10243A] border border-gray-700 rounded-xl p-5">
            <CloudSun className="text-emerald-400 mb-3" size={28} />
            <h3 className="font-semibold text-lg">Weather & Visibility</h3>
            <p className="text-gray-400 text-sm mt-1">
              {travelTime === "night"
                ? "22°C • Clear night, moderate visibility"
                : "27°C • Clear skies, high road visibility"}
            </p>
          </div>

          <div
            onClick={() => setShowEmergencyModal(true)}
            className="bg-[#10243A] hover:border-red-500/60 border border-gray-700 rounded-xl p-5 cursor-pointer transition"
          >
            <Siren className="text-red-400 mb-3" size={28} />
            <h3 className="font-semibold text-lg">Emergency Help</h3>
            <p className="text-gray-400 text-sm mt-1">
              Click for quick SOS contacts and live coordinate sharing.
            </p>
          </div>
        </section>

        {/* Safety Information */}
        <section className="bg-[#10243A] border border-gray-700 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <ShieldAlert className="text-emerald-400" size={28} />
            <h3 className="text-xl font-semibold">Travel Safety Reminder</h3>
          </div>
          <p className="text-gray-400 leading-relaxed">
            Before starting your journey, review your selected route, share your trip details with a trusted contact, and stay aware of your surroundings. Travel safely!
          </p>
        </section>

        {/* Footer */}
        <footer className="text-center text-gray-500 text-sm mt-10">
          © {new Date().getFullYear()} SafeRoute AI. All rights reserved.
        </footer>
      </main>

      {/* SOS Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-[2000] bg-black/70 flex items-center justify-center px-4">
          <div className="bg-[#10243A] border border-gray-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-red-400">
                <Siren size={24} />
                <h3 className="text-xl font-bold text-white">
                  Emergency Assistance
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <p className="text-gray-400 text-sm mb-5">
              Reach national emergency services immediately or share your current trip coordinates.
            </p>

            <div className="space-y-3 mb-5">
              <a
                href="tel:112"
                className="flex items-center justify-between bg-[#071426] hover:border-emerald-400 border border-gray-700 px-4 py-3 rounded-xl"
              >
                <span className="font-medium">National Emergency Helpline</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <PhoneCall size={16} /> 112
                </span>
              </a>
              <a
                href="tel:100"
                className="flex items-center justify-between bg-[#071426] hover:border-emerald-400 border border-gray-700 px-4 py-3 rounded-xl"
              >
                <span className="font-medium">Police Control Room</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <PhoneCall size={16} /> 100
                </span>
              </a>
              <a
                href="tel:1091"
                className="flex items-center justify-between bg-[#071426] hover:border-emerald-400 border border-gray-700 px-4 py-3 rounded-xl"
              >
                <span className="font-medium">Women Helpline</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <PhoneCall size={16} /> 1091
                </span>
              </a>
            </div>

            {startCoordinates && (
              <div className="bg-[#071426] border border-gray-700 rounded-xl p-3 text-xs text-gray-300 mb-4">
                <span className="text-gray-400 block mb-1">
                  Start Coordinates:
                </span>
                {startCoordinates[0].toFixed(5)}, {startCoordinates[1].toFixed(5)}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowEmergencyModal(false)}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2.5 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;