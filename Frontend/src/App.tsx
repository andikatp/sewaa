import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "./features/auth/authStore";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "./components/layout/Navbar.tsx";
import LandingPage from "./features/home/LandingPage.tsx";
import RegisterPage from "./features/auth/RegisterPage.tsx";
import VerifyPage from "./features/auth/VerifyPage.tsx";
import LoginPage from "./features/auth/LoginPage.tsx";
import ResetPasswordPage from "./features/auth/ResetPasswordPage.tsx";
import ConfirmResetPasswordPage from "./features/auth/ConfirmResetPasswordPage.tsx";
import ProtectedRoute from "./components/shared/ProtectedRoute.tsx";
import VerifyNotice from "./components/shared/VerifyNotice.tsx";
import ProfilePage from "./features/profile/ProfilePage.tsx";
import VerifyEmailChangePage from "./features/profile/VerifyEmailChangePage.tsx";
import Footer from "./components/layout/Footer.tsx";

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
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
