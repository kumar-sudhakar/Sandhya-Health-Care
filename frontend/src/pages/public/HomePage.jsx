
import { useEffect, useState } from "react";

import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import API from "../../services/api";

function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await API.get("/api/services");
        setServices(response.data.services || []);
      } catch (error) {
        console.error("Failed to fetch services:", error);
        setError("Unable to load services. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar />

      {/* HERO SECTION */}
      <section
        id="home"
        className="bg-gradient-to-r from-teal-800 to-teal-600 text-white"
      >
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-2xl">
            <p className="text-teal-200 font-semibold mb-4">
              HOME HEALTHCARE SERVICES ACROSS INDIA
            </p>

            <h2 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              Compassionate Healthcare Services at Your Doorstep
            </h2>

            <p className="text-lg text-teal-50 mb-8 leading-relaxed">
              Explore home nursing and healthcare support services designed
              around your family's needs, with service coverage across India.
            </p>

            <a
              href="#services"
              className="inline-block bg-white text-teal-800 font-semibold px-7 py-3 rounded-lg hover:bg-teal-50 transition"
            >
              Discover Our Services
            </a>
          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-teal-600 font-semibold mb-2">
            WHAT WE OFFER
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-slate-800">
            Our Healthcare Services
          </h2>

          <p className="text-slate-500 mt-4 max-w-2xl mx-auto">
            Explore the healthcare services available through Sandhya Health
            Care Private Limited, serving customers across India.
          </p>
        </div>

        {loading && (
          <p className="text-center text-slate-500">
            Loading services...
          </p>
        )}

        {error && (
          <p className="text-center text-red-600">{error}</p>
        )}

        {!loading && !error && services.length === 0 && (
          <p className="text-center text-slate-500">
            No services are currently available.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <article
              key={service._id}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition duration-300"
            >
              {service.image ? (
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="h-48 bg-teal-50 flex items-center justify-center">
                  <span className="text-teal-700 text-lg font-semibold">
                    Healthcare Service
                  </span>
                </div>
              )}

              <div className="p-6">
                <span className="inline-block bg-teal-50 text-teal-700 text-xs font-semibold px-3 py-1 rounded-full mb-4">
                  {service.category}
                </span>

                <h3 className="text-xl font-bold mb-3">
                  {service.name}
                </h3>

                <p className="text-slate-500 leading-relaxed">
                  {service.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-teal-600 font-semibold mb-3">
            ABOUT US
          </p>

          <h2 className="text-3xl font-bold mb-6">
            Supporting Your Healthcare Needs at Home
          </h2>

          <p className="text-slate-500 leading-relaxed max-w-3xl mx-auto">
            Sandhya Health Care Private Limited aims to make home healthcare
            services easier to access for families across India. We are
            committed to providing compassionate healthcare support and
            helping families find services suited to their requirements.
          </p>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="bg-teal-800 text-white py-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Need Healthcare Support at Home?
          </h2>

          <p className="text-teal-100 mb-8">
            Contact our team to discuss your healthcare requirements
            and service availability in your location.
          </p>

          <a
            href="#services"
            className="inline-block bg-white text-teal-800 font-semibold px-7 py-3 rounded-lg hover:bg-teal-50 transition"
          >
            View Our Services
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default HomePage;
