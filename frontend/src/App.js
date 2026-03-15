import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Purchases from './pages/Purchases';
import Transfers from './pages/Transfers';
import Assignments from './pages/Assignments';
import Expenditures from './pages/Expenditures';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Navbar />
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/purchases" element={<PrivateRoute allowedRoles={['admin','logistics_officer']}><Purchases /></PrivateRoute>} />
                    <Route path="/transfers" element={<PrivateRoute allowedRoles={['admin','logistics_officer']}><Transfers /></PrivateRoute>} />
                    <Route path="/assignments" element={<PrivateRoute allowedRoles={['admin','base_commander']}><Assignments /></PrivateRoute>} />
                    <Route path="/expenditures" element={<PrivateRoute allowedRoles={['admin','base_commander']}><Expenditures /></PrivateRoute>} />
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;