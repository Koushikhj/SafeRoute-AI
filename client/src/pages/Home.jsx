
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  MapPin,
  Navigation,
  AlertTriangle,
  Users,
  ArrowRight,
  Menu,
  X,
  Route,
  CloudSun,
  Siren,
  Building2,
  CheckCircle2,
  ChevronRight,
  Activity,
  Map,
  Info,
} from "lucide-react";

const features = [
  {
    icon: Route,
    title: "Intelligent Route Planning",
    description:
      "Explore alternative routes and compare distance, duration and estimated safety scores.",
    color: "text-emerald-400 bg-emerald-400/10",
  },
  {
    icon: Siren,
    title: "Emergency SOS",
    description:
      "Share your GPS location with verified emergency contacts through Telegram test alerts.",
    color: "text-red-400 bg-red-400/10",
  },
  {
    icon: AlertTriangle,
    title: "Nearby Incidents",
    description:
      "Report road hazards and explore incidents submitted by other travellers near your location.",
    color: "text-amber-400 bg-amber-400/10",
  },
  {
    icon: CloudSun,
    title: "Live Weather",
    description:
      "Access current weather conditions and prepare for your journey using location-based information.",
    color: "text-sky-400 bg-sky-400/10",
  },
  {
    icon: Building2,
    title: "Nearby Help Centres",
    description:
      "Discover mapped hospitals, police stations and other help centres around your location.",
    color: "text-purple-400 bg-purple-400/10",
  },
  {
    icon: Users,
    title: "Emergency Contacts",
    description:
      "Manage trusted contacts and securely connect them to Telegram alerts through invitation links.",
    color: "text-pink-400 bg-pink-400/10",
  },
];

const steps = [
  {
    number: "01",
    icon: MapPin,
    title: "Choose Your Destination",
    description:
      "Select your starting point and destination using the interactive map.",
  },
  {
    number: "02",
    icon: Route,
    title: "Compare Your Routes",
    description:
      "Review alternative routes, estimated safety scores and journey information.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Travel With Awareness",
    description:
      "Stay informed about nearby incidents, weather and available safety tools.",
  },
];

function Brand() {
  return (
    <Link to="/" className="flex w-fit items-center gap-3">
      <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-2.5 text-emerald-400">
        <ShieldCheck size={26} />
      </div>

      <span className="text-xl font-bold tracking-tight">
        SafeRoute<span className="text-emerald-400">AI</span>
      </span>
    </Link>
  );
}

function FeatureCard({ icon: Icon, title, description, color }) {
  return (
    <article className="group rounded-2xl border border-white/10 bg-[#101c2d]/70 p-6 transition duration-300 hover:border-emerald-400/30 hover:bg-[#142236]">

      <div className={`mb-6 flex h-13 w-13 items-center justify-center rounded-xl ${color}`}>
        <Icon size={25} />
      </div>

      <h3 className="mb-3 text-lg font-bold text-white">
        {title}
      </h3>

      <p className="text-sm leading-7 text-slate-400">
        {description}
      </p>

      <div className="mt-6 flex items-center gap-2 text-xs font-medium text-emerald-400">
        Available in dashboard
        <ChevronRight
          size={15}
          className="transition group-hover:translate-x-1"
        />
      </div>
    </article>
  );
}

