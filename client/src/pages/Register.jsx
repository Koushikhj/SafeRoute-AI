import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      // TODO (Backend Integration): Replace this mock delay with your registration API call
      // const res = await axios.post("/api/auth/register", { name: fullName, email, password });
      // localStorage.setItem("token", res.data.token);

      await new Promise((resolve) => setTimeout(resolve, 600));
      localStorage.setItem(
        "saferoute_user",
        JSON.stringify({ name: fullName, email })
      );

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#071426] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-[#10243A] p-8 rounded-2xl border border-gray-700 shadow-xl">
        {/* Logo */}
        <div className="flex justify-center items-center gap-2 mb-6">
          <ShieldCheck className="text-emerald-400" size={35} />
          <h1 className="text-2xl font-bold text-white">
            SafeRoute <span className="text-emerald-400">AI</span>
          </h1>
        </div>

        {/* Heading */}
        <h2 className="text-3xl font-bold text-white text-center">
          Create Account
        </h2>

        <p className="text-gray-400 text-center mt-2 mb-8">
          Join SafeRoute AI for a safer journey.
        </p>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm px-4 py-3 rounded-lg mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-gray-300 mb-2">
              Full Name
            </label>
            <div className="flex items-center gap-3 bg-[#071426] border border-gray-600 focus-within:border-emerald-400 rounded-lg px-3">
              <User className="text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-transparent py-3 text-white outline-none"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-300 mb-2">
              Email Address
            </label>
            <div className="flex items-center gap-3 bg-[#071426] border border-gray-600 focus-within:border-emerald-400 rounded-lg px-3">
              <Mail className="text-gray-400" size={20} />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent py-3 text-white outline-none"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-300 mb-2">
              Password
            </label>
            <div className="flex items-center gap-3 bg-[#071426] border border-gray-600 focus-within:border-emerald-400 rounded-lg px-3">
              <Lock className="text-gray-400" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent py-3 text-white outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-gray-300 mb-2">
              Confirm Password
            </label>
            <div className="flex items-center gap-3 bg-[#071426] border border-gray-600 focus-within:border-emerald-400 rounded-lg px-3">
              <Lock className="text-gray-400" size={20} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-transparent py-3 text-white outline-none"
                required
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="text-gray-400 hover:text-white"
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Create Account Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* Login Link */}
        <p className="text-gray-400 text-center mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-emerald-400 hover:underline"
          >
            Login
          </Link>
        </p>

        {/* Home Link */}
        <p className="text-center mt-4">
          <Link to="/" className="text-gray-400 hover:text-emerald-400">
            Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;