
import heroHealthcare from "../../assets/hero-healthcare.webp";

function HeroSection() {
  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-teal-700 text-white"
    >
      {/* DESKTOP HERO IMAGE */}
      <div
        className="
          absolute
          inset-y-0
          right-0
          hidden
          w-[52%]
          overflow-hidden
          rounded-l-[50%]
          lg:block
        "
      >
        <img
          src={heroHealthcare}
          alt="Healthcare professional providing compassionate care to an elderly patient at home"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* HERO CONTENT */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="max-w-xl">
          <p className="text-teal-200 font-semibold tracking-wider text-sm md:text-base mb-5">
            HOME HEALTHCARE SERVICES ACROSS INDIA
          </p>

          <h1 className="text-4xl sm:text-5xl xl:text-[58px] font-bold leading-[1.15] mb-6">
            Compassionate Healthcare Services at Your Doorstep
          </h1>

          <p className="text-lg md:text-xl text-teal-50 leading-relaxed mb-8 max-w-xl">
            Explore home nursing and healthcare support services
            designed around your family's needs, with service
            coverage across India.
          </p>

          <div className="flex flex-wrap gap-4">
            <a
              href="#services"
              className="inline-flex items-center justify-center bg-white text-teal-800 font-semibold px-7 py-3.5 rounded-lg hover:bg-teal-50 transition duration-300"
            >
              Discover Our Services
            </a>

            <a
              href="#booking"
              className="inline-flex items-center justify-center bg-teal-950/50 text-white font-semibold px-7 py-3.5 rounded-lg hover:bg-teal-950 transition duration-300 border border-teal-400/50"
            >
              Book a Service
            </a>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-3 mt-9 text-sm text-teal-100">
            <span>✓ Compassionate Care</span>
            <span>✓ Home Healthcare</span>
            <span>✓ Nationwide Coverage</span>
          </div>
        </div>
      </div>

      {/* MOBILE HERO IMAGE */}
      <div
        className="
          relative
          left-1/2
          mt-2
          w-screen
          -translate-x-1/2
          overflow-hidden
          rounded-t-[50%]
          lg:hidden
        "
      >
        <img
          src={heroHealthcare}
          alt="Healthcare professional providing compassionate care at home"
          className="
            h-[300px]
            sm:h-[400px]
            w-full
            object-cover
            object-center
          "
        />
      </div>
    </section>
  );
}

export default HeroSection;
