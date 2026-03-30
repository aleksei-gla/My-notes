import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Landing } from '@/pages/Landing';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Dashboard } from '@/pages/Dashboard';
import { Profile } from '@/pages/Profile';
import { Billing } from '@/pages/Billing';
import { PartsRequests } from '@/pages/PartsRequests';
import { CreatePartRequest } from '@/pages/CreatePartRequest';
import { SupplierResponses } from '@/pages/SupplierResponses';
import { Chat } from '@/pages/Chat';
import { Notifications } from '@/pages/Notifications';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={
            <ProtectedRoute>
              <Billing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parts-requests"
          element={
            <ProtectedRoute>
              <PartsRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parts-requests/new"
          element={
            <ProtectedRoute>
              <CreatePartsEnquiry />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parts-requests/:requestId/respond"
          element={
            <ProtectedRoute>
              <SupplierResponseForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/supplier-responses"
          element={
            <ProtectedRoute>
              <SupplierResponses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
