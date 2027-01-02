
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../../services/api";

function BookingVerification() {
    const { token } = useParams();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const verifyBooking = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get(
                    `/api/booking-verification/${token}`
                );

                if (response.data.success) {
                    setBooking(response.data.booking);
                } else {
                    setError("Unable to verify this booking.");
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to verify this booking. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        verifyBooking();
    }, [token]);

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-slate-600">
                        Verifying your booking...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
                    <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-3xl mx-auto mb-5">
                        !
                    </div>

                    <h1 className="text-2xl font-bold text-slate-800 mb-3">
                        Verification Unavailable
                    </h1>

                    <p className="text-slate-600 mb-6">
                        {error}
                    </p>

                    <Link
                        to="/"
                        className="inline-block bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                    >
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl shadow-lg max-w-lg w-full overflow-hidden">

                <div className="bg-teal-700 text-white text-center px-6 py-8">
                    <div className="w-16 h-16 bg-white text-teal-700 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                        ✓
                    </div>

                    <h1 className="text-2xl font-bold mb-2">
                        Booking Verified
                    </h1>

                    <p className="text-teal-100 text-sm">
                        Sandhya Health Care Services Private Limited
                    </p>
                </div>

                <div className="p-6 sm:p-8">
                    <p className="text-center text-slate-600 mb-6">
                        This is a valid booking verification link.
                    </p>

                    <div className="space-y-5">

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-1">
                                Healthcare Service
                            </p>
                            <p className="font-semibold text-slate-800">
                                {booking.service}
                            </p>
                        </div>

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-1">
                                Booking Status
                            </p>

                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                                booking.status === "Approved"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-slate-100 text-slate-700"
                            }`}>
                                {booking.status}
                            </span>
                        </div>

                        <div className="border-b border-slate-100 pb-4">
                            <p className="text-sm text-slate-500 mb-1">
                                Requested Date
                            </p>
                            <p className="font-semibold text-slate-800">
                                {formatDate(booking.requestedDate)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500 mb-1">
                                Service Duration
                            </p>
                            <p className="font-semibold text-slate-800">
                                {booking.duration}
                            </p>
                        </div>

                    </div>

                    <div className="mt-8 bg-teal-50 rounded-xl p-4 text-center">
                        <p className="text-sm text-teal-800">
                            For assistance regarding your booking,
                            please contact Sandhya Health Care Services Private Limited.
                        </p>
                    </div>
                </div>

                <div className="border-t border-slate-100 px-6 py-5 text-center">
                    <p className="text-xs text-slate-400">
                        © {new Date().getFullYear()} Sandhya Health Care Services Private Limited.
                        All rights reserved.
                    </p>
                </div>

            </div>
        </div>
    );
}

export default BookingVerification;