function RoutePreview() {
  return (
    <div className="min-w-0 rounded-3xl border border-white/10 bg-[#101c2d] p-4 shadow-2xl shadow-emerald-950/30 sm:p-6">

      {/* Preview Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-emerald-400">
            Illustrative Preview
          </p>

          <h2 className="mt-2 text-xl font-bold">
            Intelligent Route Analysis
          </h2>
        </div>

        <div className="shrink-0 rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
          <Navigation size={23} />
        </div>
      </div>

      {/* Illustrative Map */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b1727]">

        <svg
          viewBox="0 0 480 320"
          className="h-auto w-full"
          role="img"
          aria-label="Illustration of two alternative routes between a starting point and destination"
        >
          <defs>
            <pattern
              id="home-map-grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M40 0 H0 V40"
                fill="none"
                stroke="#24364b"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="480" height="320" fill="#0b1727" />
          <rect width="480" height="320" fill="url(#home-map-grid)" />

          {/* Map Blocks */}
          <g fill="#14283a" stroke="#1e354a" strokeWidth="1">
            <rect x="20" y="20" width="95" height="65" rx="8" />
            <rect x="145" y="20" width="100" height="65" rx="8" />
            <rect x="280" y="20" width="65" height="65" rx="8" />
            <rect x="380" y="20" width="80" height="65" rx="8" />

            <rect x="20" y="115" width="95" height="65" rx="8" />
            <rect x="145" y="115" width="100" height="65" rx="8" />
            <rect x="280" y="115" width="65" height="65" rx="8" />
            <rect x="380" y="115" width="80" height="65" rx="8" />

            <rect x="20" y="215" width="95" height="85" rx="8" />
            <rect x="145" y="215" width="100" height="85" rx="8" />
            <rect x="280" y="215" width="65" height="85" rx="8" />
            <rect x="380" y="215" width="80" height="85" rx="8" />
          </g>

          {/* Roads */}
          <g
            fill="none"
            stroke="#334155"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="M0 100 H480" />
            <path d="M0 198 H480" />
            <path d="M130 0 V320" />
            <path d="M263 0 V320" />
            <path d="M363 0 V320" />
          </g>

          {/* Alternative Route */}
          <path
            d="M65 260 H130 V198 H363 V60 H420"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="5"
            strokeDasharray="9 7"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
          />

          {/* Highlighted Route */}
          <path
            d="M65 260 H130 V100 H263 V60 H420"
            fill="none"
            stroke="#34d399"
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.12"
          />

          <path
            d="M65 260 H130 V100 H263 V60 H420"
            fill="none"
            stroke="#34d399"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Starting Point */}
          <circle cx="65" cy="260" r="19" fill="#34d399" opacity="0.15" />
          <circle cx="65" cy="260" r="9" fill="#34d399" />
          <circle cx="65" cy="260" r="4" fill="#ffffff" />

          {/* Destination */}
          <circle cx="420" cy="60" r="19" fill="#60a5fa" opacity="0.15" />
          <circle cx="420" cy="60" r="9" fill="#60a5fa" />
          <circle cx="420" cy="60" r="4" fill="#ffffff" />

          {/* Illustrative Incident */}
          <circle cx="315" cy="198" r="20" fill="#ef4444" opacity="0.12" />
          <circle cx="315" cy="198" r="12" fill="#ef4444" opacity="0.2" />

          <path
            d="M315 187 L326 207 H304 Z"
            fill="#f87171"
          />

          <path
            d="M315 193 V199"
            stroke="#0b1727"
            strokeWidth="2"
            strokeLinecap="round"
          />

          <circle cx="315" cy="203" r="1.3" fill="#0b1727" />

          {/* Map Labels */}
          <g fontSize="11" fontWeight="600" fill="#cbd5e1">
            <text x="22" y="292">START</text>
            <text x="376" y="36">DESTINATION</text>
            <text x="286" y="230">Incident</text>
          </g>
        </svg>

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-lg border border-white/10 bg-[#080f1c]/90 px-3 py-2 text-[10px] text-slate-300">
          <Map size={14} className="text-emerald-400" />
          Sample Map
        </div>
      </div>

      {/* Route Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-6 rounded-full bg-emerald-400" />
          Highlighted route
        </div>

        <div className="flex items-center gap-2">
          <span className="h-1.5 w-6 rounded-full bg-amber-400" />
          Alternative route
        </div>
      </div>

      {/* Example Route Comparison */}
      <div className="mt-5 grid grid-cols-2 gap-3">

        <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <ShieldCheck size={16} />
            Sample Route A
          </div>

          <p className="mt-3 text-2xl font-bold text-emerald-400">
            86<span className="text-xs text-slate-500">/100</span>
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Example safety score
          </p>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[86%] rounded-full bg-emerald-400" />
          </div>

          <p className="mt-3 text-xs text-slate-300">
            8.4 km | 24 min
          </p>
        </div>

        <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 sm:p-4">
          <div className="flex items-center gap-2 text-xs text-amber-400">
            <Route size={16} />
            Sample Route B
          </div>

          <p className="mt-3 text-2xl font-bold text-amber-400">
            64<span className="text-xs text-slate-500">/100</span>
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Example safety score
          </p>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[64%] rounded-full bg-amber-400" />
          </div>

          <p className="mt-3 text-xs text-slate-300">
            7.2 km | 20 min
          </p>
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-500">
        Illustrative data only. Actual routes and estimated safety
        scores are calculated in the dashboard. Scores do not
        guarantee travel safety.
      </p>
    </div>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const navLinkClass =
    "text-sm font-medium text-slate-300 transition hover:text-emerald-400";

  return (
    <div className="min-h-screen bg-[#080f1c] text-white">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#080f1c]/95 backdrop-blur-xl">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">

          <Brand />

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-7 md:flex">

            <a href="#features" className={navLinkClass}>
              Features
            </a>

            <a href="#how-it-works" className={navLinkClass}>
              How It Works
            </a>

            <a href="#about" className={navLinkClass}>
              About
            </a>

            <Link to="/login" className={navLinkClass}>
              Sign In
            </Link>

            <Link
              to="/register"
              className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-[#080f1c] transition hover:bg-emerald-300"
            >
              Get Started
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="rounded-xl border border-white/10 p-2.5 text-emerald-400 md:hidden"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="space-y-2 border-t border-white/10 bg-[#0b1727] px-4 py-4 md:hidden"
          >
            <a
              href="#features"
              onClick={closeMenu}
              className="block rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              onClick={closeMenu}
              className="block rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
            >
              How It Works
            </a>

            <a
              href="#about"
              onClick={closeMenu}
              className="block rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
            >
              About
            </a>

            <Link
              to="/login"
              onClick={closeMenu}
              className="block rounded-lg border border-white/10 px-4 py-3 text-center text-sm font-semibold"
            >
              Sign In
            </Link>

            <Link
              to="/register"
              onClick={closeMenu}
              className="block rounded-lg bg-emerald-400 px-4 py-3 text-center text-sm font-bold text-[#080f1c]"
            >
              Get Started
            </Link>
          </div>
        )}
      </nav>

      <main>

        {/* Hero Section */}
        <section className="relative overflow-hidden">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 top-20 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">

            <div className="min-w-0">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-300 sm:text-sm">
                <ShieldCheck size={17} />
                Intelligent Journey Safety Platform
              </div>

              <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl xl:text-7xl">
                Travel Smarter.
                <span className="mt-2 block bg-gradient-to-r from-emerald-300 to-teal-500 bg-clip-text text-transparent">
                  Stay Safer.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
                Make informed travel decisions with intelligent route
                assessments, nearby incident awareness, live weather
                and personal safety tools — all in one platform.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-400 px-7 py-4 font-bold text-[#080f1c] shadow-lg shadow-emerald-500/10 transition hover:bg-emerald-300"
                >
                  Start Your Journey
                  <ArrowRight size={20} />
                </Link>

                <a
                  href="#features"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-7 py-4 font-semibold transition hover:bg-white/5"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs text-slate-400 sm:text-sm">

                {[
                  "Location Aware",
                  "Route Assessment",
                  "Safety Focused",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-emerald-400" />
                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-400/15 bg-amber-400/5 p-4">

                <Info size={19} className="mt-0.5 shrink-0 text-amber-400" />

                <p className="text-xs leading-6 text-slate-400">
                  <span className="font-semibold text-amber-300">
                    Development preview:
                  </span>{" "}
                  SOS notifications currently operate in test mode.
                  SafeRoute AI is not a replacement for emergency services.
                </p>
              </div>
            </div>

            <RoutePreview />
          </div>
        </section>

        {/* Technology Highlights */}
        <section className="border-y border-white/5 bg-[#0b1422]">

          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-7 sm:px-6 lg:grid-cols-4">

            {[
              { icon: Map, title: "OpenStreetMap", subtitle: "Interactive mapping" },
              { icon: Navigation, title: "OSRM", subtitle: "Route planning" },
              { icon: CloudSun, title: "Open-Meteo", subtitle: "Weather information" },
              { icon: Activity, title: "Telegram", subtitle: "Test alert delivery" },
            ].map(({ icon: Icon, title, subtitle }) => (
              <div
                key={title}
                className="flex flex-col items-center gap-2 rounded-xl p-3 text-center sm:flex-row sm:text-left"
              >
                <Icon size={25} className="shrink-0 text-emerald-400" />

                <div>
                  <p className="text-sm font-bold text-slate-200">
                    {title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="scroll-mt-24 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">

            <div className="mx-auto mb-12 max-w-2xl text-center">

              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
                Powerful Features
              </p>

              <h2 className="text-3xl font-black tracking-tight sm:text-5xl">
                Safety tools for
                <span className="block text-emerald-400">
                  every journey.
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
                Explore tools designed to help you plan ahead,
                stay informed and manage your personal safety.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-white/5 bg-[#0b1422] py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">

            <div className="mx-auto mb-12 max-w-2xl text-center">

              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
                Simple Process
              </p>

              <h2 className="text-3xl font-black sm:text-5xl">
                How SafeRoute AI works
              </h2>

              <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
                Start planning your journey in three simple steps.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">

              {steps.map(({ number, icon: Icon, title, description }) => (
                <article
                  key={number}
                  className="relative rounded-2xl border border-white/10 bg-[#101c2d] p-6 sm:p-8"
                >
                  <span
                    aria-hidden="true"
                    className="absolute right-6 top-4 text-6xl font-black text-white/[0.05]"
                  >
                    {number}
                  </span>

                  <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                    <Icon size={27} />
                  </div>

                  <p className="mb-2 text-xs font-bold tracking-widest text-emerald-400">
                    STEP {number}
                  </p>

                  <h3 className="text-xl font-bold">
                    {title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          className="scroll-mt-24 py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">

            <div>

              <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
                About SafeRoute AI
              </p>

              <h2 className="text-3xl font-black leading-tight sm:text-5xl">
                Every journey deserves
                <span className="block text-emerald-400">
                  informed decisions.
                </span>
              </h2>

              <p className="mt-6 text-sm leading-8 text-slate-400 sm:text-base">
                SafeRoute AI combines route planning, location-based
                information, weather conditions and emergency contact
                management into a single journey safety platform.
              </p>

              <p className="mt-4 text-sm leading-8 text-slate-400 sm:text-base">
                Our goal is to help travellers understand potential
                risks and make more informed decisions before and
                during their journeys.
              </p>

              <Link
                to="/register"
                className="mt-7 inline-flex items-center gap-3 font-semibold text-emerald-400 transition hover:text-emerald-300"
              >
                Explore the platform
                <ArrowRight size={19} />
              </Link>
            </div>

            {/* Safety Transparency */}
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#101c2d] to-[#0b1727] p-6 sm:p-8">

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                <ShieldCheck size={29} />
              </div>

              <h3 className="text-2xl font-bold">
                Built for Safety Awareness
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                Know what the platform can do and understand
                its current limitations.
              </p>

              <div className="mt-6 space-y-5">

                {[
                  "Route safety scores are estimates, not guarantees.",
                  "Incident information may be incomplete or outdated.",
                  "Mapped help centres may not be currently operational.",
                  "Telegram SOS alerts require verified recipient consent.",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-emerald-400"
                    />

                    <p className="text-sm leading-6 text-slate-300">
                      {item}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">

                <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
                  <AlertTriangle size={18} />
                  SOS Test Mode
                </div>

                <p className="mt-2 text-xs leading-6 text-slate-400">
                  Test alerts are not monitored emergency requests.
                  In a real emergency, contact the appropriate
                  local emergency services directly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final Call To Action */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-24">

          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#102b2a] via-[#101c2d] to-[#080f1c] px-6 py-14 text-center sm:px-12 sm:py-20">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-[100px]"
            />

            <div className="relative">

              <ShieldCheck
                size={45}
                className="mx-auto mb-6 text-emerald-400"
              />

              <h2 className="text-3xl font-black sm:text-5xl">
                Ready to plan your next journey?
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Create your SafeRoute AI account and explore
                intelligent journey planning and safety awareness tools.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-7 py-4 font-bold text-[#080f1c] transition hover:bg-emerald-300"
                >
                  Create Your Account
                  <ArrowRight size={19} />
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/15 px-7 py-4 font-semibold transition hover:bg-white/5"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Professional Footer */}
      <footer className="border-t border-white/10 bg-[#060c16]">

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">

          <div>
            <Brand />

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-500">
              Intelligent journey planning and personal safety
              awareness tools for more informed travel decisions.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold text-slate-200">
              Platform
            </h3>

            <div className="flex flex-col items-start gap-3 text-sm text-slate-400">

              <a href="#features" className="hover:text-emerald-400">
                Features
              </a>

              <a href="#how-it-works" className="hover:text-emerald-400">
                How It Works
              </a>

              <a href="#about" className="hover:text-emerald-400">
                About Us
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold text-slate-200">
              Your Account
            </h3>

            <div className="flex flex-col items-start gap-3 text-sm text-slate-400">

              <Link to="/login" className="hover:text-emerald-400">
                Sign In
              </Link>

              <Link to="/register" className="hover:text-emerald-400">
                Create Account
              </Link>

              <Link to="/dashboard" className="hover:text-emerald-400">
                Dashboard
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5">

          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center text-xs text-slate-500 sm:px-6 md:flex-row">

            <p>
              &copy; {new Date().getFullYear()} SafeRoute AI.
              All rights reserved.
            </p>

            <p className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-emerald-400" />
              Built with safety in mind.
            </p>

            <p>Academic Capstone Project</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
