
function ContactSection({
  contactForm,
  contactLoading,
  contactError,
  contactSuccess,
  onContactChange,
  onContactSubmit,
}) {
  return (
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
          <form onSubmit={onContactSubmit} className="space-y-6">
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
                  onChange={onContactChange}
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
                  onChange={onContactChange}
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
                onChange={onContactChange}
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
                onChange={onContactChange}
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
                onChange={onContactChange}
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

                <p className="text-sm">{contactSuccess}</p>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={contactLoading}
              className="w-full bg-teal-700 text-white font-semibold py-4 rounded-lg hover:bg-teal-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {contactLoading ? "Sending Message..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ContactSection;
