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
        </Route>
        <Route path="/bookings" element={<BookingListPage />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
