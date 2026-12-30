
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
    const token = localStorage.getItem("adminToken");

    let admin = null;

    try {
        admin = JSON.parse(localStorage.getItem("admin"));
    } catch {
        localStorage.removeItem("admin");
    }

    // Require a valid-looking token and admin role
    if (!token || !admin || admin.role !== "admin") {
        return <Navigate to="/admin/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
