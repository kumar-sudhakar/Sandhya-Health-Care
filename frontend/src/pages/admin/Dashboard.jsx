
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    CheckCircle,
    XCircle,
    Stethoscope,
    RefreshCw,
} from "lucide-react";
import API from "../../services/api";

const Dashboard = () => {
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

    const stats = [
        {
            title: "Total Bookings",
            value: bookings.length,
            icon: CalendarDays,
            color: "bg-blue-100 text-blue-700",
        },
        {
            title: "Pending Bookings",
            value: bookings.filter((b) => b.status === "Pending").length,
            icon: Clock,
            color: "bg-amber-100 text-amber-700",
        },
        {
            title: "Approved Bookings",
            value: bookings.filter((b) => b.status === "Approved").length,
            icon: CheckCircle,
            color: "bg-green-100 text-green-700",
        },
        {
            title: "Rejected Bookings",
            value: bookings.filter((b) => b.status === "Rejected").length,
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

    const recentBookings = [...bookings]
        .sort(
            (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
        )
        .slice(0, 5);

    if (loading) {
        return (
            <div className="flex min-h-64 items-center justify-center">
                <div className="text-center">
                    <RefreshCw className="mx-auto animate-spin text-blue-700" size={30} />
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
                        Monitor your bookings and healthcare services.
                    </p>
                </div>

                <button
                    onClick={fetchDashboardData}
                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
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

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => {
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

                                    <h2 className="mt-2 text-3xl font-bold text-slate-800">
                                        {stat.value}
                                    </h2>
                                </div>

                                <div className={`rounded-xl p-3 ${stat.color}`}>
                                    <Icon size={25} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Bookings */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Recent Bookings
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Your five most recently submitted booking requests.
                    </p>
                </div>

                {recentBookings.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                        No bookings found yet.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Customer</th>
                                    <th className="px-5 py-3 font-semibold">Service</th>
                                    <th className="px-5 py-3 font-semibold">Requested Date</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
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
                                            {booking.requestedDate
                                                ? new Date(booking.requestedDate).toLocaleDateString("en-IN")
                                                : "Not available"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(booking.status)}`}>
                                                {booking.status}
                                            </span>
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
