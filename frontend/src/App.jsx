import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import DonorDashboard from './pages/DonorDashboard';
import NGODashboard from './pages/NGODashboard';

const ProtectedRoute = ({ children, targetRole }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token) return <Navigate to="/" />;
  if (targetRole && user.role !== targetRole) return <Navigate to="/" />;

  return children;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Auth />} />
          <Route
            path="/donor-dashboard"
            element={
              <ProtectedRoute targetRole="DONOR">
                <DonorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ngo-dashboard"
            element={
              <ProtectedRoute targetRole="NGO">
                <NGODashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
