
import { useEffect, useState } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";
import { Menu, X } from "lucide-react";

import API from "./services/api";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";

// ========================================
// PUBLIC WEBSITE
// ========================================

function HomePage() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

            {/* NAVBAR */}
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <nav className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">

                    {/* LOGO */}
                    <a href="#home" className="shrink-0">
                        <h1 className="text-xl md:text-2xl font-bold text-teal-700">
                            Sandhya Health Care
                        </h1>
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

                    {/* DESKTOP BUTTON */}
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
                            onClick={() => setMobileMenuOpen(false)}
                            className="block hover:text-teal-600"
                        >
                            Home
                        </a>

                        <a
                            href="#services"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block hover:text-teal-600"
                        >
                            Services
                        </a>

                        <a
                            href="#about"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block hover:text-teal-600"
                        >
                            About
                        </a>

                        <a
                            href="#contact"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block hover:text-teal-600"
                        >
                            Contact
                        </a>

                        <a
                            href="#services"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-center bg-teal-600 text-white px-5 py-3 rounded-lg hover:bg-teal-700 transition"
                        >
                            Book a Service
                        </a>
                    </div>
                )}
            </header>

            {/* HERO SECTION */}
            <section
                id="home"
                className="bg-gradient-to-r from-teal-800 to-teal-600 text-white"
            >
                <div className="max-w-7xl mx-auto px-6 py-24 md:py-32">
                    <div className="max-w-2xl">

                        <p className="text-teal-200 font-semibold mb-4">
                            HOME HEALTHCARE SERVICES
                        </p>

                        <h2 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
                            Quality Care and Support at Your Doorstep
                        </h2>

                        <p className="text-lg text-teal-50 mb-8 leading-relaxed">
                            Explore home nursing and healthcare support
                            services designed around your family's needs.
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
                        Explore the healthcare services available through
                        Sandhya Health Care Services.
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
                        Sandhya Health Care Services aims to make home
                        healthcare services easier to access for families.
                        Explore our services and contact us to discuss
                        your requirements.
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
                        Explore our services and get in touch with our team.
                    </p>

                    <a
                        href="#services"
                        className="inline-block bg-white text-teal-800 font-semibold px-7 py-3 rounded-lg hover:bg-teal-50 transition"
                    >
                        View Our Services
                    </a>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="bg-slate-900 text-slate-300 py-6">
                <div className="max-w-7xl mx-auto px-6 text-center">
                    <p>
                        © {new Date().getFullYear()} Sandhya Health Care Services.
                        All rights reserved.
                    </p>
                </div>
            </footer>

        </div>
    );
}

// ========================================
// MAIN APP WITH ROUTING
// ========================================

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* PUBLIC WEBSITE */}
                <Route path="/" element={<HomePage />} />

                {/* ADMIN LOGIN */}
                <Route path="/admin/login" element={<AdminLogin />} />

                {/* ADMIN DASHBOARD */}
                <Route path="/admin" element={<AdminLayout />}>
                    <Route path="dashboard" element={<Dashboard />} />
                </Route>

                {/* UNKNOWN ROUTES */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
