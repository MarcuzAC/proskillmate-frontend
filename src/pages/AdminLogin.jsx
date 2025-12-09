import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI, authUtils } from "../services/api";

const AdminLogin = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [CURRENT_USER, setCurrentUser] = useState(null);
    const [credentials, setCredentials] = useState({
        username: "",
        password: ""
    });
    const [hoveredField, setHoveredField] = useState(null);
    const navigate = useNavigate();

    // Check if user is already authenticated on component mount
    useEffect(() => {
        checkCurrentUser();
    }, []);

    const checkCurrentUser = async () => {
        try {
            const token = authUtils.getToken();
            if (!token) {
                console.log("No token found in localStorage");
                return;
            }

            const response = await authAPI.getCurrentUser();
            console.log("Current user response:", response);

            if (response.data) {
                setCurrentUser(response.data);
                setSuccess(`Welcome back, ${response.data.firstName}!`);

                console.log("User already authenticated, redirecting to dashboard...");
                setTimeout(() => {
                    console.log("Executing auto-redirect to dashboard");
                    navigate("/dashboard");
                }, 1500);
            }
        } catch (error) {
            console.log("No current user session:", error.message);
            authUtils.removeToken();
            authUtils.removeUser();
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCredentials(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            console.log("Starting Active Directory authentication...");
            // Use the correct login endpoint
            const response = await authAPI.login(credentials);

            if (response.status === 200) {
                const userData = response.data.user;
                const token = response.data.token;

                setCurrentUser(userData);
                setSuccess(`Welcome, ${userData.firstName}! Login successful.`);

                // Use authUtils for consistent token management
                authUtils.setUser(userData);
                authUtils.setToken(token);

                setTimeout(() => {
                    navigate("/dashboard", { replace: true });
                }, 1500);
            }
        } catch (error) {
            console.error("AD login error:", error);
            if (error.response?.status === 401) {
                setError("Invalid Active Directory credentials. Please check your username and password.");
            } else if (error.response?.status === 403) {
                setError("Access denied. Your account does not have admin privileges.");
            } else if (error.response?.status === 404) {
                setError("User not found in Active Directory. Please contact IT support.");
            } else {
                setError("Login failed. Please try again or contact IT support.");
            }
        } finally {
            setLoading(false);
        }
    };

    const getInputContainerStyle = (fieldName) => {
        const isHovered = hoveredField === fieldName;
        const hasValue = credentials[fieldName].length > 0;
        const isFocused = document.activeElement?.name === fieldName;

        return {
            position: 'relative',
            borderBottom: `2px solid ${isHovered || isFocused ? theme.primary[500] : theme.gray[300]}`,
            transition: 'all 0.3s ease',
            transform: isHovered ? 'translateY(-1px)' : 'translateY(0)',
            boxShadow: isHovered ? `0 4px 12px rgba(16, 185, 129, 0.15)` : 'none',
            borderRadius: '4px 4px 0 0',
            backgroundColor: isHovered ? 'rgba(16, 185, 129, 0.02)' : 'transparent',
            padding: isHovered ? '0 8px' : '0',
            marginBottom: isHovered ? '25px' : '25px'
        };
    };

    const getInputStyle = (fieldName) => {
        const isHovered = hoveredField === fieldName;

        return {
            width: '100%',
            padding: '12px 0',
            border: 'none',
            outline: 'none',
            backgroundColor: 'transparent',
            fontSize: '16px',
            color: theme.gray[800],
            fontFamily: '"Poppins", sans-serif',
            transition: 'all 0.3s ease',
            transform: isHovered ? 'scale(1.02)' : 'scale(1)',
        };
    };

    const getLabelStyle = (fieldName) => {
        const isHovered = hoveredField === fieldName;
        const hasValue = credentials[fieldName].length > 0;

        return {
            position: 'absolute',
            top: '12px',
            left: '0',
            fontSize: '16px',
            color: isHovered ? theme.primary[500] : theme.gray[500],
            transition: 'all 0.3s ease',
            pointerEvents: 'none',
            transform: hasValue ? 'translateY(-20px) scale(0.85)' : 'translateY(0) scale(1)',
            transformOrigin: 'left top',
            fontWeight: isHovered ? '500' : '400',
            fontFamily: '"Poppins", sans-serif'
        };
    };

    const theme = {
        primary: {
            50: '#ecfdf5',
            100: '#d1fae5',
            200: '#a7f3d0',
            300: '#6ee7b7',
            400: '#34d399',
            500: '#10b981',
            600: '#059669',
            700: '#047857',
            800: '#065f46',
            900: '#064e3b',
            950: '#022c22',
        },
        accent: {
            gold: '#d4af37',
            lightGold: '#f7e98e',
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
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Add Poppins font import */}
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
                    
                    /* Custom hover animations */
                    @keyframes float {
                        0%, 100% { transform: translateY(0px); }
                        50% { transform: translateY(-2px); }
                    }
                    
                    .input-hover-effect {
                        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    
                    .input-hover-effect:hover {
                        animation: float 2s ease-in-out infinite;
                    }
                `}
            </style>

            {/* Left Container - Logo and Information */}
            <div style={{
                flex: '1',
                background: `linear-gradient(135deg, ${theme.primary[900]} 0%, ${theme.primary[800]} 100%)`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                padding: '60px 40px',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Background Pattern */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundImage: `radial-gradient(circle at 20% 80%, ${theme.primary[700]} 0%, transparent 50%)`,
                    opacity: 0.4
                }}></div>

                {/* Logo and Content */}
                <div style={{
                    position: 'relative',
                    zIndex: 2,
                    textAlign: 'center',
                    color: 'white',
                    maxWidth: '480px'
                }}>
                    <img
                        src="/src/assets/logo2.png"
                        alt="MRA Logo"
                        style={{
                            height: '80px',
                            marginBottom: '30px',
                            filter: 'brightness(0) invert(1)',
                            transition: 'transform 0.3s ease'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        onError={(e) => {
                            e.target.style.display = 'none';
                        }}
                    />

                    <h1 style={{
                        fontSize: '42px',
                        fontWeight: '700',
                        margin: '0 0 16px 0',
                        background: `linear-gradient(135deg, #ffffff 0%, ${theme.primary[200]} 100%)`,
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        color: 'transparent',
                        lineHeight: '1.2',
                        fontFamily: '"Poppins", sans-serif',
                        transition: 'all 0.3s ease'
                    }}
                        onMouseEnter={(e) => e.target.style.background = `linear-gradient(135deg, ${theme.accent.lightGold} 0%, ${theme.primary[100]} 100%)`}
                        onMouseLeave={(e) => e.target.style.background = `linear-gradient(135deg, #ffffff 0%, ${theme.primary[200]} 100%)`}
                    >
                        MRA Employee Portal
                    </h1>

                    <p style={{
                        fontSize: '18px',
                        color: theme.primary[200],
                        margin: '0 0 40px 0',
                        lineHeight: '1.6',
                        fontWeight: '500',
                        fontFamily: '"Poppins", sans-serif',
                        transition: 'color 0.3s ease'
                    }}
                        onMouseEnter={(e) => e.target.style.color = theme.primary[100]}
                        onMouseLeave={(e) => e.target.style.color = theme.primary[200]}
                    >
                        Secure access to MRA's administrative dashboard and management tools.
                    </p>

                    {/* Features List */}
                    <div style={{
                        textAlign: 'left',
                        marginTop: '50px'
                    }}>
                        {[ 'Employee Management System', 'Real-time Project Analytics'].map((feature, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginBottom: '20px',
                                    fontSize: '16px',
                                    color: theme.primary[100],
                                    fontFamily: '"Poppins", sans-serif',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer',
                                    padding: '8px 12px',
                                    borderRadius: '6px'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.color = theme.accent.lightGold;
                                    e.target.style.backgroundColor = 'rgba(212, 175, 55, 0.1)';
                                    e.target.style.transform = 'translateX(8px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.color = theme.primary[100];
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.transform = 'translateX(0)';
                                }}
                            >
                                <div style={{
                                    width: '8px',
                                    height: '8px',
                                    backgroundColor: theme.accent.gold,
                                    borderRadius: '50%',
                                    marginRight: '15px',
                                    transition: 'all 0.3s ease'
                                }}></div>
                                {feature}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Container - Login Form */}
            <div style={{
                flex: '1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px',
                backgroundColor: theme.gray[50]
            }}>
                <div style={{
                    width: '100%',
                    maxWidth: '400px'
                }}>
                    {/* Header */}
                    <div style={{ marginBottom: '40px' }}>
                        <h2 style={{
                            fontSize: '28px',
                            fontWeight: '600',
                            color: theme.gray[900],
                            margin: '0 0 8px 0',
                            fontFamily: '"Poppins", sans-serif',
                            transition: 'all 0.3s ease'
                        }}
                            onMouseEnter={(e) => e.target.style.color = theme.primary[600]}
                            onMouseLeave={(e) => e.target.style.color = theme.gray[900]}
                        >
                            Admin Login
                        </h2>
                        <p style={{
                            color: theme.gray[600],
                            fontSize: '16px',
                            margin: 0,
                            fontFamily: '"Poppins", sans-serif',
                            transition: 'color 0.3s ease'
                        }}
                            onMouseEnter={(e) => e.target.style.color = theme.primary[500]}
                            onMouseLeave={(e) => e.target.style.color = theme.gray[600]}
                        >
                            Enter your MRA credentials
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleFormSubmit}>
                        <div style={{ marginBottom: '30px' }}>
                            {/* Username Field */}
                            <div
                                className="input-hover-effect"
                                style={getInputContainerStyle('username')}
                                onMouseEnter={() => setHoveredField('username')}
                                onMouseLeave={() => setHoveredField(null)}
                            >
                                <input
                                    type="text"
                                    name="username"
                                    value={credentials.username}
                                    onChange={handleInputChange}
                                    disabled={loading}
                                    required
                                    style={getInputStyle('username')}
                                    onFocus={(e) => {
                                        setHoveredField('username');
                                    }}
                                    onBlur={() => {
                                        setHoveredField(null);
                                    }}
                                />
                                <label style={getLabelStyle('username')}>
                                    Username
                                </label>
                            </div>

                            {/* Password Field */}
                            <div
                                className="input-hover-effect"
                                style={getInputContainerStyle('password')}
                                onMouseEnter={() => setHoveredField('password')}
                                onMouseLeave={() => setHoveredField(null)}
                            >
                                <input
                                    type="password"
                                    name="password"
                                    value={credentials.password}
                                    onChange={handleInputChange}
                                    disabled={loading}
                                    required
                                    style={getInputStyle('password')}
                                    onFocus={(e) => {
                                        setHoveredField('password');
                                    }}
                                    onBlur={() => {
                                        setHoveredField(null);
                                    }}
                                />
                                <label style={getLabelStyle('password')}>
                                    Password
                                </label>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    backgroundColor: theme.primary[600],
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    transition: 'all 0.3s ease',
                                    opacity: loading ? 0.7 : 1,
                                    fontFamily: '"Poppins", sans-serif',
                                    transform: 'translateY(0)',
                                    boxShadow: `0 4px 14px 0 rgba(16, 185, 129, 0.3)`
                                }}
                                onMouseEnter={(e) => {
                                    if (!loading) {
                                        e.target.style.transform = 'translateY(-2px)';
                                        e.target.style.boxShadow = `0 6px 20px 0 rgba(16, 185, 129, 0.4)`;
                                        e.target.style.backgroundColor = theme.primary[700];
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!loading) {
                                        e.target.style.transform = 'translateY(0)';
                                        e.target.style.boxShadow = `0 4px 14px 0 rgba(16, 185, 129, 0.3)`;
                                        e.target.style.backgroundColor = theme.primary[600];
                                    }
                                }}
                                onMouseDown={(e) => {
                                    if (!loading) {
                                        e.target.style.transform = 'translateY(0)';
                                        e.target.style.boxShadow = `0 2px 8px 0 rgba(16, 185, 129, 0.3)`;
                                    }
                                }}
                            >
                                {loading ? (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                        <div style={{
                                            width: '16px',
                                            height: '16px',
                                            border: '2px solid transparent',
                                            borderTop: '2px solid white',
                                            borderRadius: '50%',
                                            animation: 'spin 1s linear infinite'
                                        }}></div>
                                        Authenticating...
                                    </div>
                                ) : (
                                    'Sign In'
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Messages */}
                    {error && (
                        <div style={{
                            backgroundColor: 'rgba(220, 38, 38, 0.05)',
                            border: `1px solid rgba(220, 38, 38, 0.2)`,
                            color: '#dc2626',
                            padding: '16px',
                            borderRadius: '8px',
                            marginTop: '20px',
                            fontSize: '14px',
                            textAlign: 'center',
                            fontFamily: '"Poppins", sans-serif',
                            transition: 'all 0.3s ease',
                            transform: 'scale(1)'
                        }}
                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        >
                            {error}
                        </div>
                    )}

                    {success && (
                        <div style={{
                            backgroundColor: 'rgba(34, 197, 94, 0.05)',
                            border: `1px solid rgba(34, 197, 94, 0.2)`,
                            color: '#16a34a',
                            padding: '16px',
                            borderRadius: '8px',
                            marginTop: '20px',
                            fontSize: '14px',
                            textAlign: 'center',
                            fontFamily: '"Poppins", sans-serif',
                            transition: 'all 0.3s ease',
                            transform: 'scale(1)'
                        }}
                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        >
                            {success}
                        </div>
                    )}

                    {/* Footer Note */}
                    <div style={{
                        marginTop: '30px',
                        paddingTop: '20px',
                        borderTop: `1px solid ${theme.gray[200]}`,
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                    }}
                        onMouseEnter={(e) => e.target.style.borderTopColor = theme.primary[300]}
                        onMouseLeave={(e) => e.target.style.borderTopColor = theme.gray[200]}
                    >
                        <p style={{
                            color: theme.gray[500],
                            fontSize: '12px',
                            margin: 0,
                            fontFamily: '"Poppins", sans-serif',
                            transition: 'color 0.3s ease'
                        }}
                            onMouseEnter={(e) => e.target.style.color = theme.primary[500]}
                            onMouseLeave={(e) => e.target.style.color = theme.gray[500]}
                        >
                            
                        </p>
                    </div>
                </div>
            </div>

            <style>
                {`
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                `}
            </style>
        </div>
    );
};

export default AdminLogin;