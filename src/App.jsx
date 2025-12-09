// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import Skills from './pages/Skills';
import Settings from './pages/Settings';
import { authUtils } from './services/api';

const theme = {
    primary: {
        50: '#f0fdf4',
        100: '#dcfce7',
        200: '#bbf7d0',
        300: '#86efac',
        400: '#4ade80',
        500: '#22c55e',
        600: '#16a34a',
        700: '#15803d',
        800: '#166534',
        900: '#14532d',
    },
    gray: {
        50: '#f9fafb',
        100: '#f3f4f6',
        200: '#e5e7eb',
        300: '#d1d5db',
        400: '#9ca3af',
        500: '#6b7280',
        600: '#4b5563',
        700: '#374151',
        800: '#1f2937',
        900: '#111827',
    },
};

// ProtectedRoute - allows any authenticated user
const ProtectedRoute = ({ children }) => {
    const isAuthenticated = authUtils.isAuthenticated();
    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }
    return children;
};

// Public route - redirect to dashboard if already authenticated
const PublicRoute = ({ children }) => {
    const isAuthenticated = authUtils.isAuthenticated();
    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }
    return children;
};

function App() {
    return (
        <div
            style={{
                backgroundColor: theme.gray[50],
                minHeight: '100vh',
                fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
        >
            <Router>
                <Routes>
                    {/* Public route for login - redirects to dashboard if already logged in */}
                    <Route
                        path="/"
                        element={
                            <PublicRoute>
                                <AdminLogin />
                            </PublicRoute>
                        }
                    />

                    {/* Protected routes - accessible to any authenticated user */}
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute>
                                <Dashboard theme={theme} user={authUtils.getUser()} />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/employees"
                        element={
                            <ProtectedRoute>
                                <Dashboard theme={theme} user={authUtils.getUser()}>
                                    <Employees theme={theme} />
                                </Dashboard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/projects"
                        element={
                            <ProtectedRoute>
                                <Dashboard theme={theme} user={authUtils.getUser()}>
                                    <Projects theme={theme} />
                                </Dashboard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/tasks"
                        element={
                            <ProtectedRoute>
                                <Dashboard theme={theme} user={authUtils.getUser()}>
                                    <Tasks theme={theme} />
                                </Dashboard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/skills"
                        element={
                            <ProtectedRoute>
                                <Dashboard theme={theme} user={authUtils.getUser()}>
                                    <Skills theme={theme} />
                                </Dashboard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <ProtectedRoute>
                                <Dashboard theme={theme} user={authUtils.getUser()}>
                                    <Settings theme={theme} />
                                </Dashboard>
                            </ProtectedRoute>
                        }
                    />

                    {/* Catch all route - redirect to dashboard */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </Router>
        </div>
    );
}

export default App;