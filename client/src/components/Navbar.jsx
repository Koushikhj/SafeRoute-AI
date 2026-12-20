
import { useState } from "react"
import { Link } from "react-router-dom"
import { ShieldCheck, Menu, X } from "lucide-react"

function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  const closeMenu = () => {
    setIsOpen(false)
  }

  return (
    <nav className="w-full bg-slate-950 border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
          <ShieldCheck size={30} className="text-emerald-400" />
          <span className="text-xl font-bold">
            SafeRoute <span className="text-emerald-400">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="hover:text-emerald-400 transition">
            Home
          </Link>

          <Link to="/login" className="hover:text-emerald-400 transition">
            Login
          </Link>

          <Link
            to="/register"
            className="bg-emerald-500 hover:bg-emerald-600 px-5 py-2 rounded-lg font-semibold transition"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-white"
          aria-label="Toggle navigation menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden px-6 pb-5 flex flex-col gap-4">
          <Link to="/" onClick={closeMenu} className="hover:text-emerald-400">
            Home
          </Link>

          <Link to="/login" onClick={closeMenu} className="hover:text-emerald-400">
            Login
          </Link>

          <Link
            to="/register"
            onClick={closeMenu}
            className="bg-emerald-500 hover:bg-emerald-600 px-5 py-2 rounded-lg font-semibold text-center"
          >
            Get Started
          </Link>
        </div>
      )}
    </nav>
  )
}

export default Navbar

