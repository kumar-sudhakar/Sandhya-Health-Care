function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* COMPANY INFORMATION */}
          <div>
            <a href="#home" className="inline-block mb-5">
              <h2 className="text-xl font-bold text-white tracking-wide">
                SANDHYA HEALTH CARE
              </h2>
              <p className="text-xs text-teal-400 tracking-[0.25em] mt-1">
                PRIVATE LIMITED
              </p>
            </a>

            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              Compassionate Healthcare Services at Your Doorstep.
              Supporting families with accessible home healthcare
              services across India.
            </p>

            <p className="text-sm text-teal-400 font-medium">
              Your Health, Our Priority.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-5">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="#home"
                  className="hover:text-teal-400 transition"
                >
                  Home
                </a>
              </li>

              <li>
                <a
                  href="#about"
                  className="hover:text-teal-400 transition"
                >
                  About Us
                </a>
              </li>

              <li>
                <a
                  href="#services"
                  className="hover:text-teal-400 transition"
                >
                  Our Services
                </a>
              </li>

              <li>
                <a
                  href="#booking"
                  className="hover:text-teal-400 transition"
                >
                  Book a Service
                </a>
              </li>

              <li>
                <a
                  href="#contact"
                  className="hover:text-teal-400 transition"
                >
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* HEALTHCARE SERVICES */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-5">
              Our Services
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="#services"
                  className="hover:text-teal-400 transition"
                >
                  Home Healthcare
                </a>
              </li>

              <li>
                <a
                  href="#services"
                  className="hover:text-teal-400 transition"
                >
                  Nursing Care
                </a>
              </li>

              <li>
                <a
                  href="#services"
                  className="hover:text-teal-400 transition"
                >
                  Patient Care Support
                </a>
              </li>

              <li>
                <a
                  href="#services"
                  className="hover:text-teal-400 transition"
                >
                  Explore All Services
                </a>
              </li>
            </ul>
          </div>

          {/* CONTACT AND SUPPORT */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-5">
              Contact & Support
            </h3>

            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              Need healthcare support at home? Get in touch with our
              team to discuss your requirements and service
              availability in your location.
            </p>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-600 text-white text-sm font-semibold px-5 py-3 rounded-lg transition duration-300"
            >
              Contact Our Team
              <span aria-hidden="true">→</span>
            </a>

            <p className="text-xs text-slate-500 mt-5">
              Providing Healthcare Services Across India
            </p>
          </div>
        </div>

        {/* BOTTOM FOOTER */}
        <div className="border-t border-slate-800 mt-12 pt-7">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">

            <p className="text-sm text-slate-400">
              © {currentYear} Sandhya Health Care Private Limited.
              All rights reserved.
            </p>

            <a
              href="#home"
              className="text-sm text-slate-400 hover:text-teal-400 transition"
            >
              Back to Top ↑
            </a>

          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
