
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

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
                        {/* Admin Dashboard */}
                        <Route
                            path="dashboard"
                            element={<Dashboard />}
                        />

                        {/* Bookings Management */}
                        <Route
                            path="bookings"
                            element={<Bookings />}
                        />

                        {/* Services Management */}
                        <Route
                            path="services"
                            element={<Services />}
                        />

                        {/* Admin Management */}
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
    );
}

export default App;
