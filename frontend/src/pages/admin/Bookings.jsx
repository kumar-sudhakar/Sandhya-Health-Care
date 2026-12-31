
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    CheckCircle,
    XCircle,
    RefreshCw,
    Eye,
    Phone,
    MapPin,
    IndianRupee,
    Copy,
    QrCode,
} from "lucide-react";

import API from "../../services/api";

function Bookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [finalPrice, setFinalPrice] = useState("");

    // QR Code Modal State
    const [qrDetails, setQrDetails] = useState(null);

    // Fetch All Bookings
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/api/bookings");

            setBookings(response.data.bookings || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load bookings. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // Booking Status Styling
    const getStatusStyle = (status) => {
        const styles = {
            Pending: "bg-amber-100 text-amber-700",
            Approved: "bg-green-100 text-green-700",
            Rejected: "bg-red-100 text-red-700",
            Cancelled: "bg-slate-100 text-slate-700",
            Confirmed: "bg-blue-100 text-blue-700",
            "In Progress": "bg-indigo-100 text-indigo-700",
            Completed: "bg-emerald-100 text-emerald-700",
        };

        return styles[status] || "bg-slate-100 text-slate-700";
    };

    // Email notification status styling
    const getEmailStatusStyle = (status) => {
        const styles = {
            "Not Sent": "bg-slate-100 text-slate-600",
            Pending: "bg-amber-100 text-amber-700",
            Sent: "bg-green-100 text-green-700",
            Failed: "bg-red-100 text-red-700",
        };

        return styles[status] || "bg-slate-100 text-slate-600";
    };

    // Approve Booking and Generate QR Code
    const handleApprove = async () => {
        if (!selectedBooking) return;

        if (
            finalPrice.trim() === "" ||
            !Number.isFinite(Number(finalPrice)) ||
            Number(finalPrice) < 0
        ) {
            alert("Please enter a valid final price.");
            return;
        }

        try {
            setUpdatingId(selectedBooking._id);

            const response = await API.patch(
                `/api/bookings/${selectedBooking._id}/status`,
                {
                    status: "Approved",
                    finalPrice: Number(finalPrice),
                }
            );

            const verification = response.data.verification;

            setSelectedBooking(null);
            setFinalPrice("");

            if (
                verification?.qrCodeDataURL &&
                verification?.verificationURL
            ) {
                setQrDetails({
                    ...verification,
                    bookingId: selectedBooking._id,
                    customerName: selectedBooking.customerName,
                });
            } else {
                alert(
                    "Booking approved, but the QR code was not returned. Please check the backend response."
                );
            }

            await fetchBookings();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to approve booking."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Reject Booking
    const handleReject = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to reject this booking?"
        );

        if (!confirmed) return;

        try {
            setUpdatingId(bookingId);

            await API.patch(
                `/api/bookings/${bookingId}/status`,
                {
                    status: "Rejected",
                }
            );

            await fetchBookings();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to reject booking."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Format Date
    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // Loading Screen
    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="text-center">
                    <RefreshCw
                        className="mx-auto animate-spin text-blue-700"
                        size={30}
                    />

                    <p className="mt-3 text-sm text-slate-500">
                        Loading bookings...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Page Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Bookings Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        View and manage customer booking requests.
                    </p>
                </div>

                <button
                    onClick={fetchBookings}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {error}

                    <button
                        onClick={fetchBookings}
                        className="ml-2 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Booking Count */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">
                    Total Bookings
                </p>

                <h2 className="mt-2 text-3xl font-bold text-slate-800">
                    {bookings.length}
                </h2>
            </div>

            {/* Bookings Table */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        All Booking Requests
                    </h2>
                </div>

                {bookings.length === 0 ? (
                    <div className="p-10 text-center">
                        <CalendarDays
                            size={40}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 font-medium text-slate-700">
                            No bookings found
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Customer booking requests will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Customer
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Service
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Requested Date
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Status
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Final Price
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {bookings.map((booking) => (
                                    <tr key={booking._id}>

                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-800">
                                                {booking.customerName}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {booking.phone}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {booking.service?.name || "Service unavailable"}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {formatDate(booking.requestedDate)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}
                                            >
                                                {booking.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {booking.finalPrice != null ? (
                                                <span className="flex items-center gap-1">
                                                    <IndianRupee size={14} />
                                                    {booking.finalPrice}
                                                </span>
                                            ) : (
                                                "—"
                                            )}
                                        </td>

                                        <td className="px-5 py-4">
                                            {(() => {
                                                const emailStatus =
                                                    booking.emailNotificationStatus || "Not Sent";

                                                return (
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(emailStatus)}`}
                                                    >
                                                        {emailStatus}
                                                    </span>
                                                );
                                            })()}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">

                                                {/* View Booking */}
                                                <button
                                                    onClick={() => setSelectedBooking(booking)}
                                                    title="View booking details"
                                                    className="rounded-lg bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {booking.status === "Pending" && (
                                                    <>
                                                        {/* Approve Booking */}
                                                        <button
                                                            onClick={() => {
                                                                setSelectedBooking(booking);
                                                                setFinalPrice("");
                                                            }}
                                                            disabled={updatingId === booking._id}
                                                            title="Approve booking"
                                                            className="rounded-lg bg-green-100 p-2 text-green-700 hover:bg-green-200 disabled:opacity-50"
                                                        >
                                                            <CheckCircle size={17} />
                                                        </button>

                                                        {/* Reject Booking */}
                                                        <button
                                                            onClick={() => handleReject(booking._id)}
                                                            disabled={updatingId === booking._id}
                                                            title="Reject booking"
                                                            className="rounded-lg bg-red-100 p-2 text-red-700 hover:bg-red-200 disabled:opacity-50"
                                                        >
                                                            <XCircle size={17} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}
            </section>

            {/* Booking Details / Approval Modal */}
            {selectedBooking && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-slate-200 p-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Booking Details
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Review the customer's booking information.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setSelectedBooking(null);
                                    setFinalPrice("");
                                }}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <XCircle size={22} />
                            </button>
                        </div>

                        <div className="space-y-5 p-5">

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Customer Name
                                    </p>

                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedBooking.customerName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Phone Number
                                    </p>

                                    <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                                        <Phone size={15} />
                                        {selectedBooking.phone}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Email Address
                                    </p>

                                    <p className="mt-1 font-medium text-slate-800">
                                        {selectedBooking.email || "Not provided"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Service
                                    </p>

                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedBooking.service?.name || "Service unavailable"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Requested Date
                                    </p>

                                    <p className="mt-1 flex items-center gap-2 font-medium text-slate-800">
                                        <CalendarDays size={15} />
                                        {formatDate(selectedBooking.requestedDate)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Duration
                                    </p>

                                    <p className="mt-1 flex items-center gap-2 font-medium text-slate-800">
                                        <Clock size={15} />
                                        {selectedBooking.duration}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Preferred Staff Gender
                                    </p>

                                    <p className="mt-1 font-medium text-slate-800">
                                        {selectedBooking.preferredStaffGender || "No preference"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        City / PIN Code
                                    </p>

                                    <p className="mt-1 font-medium text-slate-800">
                                        {selectedBooking.city}, {selectedBooking.pincode}
                                    </p>
                                </div>

                            </div>

                            <div>
                                <p className="flex items-center gap-2 text-xs text-slate-500">
                                    <MapPin size={14} />
                                    Address
                                </p>

                                <p className="mt-1 text-sm text-slate-800">
                                    {selectedBooking.address}
                                </p>
                            </div>

                            {selectedBooking.patientRequirements && (
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Patient Requirements
                                    </p>

                                    <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                                        {selectedBooking.patientRequirements}
                                    </p>
                                </div>
                            )}

                            <div>
                                <p className="text-xs text-slate-500">
                                    Current Status
                                </p>

                                <span
                                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedBooking.status)}`}
                                >
                                    {selectedBooking.status}
                                </span>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500">
                                    Email Notification Status
                                </p>

                                <span
                                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(selectedBooking.emailNotificationStatus || "Not Sent")}`}
                                >
                                    {selectedBooking.emailNotificationStatus || "Not Sent"}
                                </span>

                                {selectedBooking.emailNotificationSentAt && (
                                    <p className="mt-2 text-xs text-slate-500">
                                        Sent on: {new Date(
                                            selectedBooking.emailNotificationSentAt
                                        ).toLocaleString("en-IN")}
                                    </p>
                                )}
                            </div>

                            {/* Approval Section */}
                            {selectedBooking.status === "Pending" && (
                                <div className="border-t border-slate-200 pt-5">

                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Final Price (₹)
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={finalPrice}
                                        onChange={(e) => setFinalPrice(e.target.value)}
                                        placeholder="Enter final service price"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <p className="mt-2 text-xs text-slate-500">
                                        Enter the agreed price before approving this booking.
                                    </p>

                                    <div className="mt-5 flex flex-wrap justify-end gap-3">

                                        <button
                                            onClick={() => {
                                                setSelectedBooking(null);
                                                setFinalPrice("");
                                            }}
                                            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            onClick={handleApprove}
                                            disabled={updatingId === selectedBooking._id}
                                            className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                                        >
                                            {updatingId === selectedBooking._id
                                                ? "Approving..."
                                                : "Approve Booking"}
                                        </button>

                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}

            {/* Booking QR Code Modal */}
            {qrDetails && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-xl">

                        <div className="mb-4 flex justify-center">
                            <div className="rounded-full bg-green-100 p-3 text-green-700">
                                <QrCode size={28} />
                            </div>
                        </div>

                        <h2 className="text-xl font-bold text-slate-800">
                            Booking Approved Successfully!
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            QR verification code for {qrDetails.customerName}
                        </p>

                        <div className="my-6 flex justify-center">
                            <img
                                src={qrDetails.qrCodeDataURL}
                                alt="Booking verification QR code"
                                className="h-64 w-64 rounded-lg border border-slate-200 p-2"
                            />
                        </div>

                        <p className="mb-3 text-xs text-slate-500">
                            Scan this QR code to open the booking verification page.
                        </p>

                        {/* Copy Verification Link */}
                        <button
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        qrDetails.verificationURL
                                    );

                                    alert(
                                        "Verification link copied successfully!"
                                    );
                                } catch {
                                    alert(
                                        "Unable to copy the link. Please copy it manually."
                                    );
                                }
                            }}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                            <Copy size={17} />
                            Copy Verification Link
                        </button>

                        {/* Close QR Modal */}
                        <button
                            onClick={() => setQrDetails(null)}
                            className="mt-3 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}

export default Bookings;
