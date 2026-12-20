import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthModal from './components/auth/AuthModal';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Toast from './components/common/Toast';
import HomePage from './pages/HomePage';
import ListingDetailPage from './pages/ListingDetailPage';
import TripsPage from './pages/TripsPage';
import WishlistsPage from './pages/WishlistsPage';
import HostDashboardPage from './pages/HostDashboardPage';
import ListingFormPage from './pages/ListingFormPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/listings/:id" element={<ListingDetailPage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/wishlists" element={<WishlistsPage />} />
          <Route path="/host" element={<HostDashboardPage />} />
          <Route
            path="/host/new"
            element={
              <ProtectedRoute>
                <ListingFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/edit/:id"
            element={
              <ProtectedRoute>
                <ListingFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AuthModal />
        <Toast />
      </BrowserRouter>
    </AuthProvider>
  );
}
