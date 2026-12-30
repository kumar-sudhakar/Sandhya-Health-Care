
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, RefreshCw, BriefcaseBusiness } from "lucide-react";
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
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchServices = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/api/services");

            setServices(response.data.services || []);
        } catch (err) {
            setError(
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

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const openAddForm = () => {
        setEditingService(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEditForm = (service) => {
        setEditingService(service);

        setForm({
            name: service.name || "",
            description: service.description || "",
            category: service.category || "",
            image: service.image || "",
        });

        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingService(null);
        setForm(initialForm);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingService) {
                await API.put(
                    `/api/services/${editingService._id}`,
                    form
                );

                setSuccess("Service updated successfully.");
            } else {
                await API.post("/api/services", form);

                setSuccess("Service added successfully.");
            }

            closeForm();
            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (service) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate "${service.name}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await API.delete(`/api/services/${service._id}`);

            setSuccess("Service deactivated successfully.");
            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to deactivate this service."
            );
        }
    };

    return (
        <div className="space-y-6">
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
                        <RefreshCw size={17} />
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

            {/* Feedback Messages */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                    {success}
                </div>
            )}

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
                            {editingService ? "Edit Service" : "Add New Service"}
                        </h2>

                        <button
                            onClick={closeForm}
                            className="text-slate-500 hover:text-red-600"
                            type="button"
                        >
                            <X size={22} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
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
                                    <th className="px-5 py-4">Service</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Description</th>
                                    <th className="px-5 py-4 text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {services.map((service) => (
                                    <tr key={service._id} className="hover:bg-slate-50">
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
                                                    onClick={() => openEditForm(service)}
                                                    title="Edit service"
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <Pencil size={19} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(service)}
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
