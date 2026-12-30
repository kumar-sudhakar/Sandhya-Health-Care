
import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    CalendarDays,
    BriefcaseMedical,
    LogOut,
    HeartPulse,
} from "lucide-react";

const AdminSidebar = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminDetails");
        navigate("/admin/login", { replace: true });
    };

    const links = [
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
            icon: BriefcaseMedical,
        },
    ];

    return (
        <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col shrink-0">

            <div className="p-6 border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <div className="bg-teal-600 p-2 rounded-lg">
                        <HeartPulse size={25} />
                    </div>

                    <div>
                        <h2 className="font-bold text-lg">
                            Sandhya Health
                        </h2>
                        <p className="text-xs text-slate-400">
                            Admin Panel
                        </p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                <p className="text-xs uppercase tracking-wider text-slate-500 px-3 py-3">
                    Main Menu
                </p>

                {links.map((link) => {
                    const Icon = link.icon;

                    return (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                                    isActive
                                        ? "bg-teal-600 text-white"
                                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }`
                            }
                        >
                            <Icon size={20} />
                            <span className="font-medium">
                                {link.name}
                            </span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-slate-700">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>

        </aside>
    );
};

export default AdminSidebar;
