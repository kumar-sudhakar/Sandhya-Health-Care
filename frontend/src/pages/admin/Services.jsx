
import { useEffect, useState } from "react";
import {
    Plus,
    Pencil,
    Trash2,
    X,
    RefreshCw,
    BriefcaseBusiness,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import API from "../../services/api";

const initialForm = {
    name: "",
    description: "",
    category: "",
    image: "",
};

function Services() {
    const [services, setServices] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingService, setEditingService] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Toast notification state
    const [toast, setToast] = useState(null);

    // Display toast notification
    const showToast = (type, message) => {
        setToast({ type, message });
    };

    // Automatically dismiss toast after 3.5 seconds
    useEffect(() => {
        if (!toast) return;

        const timer = setTimeout(() => {
            setToast(null);
        }, 3500);

        return () => clearTimeout(timer);
    }, [toast]);

    // Fetch services
    const fetchServices = async () => {
        try {
            setLoading(true);

            const response = await API.get("/api/services");

            setServices(response.data.services || []);
        } catch (err) {
            showToast(
                "error",
                err.response?.data?.message ||
                    "Unable to load services. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Open add service form
    const openAddForm = () => {
        setEditingService(null);
        setForm(initialForm);
        setShowForm(true);
    };

    // Open edit service form
    const openEditForm = (service) => {
        setEditingService(service);

        setForm({
            name: service.name || "",
            description: service.description || "",
            category: service.category || "",
            image: service.image || "",
        });

        setShowForm(true);
    };

    // Close form
    const closeForm = () => {
        setShowForm(false);
        setEditingService(null);
        setForm(initialForm);
    };

    // Create or update service
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            if (editingService) {
                await API.put(
                    `/api/services/${editingService._id}`,
                    form
                );

                showToast(
                    "success",
                    "Service updated successfully."
                );
            } else {
                await API.post("/api/services", form);

                showToast(
                    "success",
                    "Service added successfully."
                );
            }

            closeForm();
            await fetchServices();
        } catch (err) {
            showToast(
                "error",
                err.response?.data?.message ||
                    "Something went wrong. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete (soft delete) service
    const handleDelete = async (service) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate "${service.name}"?`
        );

        if (!confirmed) return;

        try {
            await API.delete(`/api/services/${service._id}`);

            showToast(
                "success",
                "Service deactivated successfully."
            );

            await fetchServices();
        } catch (err) {
            showToast(
                "error",
                err.response?.data?.message ||
                    "Unable to deactivate this service."
            );
        }
    };

    return (
        <div className="space-y-6">

            {/* Toast Notification */}
            {toast && (
                <div
                    role={toast.type === "error" ? "alert" : "status"}
                    className={`fixed top-5 right-5 z-[100] w-[calc(100%-2.5rem)] sm:w-auto sm:min-w-[320px] max-w-md flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border animate-in slide-in-from-top-2 ${
                        toast.type === "success"
                            ? "bg-white border-green-200 text-green-700"
                            : "bg-white border-red-200 text-red-700"
                    }`}
                >
                    <div className="mt-0.5 shrink-0">
                        {toast.type === "success" ? (
                            <CheckCircle
                                size={21}
                                className="text-green-600"
                            />
                        ) : (
                            <AlertCircle
                                size={21}
                                className="text-red-600"
                            />
                        )}
                    </div>

                    <p className="flex-1 text-sm font-medium leading-5">
                        {toast.message}
                    </p>

                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        className="shrink-0 text-slate-400 hover:text-slate-700"
                        aria-label="Close notification"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Services Management
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Add, update and manage healthcare services.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={fetchServices}
                        disabled={loading}
                        className="flex items-center gap-2 border border-slate-300 text-slate-700 px-4 py-2.5 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        onClick={openAddForm}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Add Service
                    </button>
                </div>
            </div>

            {/* Services Count */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
                <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                    <BriefcaseBusiness size={24} />
                </div>

                <div>
                    <p className="text-sm text-slate-500">
                        Active Services
                    </p>

                    <h2 className="text-2xl font-bold text-slate-800">
                        {services.length}
                    </h2>
                </div>
            </div>

            {/* Add / Edit Form */}
            {showForm && (
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-lg font-semibold text-slate-800">
                            {editingService
                                ? "Edit Service"
                                : "Add New Service"}
                        </h2>

                        <button
                            onClick={closeForm}
                            className="text-slate-500 hover:text-red-600"
                            type="button"
                        >
                            <X size={22} />
                        </button>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Service Name *
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Baby Care"
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Category *
                                </label>

                                <input
                                    type="text"
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    placeholder="e.g. Baby Care"
                                    required
                                    minLength={2}
                                    maxLength={60}
                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Description *
                            </label>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe the healthcare service..."
                                rows={4}
                                required
                                minLength={10}
                                maxLength={2000}
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Image URL (Optional)
                            </label>

                            <input
                                type="url"
                                name="image"
                                value={form.image}
                                onChange={handleChange}
                                placeholder="https://example.com/image.jpg"
                                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div className="flex flex-wrap gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={saving}
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving
                                    ? "Saving..."
                                    : editingService
                                        ? "Update Service"
                                        : "Save Service"}
                            </button>

                            <button
                                type="button"
                                onClick={closeForm}
                                className="border border-slate-300 text-slate-700 px-6 py-3 rounded-lg hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Services List */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="p-5 border-b border-slate-200">
                    <h2 className="font-semibold text-slate-800">
                        All Active Services
                    </h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-slate-500">
                        Loading services...
                    </div>
                ) : services.length === 0 ? (
                    <div className="p-10 text-center text-slate-500">
                        No active services found. Add your first service.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[700px]">
                            <thead className="bg-slate-50 text-slate-600 text-sm">
                                <tr>
                                    <th className="px-5 py-4">
                                        Service
                                    </th>

                                    <th className="px-5 py-4">
                                        Category
                                    </th>

                                    <th className="px-5 py-4">
                                        Description
                                    </th>

                                    <th className="px-5 py-4 text-center">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {services.map((service) => (
                                    <tr
                                        key={service._id}
                                        className="hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                {service.image ? (
                                                    <img
                                                        src={service.image}
                                                        alt={service.name}
                                                        className="w-12 h-12 rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                                                        <BriefcaseBusiness size={21} />
                                                    </div>
                                                )}

                                                <span className="font-medium text-slate-800">
                                                    {service.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">
                                            {service.category}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600 max-w-xs">
                                            <p className="line-clamp-2">
                                                {service.description}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-center gap-3">
                                                <button
                                                    onClick={() =>
                                                        openEditForm(service)
                                                    }
                                                    title="Edit service"
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <Pencil size={19} />
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleDelete(service)
                                                    }
                                                    title="Deactivate service"
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 size={19} />
                                                </button>
                                            </div>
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
}

export default Services;
