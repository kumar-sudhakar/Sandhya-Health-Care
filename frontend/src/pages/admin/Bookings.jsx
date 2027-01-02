
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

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
    Search,
    Download,
    ChevronLeft,
    ChevronRight,
    Filter,
    CreditCard,
} from "lucide-react";

import API from "../../services/api";

const PAGE_SIZE = 10;

function Bookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [finalPrice, setFinalPrice] = useState("");
    const [qrDetails, setQrDetails] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("");

    const [currentPage, setCurrentPage] = useState(1);

    // Fetch all bookings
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

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // Format date and time
    const formatDateTime = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString("en-IN");
    };

    // Format INR currency
    const formatCurrency = (amount) => {
        if (amount === null || amount === undefined || amount === "") {
            return "Not available";
        }

        return Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    // Convert paise to rupees
    const formatPaise = (paise) => {
        if (paise === null || paise === undefined) {
            return "Not available";
        }

        return formatCurrency(Number(paise) / 100);
    };

    // Local date for filtering
    const getLocalDateValue = (date) => {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "";

        const year = parsedDate.getFullYear();
        const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
        const day = String(parsedDate.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    // Booking status styling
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

    // Email status styling
    const getEmailStatusStyle = (status) => {
        const styles = {
            "Not Sent": "bg-slate-100 text-slate-600",
            Pending: "bg-amber-100 text-amber-700",
            Sent: "bg-green-100 text-green-700",
            Failed: "bg-red-100 text-red-700",
        };

        return styles[status] || "bg-slate-100 text-slate-600";
    };

    // Payment status styling
    const getPaymentStatusStyle = (status) => {
        const styles = {
            "Not Initiated": "bg-slate-100 text-slate-600",
            Pending: "bg-amber-100 text-amber-700",
            Paid: "bg-green-100 text-green-700",
            Failed: "bg-red-100 text-red-700",
            Refunded: "bg-purple-100 text-purple-700",
        };

        return styles[status] || "bg-slate-100 text-slate-600";
    };

    // Search and filters
    const filteredBookings = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return bookings.filter((booking) => {
            const matchesSearch =
                !search ||
                booking.customerName?.toLowerCase().includes(search) ||
                booking.phone?.toLowerCase().includes(search) ||
                booking.email?.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "All" ||
                booking.status === statusFilter;

            const matchesDate =
                !dateFilter ||
                getLocalDateValue(booking.requestedDate) === dateFilter;

            return matchesSearch && matchesStatus && matchesDate;
        });
    }, [bookings, searchTerm, statusFilter, dateFilter]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, dateFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredBookings.length / PAGE_SIZE)
    );

    const safeCurrentPage = Math.min(currentPage, totalPages);
    const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

    const paginatedBookings = filteredBookings.slice(
        startIndex,
        startIndex + PAGE_SIZE
    );

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("All");
        setDateFilter("");
        setCurrentPage(1);
    };

    // Export filtered bookings to Excel
    const exportToExcel = () => {
        if (filteredBookings.length === 0) {
            alert("There are no bookings to export.");
            return;
        }

        const exportData = filteredBookings.map((booking) => ({
            "Booking ID": booking._id || "",
            "Customer Name": booking.customerName || "",
            "Phone Number": booking.phone || "",
            "Email Address": booking.email || "",
            "Service": booking.service?.name || "Service unavailable",
            "Requested Date": formatDate(booking.requestedDate),
            "Duration": booking.duration || "",
            "Preferred Staff Gender":
                booking.preferredStaffGender || "No preference",
            "City": booking.city || "",
            "PIN Code": booking.pincode || "",
            "Address": booking.address || "",
            "Patient Requirements": booking.patientRequirements || "",
            "Booking Status": booking.status || "",
            "Final Price (INR)": booking.finalPrice ?? "",
            "Payment Status": booking.paymentStatus || "Not Initiated",
            "Payment Order ID": booking.paymentOrderId || "",
            "Payment ID": booking.paymentId || "",
            "Payment Amount (INR)": booking.paymentAmountPaise != null
                ? Number(booking.paymentAmountPaise) / 100
                : "",
            "Payment Currency": booking.paymentCurrency || "INR",
            "Payment Date": booking.paymentPaidAt
                ? formatDateTime(booking.paymentPaidAt)
                : "",
            "Payment Email Status": booking.paymentEmailStatus || "Not Sent",
            "Booking Email Status":
                booking.emailNotificationStatus || "Not Sent",
            "Booking Email Sent At": booking.emailNotificationSentAt
                ? formatDateTime(booking.emailNotificationSentAt)
                : "",
            "Booking Created At": booking.createdAt
                ? formatDateTime(booking.createdAt)
                : "",
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);

        worksheet["!cols"] = [
            { wch: 26 },
            { wch: 24 },
            { wch: 16 },
            { wch: 28 },
            { wch: 22 },
            { wch: 18 },
            { wch: 16 },
            { wch: 24 },
            { wch: 18 },
            { wch: 12 },
            { wch: 35 },
            { wch: 40 },
            { wch: 16 },
            { wch: 18 },
            { wch: 18 },
            { wch: 30 },
            { wch: 30 },
            { wch: 20 },
            { wch: 18 },
            { wch: 24 },
            { wch: 24 },
            { wch: 24 },
            { wch: 24 },
        ];

        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Bookings"
        );

        const today = new Date().toISOString().slice(0, 10);

        XLSX.writeFile(
            workbook,
            `Sandhya-Health-Care-Bookings-${today}.xlsx`
        );
    };

    // Approve booking
    const handleApprove = async () => {
        if (!selectedBooking) return;

        if (!selectedBooking.email?.trim()) {
            alert(
                "This customer has not provided an email address. Please obtain and update the customer's email before approving the booking."
            );
            return;
        }

        const price = Number(finalPrice);

        if (
            finalPrice.trim() === "" ||
            !Number.isFinite(price) ||
            price <= 0 ||
            !/^\d+(\.\d{1,2})?$/.test(finalPrice.trim())
        ) {
            alert(
                "Please enter a valid price greater than ₹0, with no more than two decimal places."
            );
            return;
        }

        try {
            setUpdatingId(selectedBooking._id);

            const response = await API.patch(
                `/api/bookings/${selectedBooking._id}/status`,
                {
                    status: "Approved",
                    finalPrice: price,
                }
            );

            const verification = response.data.verification;
            const approvedBooking = selectedBooking;

            setSelectedBooking(null);
            setFinalPrice("");

            if (
                verification?.qrCodeDataURL &&
                verification?.verificationURL
            ) {
                setQrDetails({
                    ...verification,
                    bookingId: approvedBooking._id,
                    customerName: approvedBooking.customerName,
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

    // Reject booking
    const handleReject = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to reject this booking?"
        );

        if (!confirmed) return;

        try {
            setUpdatingId(bookingId);

            await API.patch(
                `/api/bookings/${bookingId}/status`,
                { status: "Rejected" }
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

    // Loading screen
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
                        View, search, filter and manage customer booking requests.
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

            {/* Booking Counts */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">Total Bookings</p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {bookings.length}
                    </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">Matching Bookings</p>

                    <h2 className="mt-2 text-3xl font-bold text-blue-700">
                        {filteredBookings.length}
                    </h2>
                </div>
            </div>

            {/* Bookings Table */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            All Booking Requests
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Search and filter customer booking records.
                        </p>
                    </div>

                    <button
                        onClick={exportToExcel}
                        disabled={filteredBookings.length === 0}
                        className="flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Download size={17} />
                        Export Excel
                    </button>
                </div>

                {/* Search and Filters */}
                <div className="grid grid-cols-1 gap-4 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-2 xl:grid-cols-4">

                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                            Search Customer
                        </label>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Name, phone or email"
                                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                            Booking Status
                        </label>

                        <div className="relative">
                            <Filter
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                            Requested Date
                        </label>

                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={clearFilters}
                            disabled={
                                !searchTerm &&
                                statusFilter === "All" &&
                                !dateFilter
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* Table Content */}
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
                ) : filteredBookings.length === 0 ? (
                    <div className="p-10 text-center">
                        <Search
                            size={40}
                            className="mx-auto text-slate-300"
                        />

                        <p className="mt-3 font-medium text-slate-700">
                            No bookings match your filters
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filter criteria.
                        </p>

                        <button
                            onClick={clearFilters}
                            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1500px] text-left text-sm">
                                <thead className="bg-slate-50 text-slate-600">
                                    <tr>
                                        <th className="px-5 py-4 font-semibold">Customer</th>
                                        <th className="px-5 py-4 font-semibold">Service</th>
                                        <th className="px-5 py-4 font-semibold">Requested Date</th>
                                        <th className="px-5 py-4 font-semibold">Booking Status</th>
                                        <th className="px-5 py-4 font-semibold">Final Price</th>
                                        <th className="px-5 py-4 font-semibold">Payment Status</th>
                                        <th className="px-5 py-4 font-semibold">Payment Email</th>
                                        <th className="px-5 py-4 font-semibold">Approval Email</th>
                                        <th className="px-5 py-4 font-semibold">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {paginatedBookings.map((booking) => {
                                        const emailStatus =
                                            booking.emailNotificationStatus || "Not Sent";

                                        const paymentStatus =
                                            booking.paymentStatus || "Not Initiated";

                                        const paymentEmailStatus =
                                            booking.paymentEmailStatus || "Not Sent";

                                        return (
                                            <tr
                                                key={booking._id}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-slate-800">
                                                        {booking.customerName}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {booking.phone}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {booking.email || "No email"}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {booking.service?.name || "Service unavailable"}
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {formatDate(booking.requestedDate)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}>
                                                        {booking.status}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 font-medium text-slate-700">
                                                    {booking.finalPrice != null
                                                        ? formatCurrency(booking.finalPrice)
                                                        : "—"}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusStyle(paymentStatus)}`}>
                                                        {paymentStatus}
                                                    </span>

                                                    {booking.paymentStatus === "Paid" && (
                                                        <p className="mt-2 text-xs font-medium text-green-700">
                                                            {formatPaise(booking.paymentAmountPaise)}
                                                        </p>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(paymentEmailStatus)}`}>
                                                        {paymentEmailStatus}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(emailStatus)}`}>
                                                        {emailStatus}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => setSelectedBooking(booking)}
                                                            title="View booking and payment details"
                                                            className="rounded-lg bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
                                                        >
                                                            <Eye size={17} />
                                                        </button>

                                                        {booking.status === "Pending" && (
                                                            <>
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
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-5 py-4">
                            <p className="text-sm text-slate-500">
                                Showing{" "}
                                <span className="font-semibold text-slate-700">
                                    {startIndex + 1}
                                </span>
                                {" "}to{" "}
                                <span className="font-semibold text-slate-700">
                                    {Math.min(
                                        startIndex + PAGE_SIZE,
                                        filteredBookings.length
                                    )}
                                </span>
                                {" "}of{" "}
                                <span className="font-semibold text-slate-700">
                                    {filteredBookings.length}
                                </span>
                                {" "}bookings
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() =>
                                        setCurrentPage((page) => Math.max(1, page - 1))
                                    }
                                    disabled={safeCurrentPage === 1}
                                    className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={16} />
                                    Previous
                                </button>

                                <span className="px-2 text-sm text-slate-600">
                                    Page {safeCurrentPage} of {totalPages}
                                </span>

                                <button
                                    onClick={() =>
                                        setCurrentPage((page) =>
                                            Math.min(totalPages, page + 1)
                                        )
                                    }
                                    disabled={safeCurrentPage === totalPages}
                                    className="flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </section>

            {/* Booking Details Modal */}
            {selectedBooking && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-slate-200 p-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Booking Details
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Review booking, notification and payment information.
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

                            {/* Customer Details */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-slate-500">Customer Name</p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedBooking.customerName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">Phone Number</p>
                                    <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                                        <Phone size={15} />
                                        {selectedBooking.phone}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">Email Address</p>
                                    <p className="mt-1 break-all font-medium text-slate-800">
                                        {selectedBooking.email || "Not provided"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">Service</p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {selectedBooking.service?.name || "Service unavailable"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">Requested Date</p>
                                    <p className="mt-1 flex items-center gap-2 font-medium text-slate-800">
                                        <CalendarDays size={15} />
                                        {formatDate(selectedBooking.requestedDate)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">Duration</p>
                                    <p className="mt-1 flex items-center gap-2 font-medium text-slate-800">
                                        <Clock size={15} />
                                        {selectedBooking.duration}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">Preferred Staff Gender</p>
                                    <p className="mt-1 font-medium text-slate-800">
                                        {selectedBooking.preferredStaffGender || "No preference"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">City / PIN Code</p>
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

                            {/* Booking Status */}
                            <div className="border-t border-slate-200 pt-4">
                                <p className="text-xs text-slate-500">Booking Status</p>

                                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedBooking.status)}`}>
                                    {selectedBooking.status}
                                </span>

                                {selectedBooking.finalPrice != null && (
                                    <p className="mt-3 text-sm font-semibold text-slate-800">
                                        Approved Price: {formatCurrency(selectedBooking.finalPrice)}
                                    </p>
                                )}
                            </div>

                            {/* Approval Email */}
                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-sm font-semibold text-slate-800">
                                    Approval Email Notification
                                </p>

                                <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(selectedBooking.emailNotificationStatus || "Not Sent")}`}>
                                    {selectedBooking.emailNotificationStatus || "Not Sent"}
                                </span>

                                {selectedBooking.emailNotificationSentAt && (
                                    <p className="mt-2 text-xs text-slate-500">
                                        Sent on: {formatDateTime(selectedBooking.emailNotificationSentAt)}
                                    </p>
                                )}
                            </div>

                            {/* Payment Information */}
                            <div className="rounded-xl border border-slate-200 p-4">
                                <div className="mb-4 flex items-center gap-2">
                                    <CreditCard size={19} className="text-blue-700" />
                                    <h3 className="text-sm font-semibold text-slate-800">
                                        Payment Information
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Payment Status
                                        </p>

                                        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusStyle(selectedBooking.paymentStatus || "Not Initiated")}`}>
                                            {selectedBooking.paymentStatus || "Not Initiated"}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Payment Amount
                                        </p>

                                        <p className="mt-1 font-semibold text-slate-800">
                                            {selectedBooking.paymentAmountPaise != null
                                                ? formatPaise(selectedBooking.paymentAmountPaise)
                                                : "Not paid"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Payment Currency
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedBooking.paymentCurrency || "INR"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Payment Email Status
                                        </p>

                                        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(selectedBooking.paymentEmailStatus || "Not Sent")}`}>
                                            {selectedBooking.paymentEmailStatus || "Not Sent"}
                                        </span>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="text-xs text-slate-500">
                                            Razorpay Payment ID
                                        </p>

                                        <p className="mt-1 break-all font-mono text-sm text-slate-800">
                                            {selectedBooking.paymentId || "Not available"}
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="text-xs text-slate-500">
                                            Razorpay Order ID
                                        </p>

                                        <p className="mt-1 break-all font-mono text-sm text-slate-800">
                                            {selectedBooking.paymentOrderId || "Not available"}
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="text-xs text-slate-500">
                                            Payment Date
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-slate-800">
                                            {selectedBooking.paymentPaidAt
                                                ? formatDateTime(selectedBooking.paymentPaidAt)
                                                : "Not available"}
                                        </p>
                                    </div>

                                    {selectedBooking.paymentEmailSentAt && (
                                        <div className="sm:col-span-2">
                                            <p className="text-xs text-slate-500">
                                                Payment Confirmation Email Sent
                                            </p>

                                            <p className="mt-1 text-sm font-medium text-slate-800">
                                                {formatDateTime(selectedBooking.paymentEmailSentAt)}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {selectedBooking.paymentStatus === "Paid" && (
                                    <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
                                        <div className="flex items-center gap-2 font-semibold">
                                            <CheckCircle size={17} />
                                            Full payment recorded
                                        </div>

                                        <p className="mt-1 text-xs">
                                            The backend has verified this payment with Razorpay.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Approval Section */}
                            {selectedBooking.status === "Pending" && (
                                <div className="border-t border-slate-200 pt-5">
                                    <h3 className="mb-3 text-sm font-semibold text-slate-800">
                                        Approve Booking
                                    </h3>

                                    {!selectedBooking.email?.trim() && (
                                        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                                            Customer email is missing. Obtain the customer's email address before approving this booking. The approval email contains the secure payment link.
                                        </div>
                                    )}

                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Final Price (₹)
                                    </label>

                                    <input
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        value={finalPrice}
                                        onChange={(e) => setFinalPrice(e.target.value)}
                                        placeholder="Enter final service price"
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />

                                    <p className="mt-2 text-xs text-slate-500">
                                        Enter the full agreed service price. The customer will be asked to pay this amount online.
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

                        <button
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        qrDetails.verificationURL
                                    );

                                    alert("Verification link copied successfully!");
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
