import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const AdminLayout = ({ children }) => {
    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'white' }}>
            {children}
        </div>
    );
};
export default AdminLayout;
