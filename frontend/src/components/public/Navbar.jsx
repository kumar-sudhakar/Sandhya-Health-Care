
import { useState } from "react";
import { Menu, X } from "lucide-react";

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
        {/* COMPANY BRANDING */}
        <a href="#home" className="shrink-0">
          <h1 className="text-base sm:text-xl md:text-2xl font-bold text-teal-700 leading-tight tracking-tight">
            SANDHYA HEALTH CARE SERVICES
          </h1>

          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            PRIVATE LIMITED
          </p>

          <p className="text-xs text-slate-500">
            Care at Your Doorstep
          </p>
        </a>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden md:flex items-center gap-8">
          <a href="#home" className="hover:text-teal-600 transition">
            Home
          </a>

          <a href="#services" className="hover:text-teal-600 transition">
            Services
          </a>

          <a href="#about" className="hover:text-teal-600 transition">
            About
          </a>

          <a href="#contact" className="hover:text-teal-600 transition">
            Contact
          </a>
        </div>

        {/* DESKTOP BOOKING BUTTON */}
        <a
          href="#services"
          className="hidden md:inline-block bg-teal-600 text-white px-5 py-2.5 rounded-lg hover:bg-teal-700 transition"
        >
          Book a Service
        </a>

        {/* MOBILE MENU BUTTON */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-teal-700 p-2"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-5 space-y-5">
          <a
            href="#home"
            onClick={closeMenu}
            className="block hover:text-teal-600"
          >
            Home
          </a>

          <a
            href="#services"
            onClick={closeMenu}
            className="block hover:text-teal-600"
          >
            Services
          </a>

          <a
            href="#about"
            onClick={closeMenu}
            className="block hover:text-teal-600"
          >
            About
          </a>

          <a
            href="#contact"
            onClick={closeMenu}
            className="block hover:text-teal-600"
          >
            Contact
          </a>

          <a
            href="#services"
            onClick={closeMenu}
            className="block text-center bg-teal-600 text-white px-5 py-3 rounded-lg hover:bg-teal-700 transition"
          >
            Book a Service
          </a>
        </div>
      )}
    </header>
  );
}

export default Navbar;
