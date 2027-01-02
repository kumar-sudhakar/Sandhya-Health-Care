
import { useEffect, useState } from "react";

import Navbar from "../../components/public/Navbar";
import Footer from "../../components/public/Footer";
import HeroSection from "../../components/public/HeroSection";
import ServicesSection from "../../components/public/ServicesSection";
import BookingSection from "../../components/public/BookingSection";
import AboutSection from "../../components/public/AboutSection";
import CertificationsSection from "../../components/public/CertificationsSection";
import ContactSection from "../../components/public/ContactSection";

import API from "../../services/api";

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
  // SERVICES
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // BOOKING FORM
  const [bookingForm, setBookingForm] = useState(initialBookingForm);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");

  // CONTACT FORM
  const [contactForm, setContactForm] = useState(initialContactForm);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");

  // TODAY'S DATE IN LOCAL YYYY-MM-DD FORMAT
  const today = new Date();

  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // FETCH ACTIVE SERVICES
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

  // HANDLE BOOKING INPUT CHANGES
  const handleBookingChange = (e) => {
    const { name, value } = e.target;

    setBookingForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setBookingError("");
    setBookingSuccess("");
  };

  // SELECT SERVICE FROM SERVICE CARD
  const selectService = (serviceId) => {
    setBookingForm((previous) => ({
      ...previous,
      service: serviceId,
    }));

    setBookingError("");
    setBookingSuccess("");
  };

  // SUBMIT BOOKING REQUEST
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

  // HANDLE CONTACT INPUT CHANGES
  const handleContactChange = (e) => {
    const { name, value } = e.target;

    setContactForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setContactError("");
    setContactSuccess("");
  };

  // SUBMIT CONTACT ENQUIRY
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

      <HeroSection />

      <ServicesSection
        services={services}
        loading={loading}
        error={error}
        onSelectService={selectService}
      />

      <BookingSection
        services={services}
        loading={loading}
        bookingForm={bookingForm}
        bookingLoading={bookingLoading}
        bookingError={bookingError}
        bookingSuccess={bookingSuccess}
        minimumDate={minimumDate}
        onBookingChange={handleBookingChange}
        onBookingSubmit={handleBookingSubmit}
      />

      <AboutSection />

      <CertificationsSection />

      <ContactSection
        contactForm={contactForm}
        contactLoading={contactLoading}
        contactError={contactError}
        contactSuccess={contactSuccess}
        onContactChange={handleContactChange}
        onContactSubmit={handleContactSubmit}
      />

      <Footer />
    </div>
  );
}

export default HomePage;
