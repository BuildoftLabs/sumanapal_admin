import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import DashboardLayout from "./components/DashboardLayout";
import Hero from "./pages/Hero";
import Services from "./pages/Services";
import Reviews from "./pages/Reviews";
import Transformations from "./pages/Transformations";
import Leads from "./pages/Leads";
import Faqs from "./pages/Faqs";
import Blogs from "./pages/Blogs";
import Offers from "./pages/Offers";
import TickerTape from "./pages/TickerTape";
import Categories from "./pages/Categories";
import About from "./pages/About";

function PrivateRoute({ children }) {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/leads" replace />} />
        <Route path="hero" element={<Hero />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="transformations" element={<Transformations />} />
        <Route path="leads" element={<Leads />} />
        <Route path="faqs" element={<Faqs />} />
        <Route path="blogs" element={<Blogs />} />
        <Route path="offers" element={<Offers />} />
        <Route path="ticker" element={<TickerTape />} />
        <Route path="categories" element={<Categories />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
