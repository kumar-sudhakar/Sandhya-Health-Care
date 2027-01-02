
function ServicesSection({
  services,
  loading,
  error,
  onSelectService,
}) {
  return (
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
        <p className="text-center text-red-600">
          {error}
        </p>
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

              <p className="text-slate-500 leading-relaxed mb-6">
                {service.description}
              </p>

              <a
                href="#booking"
                onClick={() => onSelectService(service._id)}
                className="inline-block bg-teal-700 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-teal-800 transition"
              >
                Book This Service
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ServicesSection;
