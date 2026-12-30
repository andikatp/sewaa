import { Toaster } from "@/components/ui/sonner";
import { useEffect } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Footer from "./components/layout/Footer.tsx";
import Navbar from "./components/layout/Navbar.tsx";
import ProtectedRoute from "./components/shared/ProtectedRoute.tsx";
import VerifyNotice from "./components/shared/VerifyNotice.tsx";
import { useAuth } from "./features/auth/authStore";
import ConfirmResetPasswordPage from "./features/auth/ConfirmResetPasswordPage.tsx";
import LoginPage from "./features/auth/LoginPage.tsx";
import RegisterPage from "./features/auth/RegisterPage.tsx";
import TenantRegisterPage from "./features/auth/TenantRegisterPage.tsx";
import ResetPasswordPage from "./features/auth/ResetPasswordPage.tsx";
import VerifyPage from "./features/auth/VerifyPage.tsx";
import BookingListPage from "./features/bookings/pages/BookingListPage.tsx";
import LandingPage from "./features/home/LandingPage.tsx";
import ProfilePage from "./features/profile/ProfilePage.tsx";
import VerifyEmailChangePage from "./features/profile/VerifyEmailChangePage.tsx";
import TenantDashboard from "./features/tenant/TenantDashboard.tsx";
import OverviewPage from "./features/tenant/pages/OverviewPage.tsx";
import PropertiesPage from "./features/tenant/pages/PropertiesPage.tsx";
import PropertyDetailPage from "./features/tenant/pages/PropertyDetailPage.tsx";
import OrdersPage from "./features/tenant/pages/OrdersPage.tsx";
import OrderDetailPage from "./features/tenant/pages/OrderDetailPage.tsx";
import ReviewsPage from "./features/tenant/pages/ReviewsPage.tsx";
import AvailabilityPage from "./features/tenant/pages/AvailabilityPage.tsx";
import ReportsPage from "./features/tenant/pages/ReportsPage.tsx";

function App() {
  const loadSession = useAuth((s) => s.loadSession);
  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  return (
    <Router>
      <Navbar />
      <VerifyNotice />
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register/tenant" element={<TenantRegisterPage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/reset-password/confirm"
          element={<ConfirmResetPasswordPage />}
        />
        <Route
          path="/profile/verify-email"
          element={<VerifyEmailChangePage />}
        />
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/tenant" element={<TenantDashboard />}>
            <Route index element={<OverviewPage />} />
            <Route path="properties" element={<PropertiesPage />} />
            <Route path="properties/:id" element={<PropertyDetailPage />} />

            <Route path="availability" element={<AvailabilityPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>
        </Route>
        <Route path="/bookings" element={<BookingListPage />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
