import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar.tsx";
import LandingPage from "./features/home/LandingPage.tsx";
import RegisterPage from "./features/auth/RegisterPage.tsx";
import VerifyPage from "./features/auth/VerifyPage.tsx";
import Footer from "./components/layout/Footer.tsx";

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify" element={<VerifyPage />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
