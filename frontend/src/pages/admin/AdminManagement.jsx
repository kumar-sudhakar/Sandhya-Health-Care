
import { useEffect, useState } from "react";
import {
    Users,
    Plus,
    RefreshCw,
    ShieldCheck,
    UserCheck,
    UserX,
    X,
    Loader2,
    Eye,
    EyeOff,
    Pencil,
    Power,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

const permissionGroups = [
    {
        title: "Dashboard",
        permissions: [["dashboard.view", "View Dashboard"]],
    },
    {
        title: "Bookings",
        permissions: [
            ["bookings.view", "View Bookings"],
            ["bookings.approve", "Approve Bookings"],
            ["bookings.reject", "Reject Bookings"],
            ["bookings.update", "Update Bookings"],
        ],
    },
    {
        title: "Services",
        permissions: [
            ["services.view", "View Services"],
            ["services.create", "Create Services"],
            ["services.update", "Update Services"],
            ["services.delete", "Delete Services"],
        ],
    },
    {
        title: "Staff Management",
        permissions: [
            ["staff.view", "View Staff"],
            ["staff.create", "Create Staff"],
            ["staff.update", "Update Staff"],
            ["staff.delete", "Delete Staff"],
        ],
    },
    {
        title: "Accounts",
        permissions: [
            ["accounts.view", "View Accounts"],
            ["accounts.manage", "Manage Accounts"],
        ],
    },
    {
        title: "Customer Support",
        permissions: [
            ["support.view", "View Support"],
            ["support.manage", "Manage Support"],
        ],
    },
    {
        title: "Admin Management",
        permissions: [
            ["admins.view", "View Admins"],
            ["admins.create", "Create Admins"],
            ["admins.update", "Update Admins"],
            ["admins.deactivate", "Deactivate Admins"],
            ["admins.permissions.manage", "Manage Permissions"],
        ],
    },
    {
        title: "Reports & Settings",
        permissions: [
            ["reports.view", "View Reports"],
            ["settings.manage", "Manage Settings"],
        ],
    },
];

const initialForm = {
    name: "",
    email: "",
    password: "",
    role: "admin",
    permissions: [],
};

const AdminManagement = () => {
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [editingAdmin, setEditingAdmin] = useState(null);

    const [saving, setSaving] = useState(false);
    const [statusUpdating, setStatusUpdating] = useState(null);

    const [formError, setFormError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // Custom confirmation modal state
    const [confirmingAdmin, setConfirmingAdmin] = useState(null);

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
            .map(
                (word) =>
                    word.charAt(0).toUpperCase() + word.slice(1)
            )
            .join(" ");
    };

    // Update form fields
    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Open form for editing an admin
    const openEditForm = (admin) => {
        setEditingAdmin(admin);

        setFormData({
            name: admin.name || "",
            email: admin.email || "",
            password: "",
            role: admin.role || "admin",
            permissions: admin.permissions || [],
        });

        setFormError("");
        setShowPassword(false);
        setShowForm(true);
    };

    // Add or remove permissions
    const handlePermissionChange = (permission) => {
        setFormData((previous) => {
            const alreadySelected =
                previous.permissions.includes(permission);

            return {
                ...previous,
                permissions: alreadySelected
                    ? previous.permissions.filter(
                          (item) => item !== permission
                      )
                    : [...previous.permissions, permission],
            };
        });
    };

    // Close and reset form
    const closeForm = (force = false) => {
        if (saving && !force) return;

        setShowForm(false);
        setFormData(initialForm);
        setEditingAdmin(null);
        setFormError("");
        setShowPassword(false);
    };

    // Create admin account
    const handleCreateAdmin = async (event) => {
        event.preventDefault();

        setFormError("");

        const name = formData.name.trim();
        const email = formData.email.trim().toLowerCase();

        if (!name || !email) {
            setFormError("Name and email are required.");
            return;
        }

        if (formData.password.length < 12) {
            setFormError(
                "Password must contain at least 12 characters."
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.post("/api/admin", {
                name,
                email,
                password: formData.password,
                role: formData.role,
                permissions: formData.permissions,
            });

            toast.success(
                response.data.message ||
                    "Admin account created successfully."
            );

            closeForm(true);

            await fetchAdmins();
        } catch (error) {
            console.error("Create admin error:", error);

            toast.error(
                error.response?.data?.message ||
                    "Unable to create admin account. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // Update existing admin account
    const handleUpdateAdmin = async (event) => {
        event.preventDefault();

        if (!editingAdmin) return;

        const name = formData.name.trim();
        const email = formData.email.trim().toLowerCase();

        if (!name || !email) {
            setFormError("Name and email are required.");
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const response = await api.put(
                `/api/admin/${editingAdmin._id}`,
                {
                    name,
                    email,
                    role: formData.role,
                    permissions: formData.permissions,
                }
            );

            toast.success(
                response.data.message ||
                    "Admin account updated successfully."
            );

            closeForm(true);

            await fetchAdmins();
        } catch (error) {
            console.error("Update admin error:", error);

            toast.error(
                error.response?.data?.message ||
                    "Failed to update admin account."
            );
        } finally {
            setSaving(false);
        }
    };

    // Open custom confirmation modal
    const handleToggleStatus = (admin) => {
        if (admin.role === "super_admin") return;

        setConfirmingAdmin(admin);
    };

    // Confirm and update admin account status
    const confirmToggleStatus = async () => {
        if (!confirmingAdmin || statusUpdating) return;

        const admin = confirmingAdmin;
        const action = admin.isActive ? "deactivate" : "activate";

        try {
            setStatusUpdating(admin._id);
            setError("");
            setConfirmingAdmin(null);

            const response = await api.patch(
                `/api/admin/${admin._id}/status`,
                {
                    isActive: !admin.isActive,
                }
            );

            toast.success(
                response.data.message ||
                    `Admin account ${action}d successfully.`
            );

            await fetchAdmins();
        } catch (error) {
            console.error("Update admin status error:", error);

            toast.error(
                error.response?.data?.message ||
                    `Failed to ${action} admin account.`
            );
        } finally {
            setStatusUpdating(null);
        }
    };

    // Open form for creating a new admin
    const openCreateForm = () => {
        setEditingAdmin(null);
        setFormData(initialForm);
        setFormError("");
        setShowPassword(false);
        setShowForm(true);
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
                        onClick={openCreateForm}
                        className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
                    >
                        <Plus size={18} />
                        Add Admin
                    </button>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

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
                        <table className="w-full min-w-[950px] text-left text-sm">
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

                                    <th className="px-5 py-4">
                                        Actions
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

                                        <td className="px-5 py-4">
                                            {admin.role === "super_admin" ? (
                                                <span className="text-xs font-medium text-slate-400">
                                                    Protected
                                                </span>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditForm(admin)
                                                        }
                                                        disabled={
                                                            saving ||
                                                            statusUpdating !== null
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                                                        title="Edit admin"
                                                    >
                                                        <Pencil size={14} />
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleStatus(admin)
                                                        }
                                                        disabled={
                                                            saving ||
                                                            statusUpdating !== null
                                                        }
                                                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium disabled:opacity-50 ${
                                                            admin.isActive
                                                                ? "border-red-200 text-red-700 hover:bg-red-50"
                                                                : "border-green-200 text-green-700 hover:bg-green-50"
                                                        }`}
                                                        title={
                                                            admin.isActive
                                                                ? "Deactivate admin"
                                                                : "Activate admin"
                                                        }
                                                    >
                                                        {statusUpdating ===
                                                        admin._id ? (
                                                            <Loader2
                                                                size={14}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Power size={14} />
                                                        )}

                                                        {admin.isActive
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add / Edit Admin Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                        {/* Modal Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    {editingAdmin
                                        ? "Edit Admin Account"
                                        : "Create Admin Account"}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    {editingAdmin
                                        ? "Update administrator details, role and permissions."
                                        : "Add an administrator with specific permissions."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saving}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                                aria-label="Close form"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {/* Form */}
                        <form
                            onSubmit={
                                editingAdmin
                                    ? handleUpdateAdmin
                                    : handleCreateAdmin
                            }
                            className="space-y-6 p-6"
                        >
                            {formError && (
                                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                                    {formError}
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                {/* Full Name */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Full Name *
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="Enter full name"
                                        required
                                        maxLength={100}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Email Address *
                                    </label>

                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="Enter email address"
                                        required
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    />
                                </div>

                                {/* Password - only when creating */}
                                {!editingAdmin && (
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-slate-700">
                                            Password *
                                        </label>

                                        <div className="relative">
                                            <input
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                name="password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                placeholder="Minimum 12 characters"
                                                required
                                                minLength={12}
                                                autoComplete="new-password"
                                                className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-12 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (previous) => !previous
                                                    )
                                                }
                                                className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 hover:text-blue-700"
                                                aria-label={
                                                    showPassword
                                                        ? "Hide password"
                                                        : "Show password"
                                                }
                                                title={
                                                    showPassword
                                                        ? "Hide password"
                                                        : "Show password"
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={20} />
                                                ) : (
                                                    <Eye size={20} />
                                                )}
                                            </button>
                                        </div>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Use at least 12 characters.
                                        </p>
                                    </div>
                                )}

                                {/* Admin Role */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                        Admin Role *
                                    </label>

                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="booking_manager">
                                            Booking Manager
                                        </option>
                                        <option value="staff_manager">
                                            Staff Manager
                                        </option>
                                        <option value="service_manager">
                                            Service Manager
                                        </option>
                                        <option value="accounts_manager">
                                            Accounts Manager
                                        </option>
                                        <option value="support_executive">
                                            Support Executive
                                        </option>
                                    </select>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Super Admin accounts cannot be created here.
                                    </p>
                                </div>
                            </div>

                            {/* Permissions */}
                            <div>
                                <div className="mb-3">
                                    <h3 className="font-semibold text-slate-800">
                                        Assign Permissions
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Select only the permissions this administrator needs.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {permissionGroups.map((group) => (
                                        <div
                                            key={group.title}
                                            className="rounded-lg border border-slate-200 p-4"
                                        >
                                            <h4 className="mb-3 text-sm font-semibold text-slate-800">
                                                {group.title}
                                            </h4>

                                            <div className="space-y-3">
                                                {group.permissions.map(
                                                    ([permission, label]) => (
                                                        <label
                                                            key={permission}
                                                            className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={formData.permissions.includes(
                                                                    permission
                                                                )}
                                                                onChange={() =>
                                                                    handlePermissionChange(
                                                                        permission
                                                                    )
                                                                }
                                                                className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                                                            />

                                                            {label}
                                                        </label>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="mt-3 text-xs text-slate-500">
                                    Selected permissions:{" "}
                                    {formData.permissions.length}
                                </p>
                            </div>

                            {/* Form Actions */}
                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={saving}
                                    className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2
                                                size={17}
                                                className="animate-spin"
                                            />
                                            {editingAdmin
                                                ? "Saving Changes..."
                                                : "Creating..."}
                                        </>
                                    ) : (
                                        <>
                                            {editingAdmin ? (
                                                <Pencil size={17} />
                                            ) : (
                                                <Plus size={17} />
                                            )}

                                            {editingAdmin
                                                ? "Save Changes"
                                                : "Create Admin"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Activate / Deactivate Confirmation Modal */}
            {confirmingAdmin && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center gap-3">
                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-full ${
                                    confirmingAdmin.isActive
                                        ? "bg-red-100 text-red-600"
                                        : "bg-green-100 text-green-600"
                                }`}
                            >
                                <Power size={23} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {confirmingAdmin.isActive
                                        ? "Deactivate Admin?"
                                        : "Activate Admin?"}
                                </h2>

                                <p className="text-sm text-slate-500">
                                    Please confirm this action.
                                </p>
                            </div>
                        </div>

                        <p className="mt-5 text-sm leading-6 text-slate-600">
                            Are you sure you want to{" "}
                            <strong>
                                {confirmingAdmin.isActive
                                    ? "deactivate"
                                    : "activate"}
                            </strong>{" "}
                            the account of{" "}
                            <strong>{confirmingAdmin.name}</strong>?
                            {confirmingAdmin.isActive &&
                                " They will no longer be able to access the admin panel."}
                        </p>

                        <div className="mt-7 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setConfirmingAdmin(null)}
                                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={confirmToggleStatus}
                                disabled={statusUpdating !== null}
                                className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 ${
                                    confirmingAdmin.isActive
                                        ? "bg-red-600 hover:bg-red-700"
                                        : "bg-green-600 hover:bg-green-700"
                                }`}
                            >
                                {confirmingAdmin.isActive
                                    ? "Yes, Deactivate"
                                    : "Yes, Activate"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminManagement;
