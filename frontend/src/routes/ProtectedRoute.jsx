
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
    const token = localStorage.getItem("adminToken");

    let admin = null;

    try {
        admin = JSON.parse(localStorage.getItem("admin"));
    } catch {
        localStorage.removeItem("admin");
        localStorage.removeItem("adminToken");
    }

    const allowedRoles = [
        "super_admin",
        "admin",
        "booking_manager",
        "staff_manager",
        "service_manager",
        "accounts_manager",
        "support_executive",
    ];

    if (!token || !admin || !allowedRoles.includes(admin.role)) {
        return <Navigate to="/admin/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
