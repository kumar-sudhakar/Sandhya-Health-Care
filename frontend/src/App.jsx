
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

// Public Pages
import BookingVerification from "./pages/public/BookingVerification";
import HomePage from "./pages/public/HomePage";

// Admin Pages
import AdminLogin from "./pages/admin/AdminLogin";
import Dashboard from "./pages/admin/Dashboard";
import Bookings from "./pages/admin/Bookings";
import Services from "./pages/admin/Services";
import AdminManagement from "./pages/admin/AdminManagement";

// Admin Components
import AdminLayout from "./components/admin/AdminLayout";

// Route Protection
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
    return (
        <>
            <Toaster
                position="top-right"
                reverseOrder={false}
                toastOptions={{
                    duration: 3500,
                    style: {
                        borderRadius: "10px",
                        background: "#ffffff",
                        color: "#333333",
                        padding: "14px 16px",
                        fontSize: "14px",
                    },
                    success: {
                        duration: 3000,
                        iconTheme: {
                            primary: "#16a34a",
                            secondary: "#ffffff",
                        },
                    },
                    error: {
                        duration: 4000,
                        iconTheme: {
                            primary: "#dc2626",
                            secondary: "#ffffff",
                        },
                    },
                }}
            />

            <BrowserRouter>
                <Routes>
                    {/* Public Website */}
                    <Route
                        path="/"
                        element={<HomePage />}
                    />

                    {/* Public Booking QR Verification */}
                    <Route
                        path="/booking/verify/:token"
                        element={<BookingVerification />}
                    />

                    {/* Admin Login */}
                    <Route
                        path="/admin/login"
                        element={<AdminLogin />}
                    />

                    {/* Protected Admin Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="/admin"
                            element={<AdminLayout />}
                        >
                            <Route
                                path="dashboard"
                                element={<Dashboard />}
                            />

                            <Route
                                path="bookings"
                                element={<Bookings />}
                            />

                            <Route
                                path="services"
                                element={<Services />}
                            />

                            <Route
                                path="admins"
                                element={<AdminManagement />}
                            />
                        </Route>
                    </Route>

                    {/* Redirect Unknown Routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />
                </Routes>
            </BrowserRouter>
        </>
    );
}

export default App;
