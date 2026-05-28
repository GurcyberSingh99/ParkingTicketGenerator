import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import BookingPage from './pages/BookingPage';
import ParkingPassPage from './pages/ParkingPassPage';
import LoginPage from './pages/LoginPage';
import ScannerPage from './pages/ScannerPage';
import AdminDashboard from './pages/AdminDashboard';
import LiveMapPage from './pages/LiveMapPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<BookingPage />} />
          <Route path="/map" element={<LiveMapPage />} />
          <Route path="/pass" element={<ParkingPassPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/scanner" element={<ScannerPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
