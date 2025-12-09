import React from 'react';
import logo from '../assets/logo2.png';

const Layout = ({ children, theme }) => {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Top bar */}
            <header
                style={{
                    backgroundColor: 'green',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    borderBottom: `1px solid ${theme.gray[200]}`,
                    height: '64px',
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img
                        src={logo}
                        alt="Logo"
                        style={{
                            height: '48px',
                            width: 'auto',
                            objectFit: 'contain',
                        }}
                    />
                </div>

                {/* Welcome text */}
                <div style={{ fontSize: '14px', color: theme.gray[600] }}>
                    Welcome back, <span style={{ fontWeight: 600, color: 'white' }}>Admin</span>
                </div>
            </header>

            {/* Main content */}
            <main style={{ flex: 1, padding: '24px' }}>{children}</main>
        </div>
    );
};

export default Layout;
