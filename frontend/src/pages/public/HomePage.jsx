
import { useEffect, useState } from "react";

import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import API from "../../services/api";
import heroHealthcare from "../../assets/hero-healthcare.png";

const initialBookingForm = {
  service: "",
  customerName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  pincode: "",
  requestedDate: "",
  duration: "",
  preferredStaffGender: "No preference",
  patientRequirements: "",
};

const initialContactForm = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function HomePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [bookingForm, setBookingForm] = useState(initialBookingForm);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  // Contact form states
  const [contactForm, setContactForm] = useState(initialContactForm);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");

  // Today's date in local YYYY-MM-DD format
  const today = new Date();

  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Fetch active services from backend
  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/api/services");
        const fetchedServices = response.data?.services;

        if (!Array.isArray(fetchedServices)) {
          throw new Error("Invalid services response from server.");
        }

        setServices(fetchedServices);
      } catch (error) {
        console.error("Failed to fetch services:", error);

        setServices([]);
        setError(
          error.response?.data?.message ||
            error.message ||
            "Unable to load services. Please refresh the page."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  // Handle booking form input changes
  const handleBookingChange = (e) => {
    const { name, value } = e.target;

    setBookingForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setBookingError("");
    setBookingSuccess("");
  };

  // Select service from a service card
  const selectService = (serviceId) => {
    setBookingForm((previous) => ({
      ...previous,
      service: serviceId,
    }));

    setBookingError("");
    setBookingSuccess("");
  };

  // Submit customer booking
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    setBookingError("");
    setBookingSuccess("");

    if (!bookingForm.service) {
      setBookingError("Please select a healthcare service.");
      return;
    }

    if (!/^[0-9]{10}$/.test(bookingForm.phone)) {
      setBookingError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(bookingForm.pincode)) {
      setBookingError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (bookingForm.requestedDate < minimumDate) {
      setBookingError("Please select today or a future date.");
      return;
    }

    try {
      setBookingLoading(true);

      const response = await API.post("/api/bookings", bookingForm);

      if (response.data.success) {
        setBookingSuccess(
          "Your booking request has been submitted successfully! Our team will contact you regarding your request."
        );

        setBookingForm(initialBookingForm);
      } else {
        setBookingError(
          response.data.message || "Unable to submit your booking."
        );
      }
    } catch (error) {
      console.error("Booking submission error:", error);

      setBookingError(
        error.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Handle contact form input changes
  const handleContactChange = (e) => {
    const { name, value } = e.target;

    setContactForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setContactError("");
    setContactSuccess("");
  };

  // Submit general contact enquiry
  const handleContactSubmit = async (e) => {
    e.preventDefault();

    setContactError("");
    setContactSuccess("");

    const { name, email, phone, subject, message } = contactForm;

    if (name.trim().length < 2 || name.trim().length > 60) {
      setContactError("Name must contain between 2 and 60 characters.");
      return;
    }

    if (
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      setContactError("Please enter a valid email address.");
      return;
    }

    if (
      phone.trim() &&
      !/^[0-9+\-\s()]{7,20}$/.test(phone.trim())
    ) {
      setContactError("Please enter a valid phone number.");
      return;
    }

    if (subject.trim().length < 3 || subject.trim().length > 100) {
      setContactError(
        "Subject must contain between 3 and 100 characters."
      );
      return;
    }

    if (message.trim().length < 10 || message.trim().length > 3000) {
      setContactError(
        "Message must contain between 10 and 3000 characters."
      );
      return;
    }

    try {
      setContactLoading(true);

      const response = await API.post("/api/contact", {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      if (response.data.success) {
        setContactSuccess(
          "Your message has been sent successfully! Our team will contact you soon."
        );

        setContactForm(initialContactForm);
      } else {
        setContactError(
          response.data.message || "Unable to send your message."
        );
      }
    } catch (error) {
      console.error("Contact form submission error:", error);

      setContactError(
        error.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 overflow-x-hidden">
      <Navbar />

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative isolate overflow-hidden bg-gradient-to-br from-teal-900 via-teal-800 to-teal-700 text-white"
      >
        {/* DESKTOP HERO IMAGE - FULL HEIGHT, RIGHT EDGE */}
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

        {/* MOBILE HERO IMAGE - FULL SCREEN WIDTH */}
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
                  onClick={() => selectService(service._id)}
                  className="inline-block bg-teal-700 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-teal-800 transition"
                >
                  Book This Service
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CUSTOMER BOOKING SECTION */}
      <section id="booking" className="bg-teal-50 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-teal-700 font-semibold mb-2">
              BOOK YOUR SERVICE
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-800">
              Request Healthcare Support
            </h2>

            <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
              Complete the form below to submit your booking request.
              Our team will contact you to discuss availability and details.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-10">
            <form onSubmit={handleBookingSubmit} className="space-y-7">
              {/* SERVICE DETAILS */}
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-5">
                  Service Details
                </h3>

                <div>
                  <label
                    htmlFor="service"
                    className="block text-sm font-semibold text-slate-700 mb-2"
                  >
                    Select Healthcare Service *
                  </label>

                  <select
                    id="service"
                    name="service"
                    value={bookingForm.service}
                    onChange={handleBookingChange}
                    required
                    disabled={loading}
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500 disabled:bg-slate-100"
                  >
                    <option value="">
                      {loading
                        ? "Loading services..."
                        : services.length === 0
                          ? "No services currently available"
                          : "Choose a service"}
                    </option>

                    {services.map((service) => (
                      <option key={service._id} value={service._id}>
                        {service.name}
                      </option>
                    ))}
                  </select>

                  {!loading && services.length === 0 && (
                    <p className="text-sm text-red-600 mt-2">
                      No active services found. Please contact our team or
                      refresh the page.
                    </p>
                  )}
                </div>
              </div>

              {/* CUSTOMER INFORMATION */}
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-5">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="customerName"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Full Name *
                    </label>

                    <input
                      id="customerName"
                      type="text"
                      name="customerName"
                      value={bookingForm.customerName}
                      onChange={handleBookingChange}
                      placeholder="Enter your full name"
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Mobile Number *
                    </label>

                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={bookingForm.phone}
                      onChange={handleBookingChange}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      inputMode="numeric"
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Email Address (Optional)
                    </label>

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={bookingForm.email}
                      onChange={handleBookingChange}
                      placeholder="example@email.com"
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* ADDRESS INFORMATION */}
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-5">
                  Service Location
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="address"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Complete Address *
                    </label>

                    <textarea
                      id="address"
                      name="address"
                      value={bookingForm.address}
                      onChange={handleBookingChange}
                      placeholder="House number, street, locality and landmark"
                      rows={3}
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="city"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      City *
                    </label>

                    <input
                      id="city"
                      type="text"
                      name="city"
                      value={bookingForm.city}
                      onChange={handleBookingChange}
                      placeholder="Enter city"
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pincode"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      PIN Code *
                    </label>

                    <input
                      id="pincode"
                      type="text"
                      name="pincode"
                      value={bookingForm.pincode}
                      onChange={handleBookingChange}
                      placeholder="6-digit PIN code"
                      maxLength={6}
                      pattern="[0-9]{6}"
                      inputMode="numeric"
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* BOOKING PREFERENCES */}
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-5">
                  Booking Preferences
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="requestedDate"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Requested Service Date *
                    </label>

                    <input
                      id="requestedDate"
                      type="date"
                      name="requestedDate"
                      value={bookingForm.requestedDate}
                      onChange={handleBookingChange}
                      min={minimumDate}
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="duration"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Required Duration *
                    </label>

                    <select
                      id="duration"
                      name="duration"
                      value={bookingForm.duration}
                      onChange={handleBookingChange}
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">Select duration</option>
                      <option value="4 hours">4 Hours</option>
                      <option value="8 hours">8 Hours</option>
                      <option value="12 hours">12 Hours</option>
                      <option value="24 hours">24 Hours</option>
                      <option value="Daily">Daily</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor="preferredStaffGender"
                      className="block text-sm font-semibold text-slate-700 mb-2"
                    >
                      Preferred Staff Gender *
                    </label>

                    <select
                      id="preferredStaffGender"
                      name="preferredStaffGender"
                      value={bookingForm.preferredStaffGender}
                      onChange={handleBookingChange}
                      required
                      className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="No preference">No Preference</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* PATIENT REQUIREMENTS */}
              <div>
                <label
                  htmlFor="patientRequirements"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Additional Patient Requirements (Optional)
                </label>

                <textarea
                  id="patientRequirements"
                  name="patientRequirements"
                  value={bookingForm.patientRequirements}
                  onChange={handleBookingChange}
                  placeholder="Briefly describe the assistance required (maximum 1000 characters)."
                  rows={4}
                  maxLength={1000}
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                />

                <p className="text-xs text-slate-400 mt-2">
                  {bookingForm.patientRequirements.length}/1000 characters
                </p>
              </div>

              {/* ERROR MESSAGE */}
              {bookingError && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4"
                >
                  {bookingError}
                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {bookingSuccess && (
                <div
                  role="status"
                  className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4"
                >
                  <p className="font-semibold mb-1">
                    Booking Request Submitted!
                  </p>

                  <p className="text-sm">{bookingSuccess}</p>
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={
                    bookingLoading ||
                    loading ||
                    services.length === 0
                  }
                  className="w-full bg-teal-700 text-white font-semibold py-4 rounded-lg hover:bg-teal-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bookingLoading
                    ? "Submitting Booking..."
                    : "Submit Booking Request"}
                </button>

                <p className="text-xs text-slate-500 text-center mt-3">
                  Submitting this form sends a booking request. Service
                  availability and confirmation will be handled by our team.
                </p>
              </div>
            </form>
          </div>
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
      <section id="contact" className="bg-teal-50 py-20">
        <div className="max-w-5xl mx-auto px-6">

          <div className="text-center mb-12">
            <p className="text-teal-700 font-semibold mb-2">
              CONTACT OUR TEAM
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-slate-800">
              Need Healthcare Support at Home?
            </h2>

            <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
              Have a question or need assistance? Send us your enquiry.
              Our team will get back to you as soon as possible.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-10">

            <form onSubmit={handleContactSubmit} className="space-y-6">

              {/* NAME AND EMAIL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label
                    htmlFor="contactName"
                    className="block text-sm font-semibold text-slate-700 mb-2"
                  >
                    Full Name *
                  </label>

                  <input
                    id="contactName"
                    type="text"
                    name="name"
                    value={contactForm.name}
                    onChange={handleContactChange}
                    placeholder="Enter your full name"
                    minLength={2}
                    maxLength={60}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contactEmail"
                    className="block text-sm font-semibold text-slate-700 mb-2"
                  >
                    Email Address *
                  </label>

                  <input
                    id="contactEmail"
                    type="email"
                    name="email"
                    value={contactForm.email}
                    onChange={handleContactChange}
                    placeholder="example@email.com"
                    maxLength={254}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

              </div>

              {/* PHONE */}
              <div>
                <label
                  htmlFor="contactPhone"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Mobile Number (Optional)
                </label>

                <input
                  id="contactPhone"
                  type="tel"
                  name="phone"
                  value={contactForm.phone}
                  onChange={handleContactChange}
                  placeholder="Enter your phone number"
                  maxLength={20}
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* SUBJECT */}
              <div>
                <label
                  htmlFor="contactSubject"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Subject *
                </label>

                <input
                  id="contactSubject"
                  type="text"
                  name="subject"
                  value={contactForm.subject}
                  onChange={handleContactChange}
                  placeholder="What would you like to discuss?"
                  minLength={3}
                  maxLength={100}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* MESSAGE */}
              <div>
                <label
                  htmlFor="contactMessage"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Your Message *
                </label>

                <textarea
                  id="contactMessage"
                  name="message"
                  value={contactForm.message}
                  onChange={handleContactChange}
                  placeholder="Write your enquiry here..."
                  rows={5}
                  minLength={10}
                  maxLength={3000}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500 resize-y"
                />

                <p className="text-xs text-slate-400 mt-2">
                  {contactForm.message.length}/3000 characters
                </p>
              </div>

              {/* PRIVACY NOTE */}
              <p className="text-sm text-slate-500">
                Please do not include confidential medical information
                in this general enquiry form.
              </p>

              {/* ERROR MESSAGE */}
              {contactError && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4"
                >
                  {contactError}
                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {contactSuccess && (
                <div
                  role="status"
                  className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4"
                >
                  <p className="font-semibold mb-1">
                    Message Sent Successfully!
                  </p>

                  <p className="text-sm">
                    {contactSuccess}
                  </p>
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={contactLoading}
                className="w-full bg-teal-700 text-white font-semibold py-4 rounded-lg hover:bg-teal-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {contactLoading
                  ? "Sending Message..."
                  : "Send Message"}
              </button>

            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default HomePage;
