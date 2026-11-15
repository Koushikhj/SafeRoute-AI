
import Navbar from "../components/Navbar"
import {
  ShieldCheck,
  MapPin,
  Navigation,
  Route,
  CloudSun,
  Siren
} from "lucide-react"
import { Link } from "react-router-dom"

function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <Navbar />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center">

        {/* Left Content */}
        <div>
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-full mb-6">
            <ShieldCheck size={18} />
            <span className="text-sm">Travel Smarter. Travel Safer.</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight">
            Your Journey,
            <span className="text-emerald-400"> Your Safety.</span>
          </h1>

          <p className="text-slate-400 text-lg mt-6 leading-relaxed">
            Plan smarter journeys with intelligent route insights,
            real-time weather information and community safety updates.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              to="/register"
              className="bg-emerald-500 hover:bg-emerald-600 px-7 py-3 rounded-lg font-semibold"
            >
              Get Started
            </Link>

            <Link
              to="/login"
              className="border border-slate-600 hover:border-emerald-400 px-7 py-3 rounded-lg"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Right Visual */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

          <div className="flex items-center gap-3 mb-8">
            <MapPin className="text-emerald-400" size={28} />
            <div>
              <h2 className="font-bold text-xl">Smart Route Planning</h2>
              <p className="text-slate-400 text-sm">
                Plan with safety in mind
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-slate-400 text-sm">Starting Point</p>
              <p className="font-semibold mt-1">Your Current Location</p>
            </div>

            <div className="flex justify-center">
              <Navigation className="text-emerald-400" size={25} />
            </div>

            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-slate-400 text-sm">Destination</p>
              <p className="font-semibold mt-1">Choose Your Destination</p>
            </div>
          </div>

          <div className="mt-8 bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl">
            <p className="text-emerald-400 font-semibold">
              <ShieldCheck size={18} className="inline mr-2" />
              Safety-focused travel
            </p>
            <p className="text-slate-400 text-sm mt-2">
              Intelligent travel assistance in one platform.
            </p>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">

        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">
            Why Choose <span className="text-emerald-400">SafeRoute AI?</span>
          </h2>

          <p className="text-slate-400 mt-4">
            Everything you need for a smarter and safer journey.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Feature 1 */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-emerald-500 transition">
            <Route size={32} className="text-emerald-400 mb-5" />
            <h3 className="text-xl font-bold mb-3">
              Smart Route Planning
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Explore route options and plan your journey with useful travel information.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-emerald-500 transition">
            <ShieldCheck size={32} className="text-emerald-400 mb-5" />
            <h3 className="text-xl font-bold mb-3">
              Safety Analysis
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              View safety information to make more informed travel decisions.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-emerald-500 transition">
            <CloudSun size={32} className="text-emerald-400 mb-5" />
            <h3 className="text-xl font-bold mb-3">
              Weather Updates
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Stay informed about weather conditions during your journey.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl hover:border-emerald-500 transition">
            <Siren size={32} className="text-emerald-400 mb-5" />
            <h3 className="text-xl font-bold mb-3">
              Emergency Assistance
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Access emergency support features when you need assistance.
            </p>
          </div>

        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">

        {/* Section Heading */}
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold">
            How <span className="text-emerald-400">SafeRoute AI</span> Works
          </h2>

          <p className="text-slate-400 mt-4">
            Plan your journey in three simple steps.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8">

          {/* Step 1 */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center hover:border-emerald-500 transition">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
              <MapPin size={32} className="text-emerald-400" />
            </div>

            <span className="text-emerald-400 font-bold text-sm">
              STEP 01
            </span>

            <h3 className="text-xl font-bold mt-3 mb-4">
              Enter Your Journey
            </h3>

            <p className="text-slate-400 text-sm leading-relaxed">
              Enter your starting location and destination to begin planning your journey.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center hover:border-emerald-500 transition">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
              <Navigation size={32} className="text-emerald-400" />
            </div>

            <span className="text-emerald-400 font-bold text-sm">
              STEP 02
            </span>

            <h3 className="text-xl font-bold mt-3 mb-4">
              Explore Routes
            </h3>

            <p className="text-slate-400 text-sm leading-relaxed">
              Explore available route options and compare useful journey information.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center hover:border-emerald-500 transition">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
              <ShieldCheck size={32} className="text-emerald-400" />
            </div>

            <span className="text-emerald-400 font-bold text-sm">
              STEP 03
            </span>

            <h3 className="text-xl font-bold mt-3 mb-4">
              Review Route Safety
            </h3>

            <p className="text-slate-400 text-sm leading-relaxed">
              Review available safety information and make an informed travel decision.
            </p>
          </div>

        </div>
      </section>

      {/* Footer Section */}
      <footer className="bg-slate-900 border-t border-slate-800 mt-16">

        <div className="max-w-7xl mx-auto px-6 py-12">

          <div className="grid md:grid-cols-3 gap-10">

            {/* Logo and Description */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="text-emerald-400" size={30} />

                <h2 className="text-xl font-bold">
                  SafeRoute <span className="text-emerald-400">AI</span>
                </h2>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed">
                Making journeys smarter and safer through intelligent
                route insights and travel assistance.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-bold text-lg mb-4">
                Quick Links
              </h3>

              <div className="flex flex-col gap-3 text-slate-400 text-sm">
                <Link to="/" className="hover:text-emerald-400">
                  Home
                </Link>

                <Link to="/login" className="hover:text-emerald-400">
                  Login
                </Link>

                <Link to="/register" className="hover:text-emerald-400">
                  Register
                </Link>
              </div>
            </div>

            {/* Project Information */}
            <div>
              <h3 className="font-bold text-lg mb-4">
                About SafeRoute AI
              </h3>

              <p className="text-slate-400 text-sm leading-relaxed">
                A smart travel safety assistant designed to help
                users explore routes and review travel safety information.
              </p>
            </div>

          </div>

          {/* Copyright */}
          <div className="border-t border-slate-800 mt-10 pt-6 text-center">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} SafeRoute AI.
              All rights reserved.
            </p>
          </div>

        </div>
      </footer>


    </div>
  )
}

export default Home
