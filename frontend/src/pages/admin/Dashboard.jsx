
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    CheckCircle,
    XCircle,
    Stethoscope,
    RefreshCw,
    Mail,
    MailCheck,
    MailX,
    MailWarning,
    ClipboardList,
    ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";

const Dashboard = () => {
    const navigate = useNavigate();

    const [bookings, setBookings] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [bookingResponse, serviceResponse] = await Promise.all([
                API.get("/api/bookings"),
                API.get("/api/services"),
            ]);

            setBookings(bookingResponse.data.bookings || []);
            setServices(serviceResponse.data.services || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const countBookings = (status) =>
        bookings.filter((booking) => booking.status === status).length;

    const countEmails = (status) =>
        bookings.filter(
            (booking) => booking.emailNotificationStatus === status
        ).length;

    const bookingStats = [
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: CalendarDays,
            color: "bg-blue-100 text-blue-700",
        },
        {
            title: "Pending Bookings",
            value: countBookings("Pending"),
            icon: Clock,
            color: "bg-amber-100 text-amber-700",
        },
        {
            title: "Approved Bookings",
            value: countBookings("Approved"),
            icon: CheckCircle,
            color: "bg-green-100 text-green-700",
        },
        {
            title: "Rejected Bookings",
            value: countBookings("Rejected"),
            icon: XCircle,
            color: "bg-red-100 text-red-700",
        },
        {
            title: "Active Services",
            value: services.length,
            icon: Stethoscope,
            color: "bg-purple-100 text-purple-700",
        },
    ];

    const emailStats = [
        {
            title: "Emails Sent",
            value: countEmails("Sent"),
            icon: MailCheck,
            color: "bg-green-100 text-green-700",
        },
        {
            title: "Emails Failed",
            value: countEmails("Failed"),
            icon: MailX,
            color: "bg-red-100 text-red-700",
        },
        {
            title: "Emails Pending",
            value: countEmails("Pending"),
            icon: MailWarning,
            color: "bg-amber-100 text-amber-700",
        },
        {
            title: "Emails Not Sent",
            value: countEmails("Not Sent"),
            icon: Mail,
            color: "bg-slate-100 text-slate-700",
        },
    ];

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

    const getEmailStatusStyle = (status) => {
        const styles = {
            Sent: "bg-green-100 text-green-700",
            Failed: "bg-red-100 text-red-700",
            Pending: "bg-amber-100 text-amber-700",
            "Not Sent": "bg-slate-100 text-slate-700",
        };

        return styles[status] || "bg-slate-100 text-slate-600";
    };

    const recentBookings = [...bookings]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, 5);

    const formatDate = (date) => {
        if (!date) return "Not available";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not available";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="text-center">
                    <RefreshCw
                        className="mx-auto animate-spin text-blue-700"
                        size={30}
                    />
                    <p className="mt-3 text-sm text-slate-500">
                        Loading dashboard...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Page Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Dashboard Overview
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Monitor your bookings, notifications and healthcare services.
                    </p>
                </div>

                <button
                    onClick={fetchDashboardData}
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
                        onClick={fetchDashboardData}
                        className="ml-2 font-semibold underline"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Booking Statistics */}
            <section>
                <div className="mb-4 flex items-center gap-2">
                    <ClipboardList size={20} className="text-blue-700" />
                    <h2 className="text-lg font-semibold text-slate-800">
                        Booking Statistics
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {bookingStats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">
                                            {stat.title}
                                        </p>
                                        <h3 className="mt-2 text-3xl font-bold text-slate-800">
                                            {stat.value}
                                        </h3>
                                    </div>

                                    <div className={`rounded-xl p-3 ${stat.color}`}>
                                        <Icon size={25} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Email Statistics */}
            <section>
                <div className="mb-4 flex items-center gap-2">
                    <Mail size={20} className="text-blue-700" />
                    <h2 className="text-lg font-semibold text-slate-800">
                        Email Notification Statistics
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    {emailStats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">
                                            {stat.title}
                                        </p>
                                        <h3 className="mt-2 text-3xl font-bold text-slate-800">
                                            {stat.value}
                                        </h3>
                                    </div>

                                    <div className={`rounded-xl p-3 ${stat.color}`}>
                                        <Icon size={24} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Quick Navigation */}
            <section>
                <h2 className="mb-4 text-lg font-semibold text-slate-800">
                    Quick Actions
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <button
                        onClick={() => navigate("/admin/bookings")}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                                <CalendarDays size={24} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-800">
                                    Manage Bookings
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Review and update customer bookings.
                                </p>
                            </div>
                        </div>
                        <ArrowRight size={20} className="text-slate-400" />
                    </button>

                    <button
                        onClick={() => navigate("/admin/services")}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-purple-300 hover:shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
                                <Stethoscope size={24} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-800">
                                    Manage Services
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Add, edit and manage healthcare services.
                                </p>
                            </div>
                        </div>
                        <ArrowRight size={20} className="text-slate-400" />
                    </button>
                </div>
            </section>

            {/* Recent Bookings */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Recent Booking Activity
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Your five most recently submitted booking requests.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/admin/bookings")}
                        className="flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900"
                    >
                        View all
                        <ArrowRight size={16} />
                    </button>
                </div>

                {recentBookings.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                        No bookings found yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Customer</th>
                                    <th className="px-5 py-3 font-semibold">Service</th>
                                    <th className="px-5 py-3 font-semibold">Requested Date</th>
                                    <th className="px-5 py-3 font-semibold">Booking Status</th>
                                    <th className="px-5 py-3 font-semibold">Email Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {recentBookings.map((booking) => (
                                    <tr key={booking._id}>
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-slate-800">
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
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}>
                                                {booking.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getEmailStatusStyle(booking.emailNotificationStatus)}`}>
                                                {booking.emailNotificationStatus || "Not Sent"}
                                            </span>

                                            {booking.emailNotificationSentAt && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {formatDate(booking.emailNotificationSentAt)}
                                                </p>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
};

export default Dashboard;
