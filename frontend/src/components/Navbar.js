import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav>
            <Link to="/dashboard">Dashboard</Link>
            {(user?.role === 'admin' || user?.role === 'logistics_officer') && (
                <>
                    <Link to="/purchases">Purchases</Link>
                    <Link to="/transfers">Transfers</Link>
                </>
            )}
            {(user?.role === 'admin' || user?.role === 'base_commander') && (
                <>
                    <Link to="/assignments">Assignments</Link>
                    <Link to="/expenditures">Expenditures</Link>
                </>
            )}
            <button onClick={handleLogout}>Logout</button>
        </nav>
    );
};

export default Navbar;