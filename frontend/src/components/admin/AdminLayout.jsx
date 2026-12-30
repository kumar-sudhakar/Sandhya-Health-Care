
import { Outlet, Navigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";

const AdminLayout = () => {
    const token = sessionStorage.getItem("adminToken");

    if (!token) {
        return <Navigate to="/admin/login" replace />;
    }

    return (
        <div className="min-h-screen bg-slate-100 flex">
            <AdminSidebar />

            <main className="flex-1 min-w-0 p-5 md:p-8">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
