
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Navigation,
  MapPin,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("saferoute_token", token);
      localStorage.setItem("saferoute_user", JSON.stringify(user));

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Navigation,
      title: "Intelligent Route Planning",
      description: "Compare routes using safety assessments.",
    },
    {
      icon: MapPin,
      title: "Location-Based Awareness",
      description: "Explore nearby incidents and help centres.",
    },
    {
      icon: Users,
      title: "Emergency Contact Alerts",
      description: "Connect verified contacts for Telegram test alerts.",
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#080f1c] text-white">

      {/* Left Branding Section */}
      <aside className="relative hidden w-[48%] flex-col justify-between overflow-hidden border-r border-white/10 bg-gradient-to-br from-[#0b1727] via-[#102b2a] to-[#080f1c] p-10 lg:flex xl:p-14">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-blue-500/10 blur-[100px]"
        />

        {/* Brand Logo */}
        <Link to="/" className="relative flex w-fit items-center gap-3">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-emerald-400">
            <ShieldCheck size={28} />
          </div>

          <span className="text-2xl font-bold">
            SafeRoute<span className="text-emerald-400">AI</span>
          </span>
        </Link>

        {/* Main Branding Content */}
        <div className="relative my-12 max-w-lg">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck size={16} />
            Your Journey. Your Safety.
          </div>

          <h1 className="text-4xl font-black leading-tight xl:text-5xl">
            Travel smarter.
            <span className="mt-2 block text-emerald-400">
              Stay safer.
            </span>
          </h1>

          <p className="mt-6 text-base leading-8 text-slate-400 xl:text-lg">
            Your intelligent journey safety companion.
            Plan routes, stay informed and manage your
            personal safety tools from one place.
          </p>

          {/* Decorative Route Illustration */}
          <div className="relative mt-8 overflow-hidden rounded-2xl border border-emerald-400/10 bg-[#080f1c]/60 p-4">
            <svg
              viewBox="0 0 400 150"
              className="h-auto w-full"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="login-grid"
                  width="25"
                  height="25"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M25 0 H0 V25"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="0.5"
                  />
                </pattern>
              </defs>

              <rect
                width="400"
                height="150"
                fill="url(#login-grid)"
              />

              <path
                d="M30 120 L95 75 L160 100 L230 40 L310 65 L370 20"
                stroke="#34d399"
                strokeWidth="3"
                strokeDasharray="8 6"
                strokeLinecap="round"
                fill="none"
              />

              <circle cx="30" cy="120" r="12" fill="#34d399" opacity="0.15" />
              <circle cx="30" cy="120" r="6" fill="#34d399" />

              <circle cx="370" cy="20" r="12" fill="#60a5fa" opacity="0.15" />
              <circle cx="370" cy="20" r="6" fill="#60a5fa" />

              <path
                d="M200 35 L230 47 V78 Q230 105 200 120 Q170 105 170 78 V47 Z"
                fill="#103c36"
                stroke="#34d399"
                strokeWidth="2"
              />

              <path
                d="M185 77 L195 87 L216 64"
                stroke="#34d399"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Feature Highlights */}
          <div className="mt-8 space-y-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.025] p-4"
                >
                  <div className="shrink-0 rounded-xl bg-emerald-400/10 p-3 text-emerald-400">
                    <Icon size={21} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      {feature.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          &copy; {new Date().getFullYear()} SafeRoute AI.
          All rights reserved.
        </p>
      </aside>

      {/* Right Login Section */}
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-5 py-8 sm:px-10 lg:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <Link
            to="/"
            className="mb-8 flex w-fit items-center gap-3 lg:hidden"
          >
            <div className="rounded-xl bg-emerald-400/10 p-2.5 text-emerald-400">
              <ShieldCheck size={27} />
            </div>

            <span className="text-xl font-bold">
              SafeRoute<span className="text-emerald-400">AI</span>
            </span>
          </Link>

          {/* Back to Homepage */}
          <Link
            to="/"
            className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-emerald-400"
          >
            <ArrowLeft size={16} />
            Back to homepage
          </Link>

          {/* Login Card */}
          <div className="rounded-3xl border border-white/10 bg-[#101c2d]/60 p-5 shadow-2xl sm:p-8">

            <div className="mb-7">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                <ShieldCheck size={26} />
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Welcome Back
              </p>

              <h2 className="text-3xl font-bold tracking-tight">
                Sign in
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Enter your credentials to access your
                SafeRoute AI dashboard.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-busy={loading}
            >

              {/* Email Field */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080f1c] px-4 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/10">

                  <Mail
                    size={19}
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={loading}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-w-0 w-full bg-transparent py-4 text-base text-white outline-none placeholder:text-slate-600"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080f1c] px-4 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/10">

                  <Lock
                    size={19}
                    className="shrink-0 text-slate-500"
                  />

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="min-w-0 w-full bg-transparent py-4 text-base text-white outline-none placeholder:text-slate-600"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-400"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300"
                >
                  <AlertCircle size={19} className="shrink-0" />
                  <p className="break-words">{errorMessage}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-4 font-bold text-[#080f1c] shadow-lg shadow-emerald-500/10 transition hover:bg-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            {/* Registration Link */}
            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />

              <span className="text-[10px] font-medium tracking-wider text-slate-500">
                NEW TO SAFEROUTE?
              </span>

              <div className="h-px flex-1 bg-white/10" />
            </div>

            <Link
              to="/register"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3.5 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-400/10"
            >
              Create an Account
              <ArrowRight size={17} />
            </Link>
          </div>

          {/* Footer */}
          <p className="mt-7 text-center text-xs leading-6 text-slate-500">
            SafeRoute AI provides journey planning and safety
            assistance tools. SOS notifications currently operate
            in test mode.
          </p>

          <p className="mt-3 text-center text-xs text-slate-600 lg:hidden">
            &copy; {new Date().getFullYear()} SafeRoute AI
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
