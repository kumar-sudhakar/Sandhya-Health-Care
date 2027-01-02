
import {
    FileText,
    ShieldCheck,
    CalendarDays,
    ArrowUpRight,
} from "lucide-react";

const certificates = [
    {
        id: "incorporation",
        title: "Certificate of Incorporation",
        subtitle: "Company Registration",
        description:
            "Official company incorporation record issued by the Ministry of Corporate Affairs, Government of India.",
        dateLabel: "Date of Incorporation",
        date: "7 May 2026",
        file: "/certificates/incorporation-public-summary.pdf",
    },
    {
        id: "gst",
        title: "GST Registration Certificate",
        subtitle: "Goods and Services Tax",
        description:
            "Public summary of the company's GST registration details issued by the Government of India.",
        dateLabel: "Registration Type",
        date: "Regular",
        issueDate: "11 May 2026",
        gstin: "07ABTCS6711M1ZM",
        file: "/certificates/gst-public-summary.pdf",
    },
];

const CertificationsSection = () => {
    return (
        <section
            id="certifications"
            className="py-16 md:py-20 bg-slate-50"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Section Heading */}
                <div className="max-w-3xl mx-auto text-center mb-12">
                    <span className="inline-block text-sm font-semibold tracking-wider uppercase text-teal-700 bg-teal-50 px-4 py-2 rounded-full mb-4">
                        Registrations & Certifications
                    </span>

                    <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
                        Our Official Registrations
                    </h2>

                    <p className="text-slate-600 text-base md:text-lg leading-relaxed">
                        We believe in transparency and accountability.
                        Explore our company registration and GST
                        registration information.
                    </p>
                </div>

                {/* Certificate Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-7 max-w-5xl mx-auto items-stretch">
                    {certificates.map((certificate) => (
                        <article
                            key={certificate.id}
                            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-lg hover:border-teal-200 transition-all duration-300 flex flex-col h-full"
                        >
                            <div className="flex items-start justify-between gap-4 mb-6">
                                <div className="w-14 h-14 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                                    <FileText
                                        size={28}
                                        className="text-teal-700"
                                    />
                                </div>

                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-2 rounded-full">
                                    <ShieldCheck size={15} />
                                    Registered
                                </span>
                            </div>

                            <p className="text-sm font-semibold text-teal-700 mb-2">
                                {certificate.subtitle}
                            </p>

                            <h3 className="text-xl font-bold text-slate-800 mb-3">
                                {certificate.title}
                            </h3>

                            <p className="text-sm text-slate-600 leading-relaxed mb-6">
                                {certificate.description}
                            </p>

                            {/* Registration Information */}
                            <div className="border-t border-slate-100 pt-5 mb-6">
                                <div className="flex items-center gap-3">
                                    <CalendarDays
                                        size={19}
                                        className="text-teal-700 shrink-0"
                                    />

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            {certificate.dateLabel}
                                        </p>

                                        <p className="text-sm font-semibold text-slate-800">
                                            {certificate.date}
                                        </p>
                                    </div>
                                </div>

                                {certificate.issueDate && (
                                    <div className="mt-4 ml-8">
                                        <p className="text-xs text-slate-500">
                                            Issue Date
                                        </p>

                                        <p className="text-sm font-semibold text-slate-800">
                                            {certificate.issueDate}
                                        </p>
                                    </div>
                                )}

                                {/* GSTIN - GST Certificate Only */}
                                {certificate.gstin && (
                                    <div className="mt-4 ml-8">
                                        <p className="text-xs text-slate-500">
                                            GST Identification Number (GSTIN)
                                        </p>

                                        <p className="text-sm font-semibold text-slate-800 tracking-wide break-all">
                                            {certificate.gstin}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* View Certificate Button */}
                            <a
                                href={certificate.file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-2 w-full mt-auto bg-teal-700 hover:bg-teal-800 text-white font-semibold py-3 px-5 rounded-xl transition-colors duration-200"
                            >
                                View Certificate
                                <ArrowUpRight size={18} />
                            </a>
                        </article>
                    ))}
                </div>

                {/* Company Information */}
                <div className="max-w-5xl mx-auto mt-10 text-center">
                    <p className="text-sm text-slate-500 leading-relaxed">
                        Registered legal name:{" "}
                        <span className="font-semibold text-slate-700">
                            Sandhya Health Care Services Private Limited
                        </span>
                    </p>

                    <p className="text-xs text-slate-400 mt-2">
                        The documents provided here are public information
                        summaries prepared for website display.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default CertificationsSection;
