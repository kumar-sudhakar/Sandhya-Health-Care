
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    Stethoscope,
    Users,
    LogOut,
    Menu,
    X,
    HeartPulse,
} from "lucide-react";
import { useState } from "react";

const AdminLayout = () => {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const admin = JSON.parse(sessionStorage.getItem("admin") || "{}");
    const isSuperAdmin = admin.role === "super_admin";

    const handleLogout = () => {
        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("admin");
        navigate("/admin/login", { replace: true });
    };

    const navItems = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: LayoutDashboard,
        },
        {
            name: "Bookings",
            path: "/admin/bookings",
            icon: CalendarDays,
        },
        {
            name: "Services",
            path: "/admin/services",
            icon: Stethoscope,
        },
        ...(isSuperAdmin
            ? [
                  {
                      name: "Admin Management",
                      path: "/admin/admins",
                      icon: Users,
                  },
              ]
            : []),
    ];

    const closeMobileMenu = () => setMobileMenuOpen(false);

    return (
        <div className="min-h-screen bg-slate-100 md:flex">
            {/* Mobile Header */}
            <header className="flex items-center justify-between bg-slate-900 p-4 text-white md:hidden">
                <div className="flex items-center gap-2">
                    <HeartPulse size={25} />
                    <span className="font-bold">Sandhya Admin</span>
                </div>

                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle navigation"
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </header>

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-300 md:static md:translate-x-0 ${
                    mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="border-b border-slate-700 p-5">
                    <div className="flex items-start gap-3">
                        <HeartPulse
                            size={30}
                            className="mt-1 shrink-0 text-blue-400"
                        />

                        <div className="min-w-0">
                            <h1 className="text-sm font-bold leading-relaxed">
                                SANDHYA HEALTH CARE SERVICES
                            </h1>

                            <p className="text-xs font-semibold tracking-wider text-blue-400">
                                PRIVATE LIMITED
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                                Admin Panel
                            </p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 space-y-2 p-4">
                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Main Menu
                    </p>

                    {navItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end
                                onClick={closeMobileMenu}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                                        isActive
                                            ? "bg-blue-700 text-white"
                                            : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                    }`
                                }
                            >
                                <Icon size={19} />
                                {item.name}
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-700 p-4">
                    <div className="mb-4 px-3">
                        <p className="text-sm font-medium">
                            {admin.name || "Administrator"}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-400">
                            {admin.email || ""}
                        </p>

                        <p className="mt-1 text-xs capitalize text-blue-400">
                            {admin.role?.replace("_", " ") || "Admin"}
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-slate-800"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <button
                    className="fixed inset-0 z-30 bg-black/50 md:hidden"
                    onClick={closeMobileMenu}
                    aria-label="Close navigation"
                />
            )}

            {/* Main Content */}
            <main className="min-w-0 flex-1">
                <div className="hidden items-center justify-between border-b border-slate-200 bg-white px-8 py-5 md:flex">
                    <h2 className="text-lg font-semibold text-slate-800">
                        Admin Dashboard
                    </h2>

                    <span className="text-sm text-slate-500">
                        Sandhya Health Care Services Private Limited
                    </span>
                </div>

                <div className="p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
