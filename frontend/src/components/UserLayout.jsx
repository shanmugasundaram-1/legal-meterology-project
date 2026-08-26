import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const UserLayout = ({ children }) => {
    const { logout } = useContext(AuthContext);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-primary)', color: 'white' }}>
            <header style={{ padding: '16px 32px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Legal Metrology Portal</h2>
                <button onClick={logout} style={{ padding: '8px 16px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', borderRadius: '6px' }}>Sign Out</button>
            </header>
            <main style={{ flex: 1, padding: '32px' }}>
                {children}
            </main>
        </div>
    );
};
export default UserLayout;
