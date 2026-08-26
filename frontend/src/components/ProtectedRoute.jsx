import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { token, role } = useContext(AuthContext);

    if (!token) return <Navigate to="/login" replace />;

    if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirect logged-in users attempting restricted paths
        if (role === 'admin') return <Navigate to="/admin" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};
export default ProtectedRoute;
