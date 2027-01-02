
function BookingSection({
  services,
  loading,
  bookingForm,
  bookingLoading,
  bookingError,
  bookingSuccess,
  minimumDate,
  onBookingChange,
  onBookingSubmit,
}) {
  return (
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
          <form onSubmit={onBookingSubmit} className="space-y-7">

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
                  onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                    onChange={onBookingChange}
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
                onChange={onBookingChange}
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
  );
}

export default BookingSection;
