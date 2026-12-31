
import { useEffect, useState } from "react";
import {
    Users,
    Plus,
    RefreshCw,
    ShieldCheck,
    UserCheck,
    UserX,
} from "lucide-react";
import api from "../../services/api";

const AdminManagement = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch all admin accounts
    const fetchAdmins = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/admin");

            setAdmins(response.data.admins || []);
        } catch (error) {
            console.error("Fetch admins error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load admin accounts."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    // Format admin role
    const formatRole = (role) => {
        return role
            ?.split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <Users className="text-blue-700" size={28} />

                        <h1 className="text-2xl font-bold text-slate-800">
                            Admin Management
                        </h1>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage administrator accounts, roles and permissions.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={fetchAdmins}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        disabled
                        title="Account creation will be added in the next step."
                        className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white opacity-60"
                    >
                        <Plus size={18} />
                        Add Admin
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Total Admins
                        </p>
                        <Users className="text-blue-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-slate-800">
                        {admins.length}
                    </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Active Admins
                        </p>
                        <UserCheck className="text-green-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-slate-800">
                        {admins.filter((admin) => admin.isActive).length}
                    </h2>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Inactive Admins
                        </p>
                        <UserX className="text-red-600" size={22} />
                    </div>

                    <h2 className="mt-3 text-3xl font-bold text-slate-800">
                        {admins.filter((admin) => !admin.isActive).length}
                    </h2>
                </div>
            </div>

            {/* Admin Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4">
                    <h2 className="font-semibold text-slate-800">
                        Administrator Accounts
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Only Super Admin can manage these accounts.
                    </p>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-slate-500">
                        Loading admin accounts...
                    </div>
                ) : error ? (
                    <div className="p-8 text-center">
                        <p className="font-medium text-red-600">
                            {error}
                        </p>

                        <button
                            onClick={fetchAdmins}
                            className="mt-3 text-sm font-medium text-blue-700 hover:underline"
                        >
                            Try Again
                        </button>
                    </div>
                ) : admins.length === 0 ? (
                    <div className="p-10 text-center text-slate-500">
                        No admin accounts found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">
                                        Administrator
                                    </th>

                                    <th className="px-5 py-4">
                                        Role
                                    </th>

                                    <th className="px-5 py-4">
                                        Permissions
                                    </th>

                                    <th className="px-5 py-4">
                                        Status
                                    </th>

                                    <th className="px-5 py-4">
                                        Last Login
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {admins.map((admin) => (
                                    <tr
                                        key={admin._id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="font-semibold text-slate-800">
                                                {admin.name}
                                            </div>

                                            <div className="mt-1 text-xs text-slate-500">
                                                {admin.email}
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                                {admin.role === "super_admin" && (
                                                    <ShieldCheck size={14} />
                                                )}

                                                {formatRole(admin.role)}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            {admin.role === "super_admin"
                                                ? "All permissions"
                                                : `${admin.permissions?.length || 0} assigned`}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    admin.isActive
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-red-50 text-red-700"
                                                }`}
                                            >
                                                {admin.isActive
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-xs text-slate-500">
                                            {admin.lastLoginAt
                                                ? new Date(
                                                      admin.lastLoginAt
                                                  ).toLocaleString()
                                                : "Never"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminManagement;
