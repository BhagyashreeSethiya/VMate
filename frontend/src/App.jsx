import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import { Linkedin, GithubIcon, Mail } from 'lucide-react';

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
      {/* 1. Ek wrapper jo poori screen ki height lega taaki footer neeche rahe */}
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        
        {/* 2. Main content jo bachi hui saari jagah lega */}
        <div style={{ flex: 1 }}>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/change-password" element={<ChangePassword />} />

            {/* User routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/preferences" element={<ProtectedRoute><Prefrences /></ProtectedRoute>} />
            <Route path="/matches" element={<ProtectedRoute><Matches /></ProtectedRoute>} />
            <Route path="/requests" element={<ProtectedRoute><Requests /></ProtectedRoute>} />

            {/* Admin routes */}
            <Route path="/admin/users" element={<ProtectedRoute roleRequired="admin"><AdminUsers /></ProtectedRoute>} />
            <Route path="/admin/matches" element={<ProtectedRoute roleRequired="admin"><AdminMatches /></ProtectedRoute>} />
            <Route path="/admin/reset-password" element={<ProtectedRoute roleRequired="admin"><AdminResetPassword /></ProtectedRoute>} />
          </Routes>
        </div>

        {/* 3. Global Footer jo har page par end mein dikhega */}
        <footer className="app-footer">
  <div className="social-links">
    <a href="https://www.linkedin.com/in/bhagyashree-sethiya-27bbb4333/" target="_blank" rel="noopener noreferrer" title="LinkedIn">
      <Linkedin size={20} />
    </a>
    <a href="https://github.com/BhagyashreeSethiya" target="_blank" rel="noopener noreferrer" title="GitHub">
      <GithubIcon size={20} />
    </a>
    <a href="mailto:bhagyashreesethiya@gmail.com" title="Email">
      <Mail size={20} />
    </a>
  </div>
  <p>&copy; {new Date().getFullYear()} VMate | Developed by Bhagyashree Sethiya | All Rights Reserved.</p>
</footer>

      </div>
    </Router>
  );
}

export default App;


