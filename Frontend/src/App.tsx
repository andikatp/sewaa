import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "./features/auth/authStore";
import Navbar from "./components/layout/Navbar.tsx";
import LandingPage from "./features/home/LandingPage.tsx";
import RegisterPage from "./features/auth/RegisterPage.tsx";
import VerifyPage from "./features/auth/VerifyPage.tsx";
import LoginPage from "./features/auth/LoginPage.tsx";
import Footer from "./components/layout/Footer.tsx";

function App() {
  const loadSession = useAuth((s) => s.loadSession);
  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
