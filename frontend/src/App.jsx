import {BrowserRouter as Router, Routes, Route} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Prefrences from "./pages/Preferences";
import Matches from "./pages/Matches";
import Requests from "./pages/Requests";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ChangePassword from "./pages/ChangePassword";

//Admin pages
import AdminUsers from "./pages/AdminUsers";
import AdminMatches from "./pages/AdminMatches";
import AdminResetPassword from "./pages/AdminResetPassword";


import ProtectedRoute from "./components/ProtectedRoute";
import VerifyEmail from "./pages/VerifyEmail";

function App() {
  return (
    <Router>
      <Routes>

        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/change-password"element={<ChangePassword />}/>

        {/* User routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
        <Route path="/preferences" element={
          <ProtectedRoute>
            <Prefrences />
          </ProtectedRoute>
          } />
        <Route path="/matches" element={
            <ProtectedRoute>
          <Matches />
          </ProtectedRoute>
          } />
        <Route path="/requests" element={
            <ProtectedRoute>
              <Requests />
            </ProtectedRoute>
          } />

        {/* Admin routes */}
        <Route path="/admin/users" element={
          <ProtectedRoute roleRequired="admin">
            <AdminUsers />
          </ProtectedRoute>
          } />
        <Route path="/admin/matches" element={
          <ProtectedRoute roleRequired="admin">
            <AdminMatches />
          </ProtectedRoute>
          } />
          <Route path="/admin/reset-password" element={
            <ProtectedRoute roleRequired="admin">
              <AdminResetPassword />
             </ProtectedRoute>
            }/>

        
      </Routes>

    </Router>
  );
}
export default App;