
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Navigation,
  MapPin,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Basic password strength estimate
  const passwordChecks = [
    password.length >= 8,
    password.length >= 12,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];

  const strength = passwordChecks.filter(Boolean).length;

  const strengthLabel =
    password.length < 8
      ? "Too short"
      : strength <= 2
        ? "Basic"
        : strength <= 4
          ? "Moderate"
          : "Higher";

  const strengthColor =
    password.length < 8 || strength <= 2
      ? "bg-red-400"
      : strength <= 4
        ? "bg-amber-400"
        : "bg-emerald-400";

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setErrorMessage("");
    setSuccessMessage("");

    if (!name.trim() || !email.trim()) {
      setErrorMessage("Please enter your name and email address.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });

      setSuccessMessage(
        response.data.message || "Registration successful!"
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);

    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Registration failed. Please try again."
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
      title: "Emergency Contact Management",
      description: "Connect verified contacts for Telegram test alerts.",
    },
  ];

  const fieldClass =
    "flex items-center gap-3 rounded-xl border border-white/10 bg-[#080f1c] px-4 transition focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/10";

  const inputClass =
    "min-w-0 w-full bg-transparent py-3.5 text-base text-white outline-none placeholder:text-slate-600";

  const labelClass =
    "mb-2 block text-sm font-medium text-slate-300";

  const toggleClass =
    "shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-400";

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

        {/* Branding Content */}
        <div className="relative my-12 max-w-lg">

          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck size={16} />
            Start Your Journey
          </div>

          <h1 className="text-4xl font-black leading-tight xl:text-5xl">
            Your journey starts
            <span className="mt-2 block text-emerald-400">
              with awareness.
            </span>
          </h1>

          <p className="mt-6 text-base leading-8 text-slate-400 xl:text-lg">
            Join SafeRoute AI and access intelligent
            route planning, location-based information
            and personal safety tools.
          </p>

          {/* Decorative Route Illustration */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-emerald-400/10 bg-[#080f1c]/60 p-4">

            <svg
              viewBox="0 0 400 150"
              className="h-auto w-full"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="register-grid"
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
                fill="url(#register-grid)"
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

      {/* Right Registration Section */}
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

          {/* Registration Card */}
          <div className="rounded-3xl border border-white/10 bg-[#101c2d]/60 p-5 shadow-2xl sm:p-8">

            <div className="mb-7">

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                <User size={25} />
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Get Started
              </p>

              <h2 className="text-3xl font-bold tracking-tight">
                Create an account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Enter your details to begin your SafeRoute AI journey.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-busy={loading}
            >

              {/* Full Name */}
              <div>
                <label htmlFor="register-name" className={labelClass}>
                  Full Name
                </label>

                <div className={fieldClass}>
                  <User size={19} className="shrink-0 text-slate-500" />

                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    disabled={loading}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="register-email" className={labelClass}>
                  Email Address
                </label>

                <div className={fieldClass}>
                  <Mail size={19} className="shrink-0 text-slate-500" />

                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={loading}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="register-password" className={labelClass}>
                  Password
                </label>

                <div className={fieldClass}>
                  <Lock size={19} className="shrink-0 text-slate-500" />

                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    disabled={loading}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    aria-describedby="password-hint"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className={toggleClass}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <div className="mt-3">

                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">
                        Password strength estimate
                      </span>

                      <span className="text-xs font-semibold text-slate-300">
                        {strengthLabel}
                      </span>
                    </div>

                    <div
                      className="flex gap-1.5"
                      aria-hidden="true"
                    >
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${
                            strength >= level
                              ? strengthColor
                              : "bg-white/10"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <p
                  id="password-hint"
                  className="mt-2 text-xs leading-5 text-slate-500"
                >
                  At least 8 characters. Prefer a long, unique password
                  or a password-manager-generated password.
                </p>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className={labelClass}
                >
                  Confirm Password
                </label>

                <div className={fieldClass}>
                  <Lock size={19} className="shrink-0 text-slate-500" />

                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    aria-invalid={
                      confirmPassword.length > 0 && !passwordsMatch
                    }
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirmation password"
                        : "Show confirmation password"
                    }
                    aria-pressed={showConfirmPassword}
                    className={toggleClass}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {/* Password Match Feedback */}
                {confirmPassword.length > 0 && (
                  <div
                    aria-live="polite"
                    className={`mt-2 flex items-center gap-2 text-xs ${
                      passwordsMatch
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {passwordsMatch ? (
                      <>
                        <CheckCircle2 size={15} />
                        Passwords match
                      </>
                    ) : (
                      <>
                        <AlertCircle size={15} />
                        Passwords do not match
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Error Feedback */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300"
                >
                  <AlertCircle size={19} className="shrink-0" />

                  <p className="break-words">
                    {errorMessage}
                  </p>
                </div>
              )}

              {/* Success Feedback */}
              {successMessage && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-4"
                >
                  <div className="flex items-start gap-3 text-sm text-emerald-300">
                    <CheckCircle2 size={20} className="shrink-0" />

                    <div>
                      <p className="font-semibold">
                        {successMessage}
                      </p>

                      <p className="mt-2 text-xs leading-5 text-slate-300">
                        Your account is ready. You can now sign in.
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/login"
                    className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-400 px-4 py-3 text-sm font-bold text-[#080f1c] transition hover:bg-emerald-300"
                  >
                    Continue to Sign In
                    <ArrowRight size={17} />
                  </Link>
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
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            {/* Login Link */}
            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />

              <span className="text-[10px] font-medium tracking-wider text-slate-500">
                ALREADY REGISTERED?
              </span>

              <div className="h-px flex-1 bg-white/10" />
            </div>

            <Link
              to="/login"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3.5 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-400/10"
            >
              Sign In to Your Account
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

export default Register;
