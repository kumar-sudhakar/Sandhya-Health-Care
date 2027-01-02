
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import {
    lazy,
    Suspense,
} from "react";

import { Toaster } from "react-hot-toast";

// Common Components
import Loader from "./components/common/Loader";

// Lazy-loaded Public Pages
const BookingVerification = lazy(
    () => import("./pages/public/BookingVerification")
);

const PaymentPage = lazy(
    () => import("./pages/public/PaymentPage")
);

const HomePage = lazy(
    () => import("./pages/public/HomePage")
);

// Lazy-loaded Admin Pages
const AdminLogin = lazy(
    () => import("./pages/admin/AdminLogin")
);

const Dashboard = lazy(
    () => import("./pages/admin/Dashboard")
);

const Bookings = lazy(
    () => import("./pages/admin/Bookings")
);

const Services = lazy(
    () => import("./pages/admin/Services")
);

const AdminManagement = lazy(
    () => import("./pages/admin/AdminManagement")
);

// Lazy-loaded Admin Components
const AdminLayout = lazy(
    () => import("./components/admin/AdminLayout")
);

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
                <Suspense
                    fallback={
                        <Loader
                            fullScreen
                            size="lg"
                            text="Loading page..."
                        />
                    }
                >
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

                        {/* Public Booking Payment */}
                        <Route
                            path="/booking/payment/:token"
                            element={<PaymentPage />}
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
                </Suspense>
            </BrowserRouter>
        </>
    );
}

export default App;
