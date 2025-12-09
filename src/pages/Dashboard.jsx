/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import {
    Users,
    FolderKanban,
    CheckSquare,
    AlertTriangle,
    TrendingUp,
    LayoutDashboard,
    Settings,
    LogOut,
    BarChart3,
    Clock,
    Calendar
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { employeeAPI, projectAPI, taskAPI, authUtils } from '../services/api';

// Theme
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

// ====== Sidebar Component ======
const Sidebar = ({ user }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const links = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'People', path: '/employees', icon: Users },
        { name: 'Projects', path: '/projects', icon: FolderKanban },
        { name: 'Tasks', path: '/tasks', icon: CheckSquare },
        { name: 'Skills', path: '/skills', icon: TrendingUp },
        { name: 'Settings', path: '/settings', icon: Settings }
    ];

    const handleLogout = () => {
        authUtils.logout();
        navigate('/');
    };

    return (
        <aside
            style={{
                width: '240px',
                height: '100vh',
                background: `linear-gradient(135deg, ${theme.primary[800]} 0%, ${theme.primary[700]} 100%)`,
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                padding: '20px',
                position: 'sticky',
                top: 0,
                fontFamily: '"Poppins", sans-serif',
                boxShadow: '2px 0 8px rgba(0,0,0,0.1)'
            }}
        >
            {/* Logo */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '30px' }}>
                <img
                    src="/src/assets/logo2.png"
                    alt="MRA Logo"
                    style={{
                        height: '60px',
                        filter: 'brightness(0) invert(1)',
                        transition: 'transform 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                    }}
                />
                <div
                    style={{
                        display: 'none',
                        textAlign: 'center',
                        color: 'white'
                    }}
                >
                    <div style={{ fontSize: '24px', fontWeight: '700' }}>MRA</div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>Employee Portal</div>
                </div>
            </div>

            {/* User Info */}
            <div style={{
                textAlign: 'center',
                marginBottom: '32px',
                padding: '16px',
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: '12px',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)'
            }}>
                <div style={{ fontSize: '16px', fontWeight: '600' }}>
                    {user?.firstName} {user?.lastName}
                </div>
                <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>
                    {user?.position}
                </div>
                <div style={{ fontSize: '11px', opacity: 0.6, marginTop: '2px' }}>
                    {user?.department}
                </div>
            </div>

            {/* Navigation */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                {links.map(({ name, path, icon: Icon }) => {
                    const active = location.pathname === path;
                    return (
                        <Link
                            key={name}
                            to={path}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                textDecoration: 'none',
                                color: active ? theme.primary[900] : 'white',
                                backgroundColor: active ? theme.primary[100] : 'transparent',
                                transition: 'all 0.3s ease',
                                fontFamily: '"Poppins", sans-serif',
                                fontWeight: '500',
                                border: active ? `1px solid ${theme.primary[200]}` : '1px solid transparent'
                            }}
                            onMouseEnter={(e) => {
                                if (!active) {
                                    e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                                    e.target.style.transform = 'translateX(4px)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!active) {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.transform = 'translateX(0)';
                                }
                            }}
                        >
                            <Icon size={20} />
                            <span>{name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Logout Button */}
            <button
                onClick={handleLogout}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontFamily: '"Poppins", sans-serif',
                    fontWeight: '500',
                    marginTop: 'auto',
                    backdropFilter: 'blur(10px)'
                }}
                onMouseEnter={(e) => {
                    e.target.style.backgroundColor = 'rgba(255,255,255,0.2)';
                    e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                    e.target.style.transform = 'translateY(0)';
                }}
            >
                <LogOut size={20} />
                <span>Logout</span>
            </button>
        </aside>
    );
};

// ====== StatCard Component ======
const StatCard = ({ title, value, icon: Icon, color, trend }) => {
    const colorMap = {
        blue: { bg: '#dbeafe', text: '#1e40af', icon: '#3b82f6' },
        green: { bg: theme.primary[50], text: theme.primary[700], icon: theme.primary[500] },
        orange: { bg: '#fed7aa', text: '#c2410c', icon: '#ea580c' },
        red: { bg: '#fecaca', text: '#dc2626', icon: '#ef4444' }
    };

    const colors = colorMap[color] || colorMap.green;

    return (
        <div
            style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                border: `1px solid ${theme.gray[200]}`,
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                fontFamily: '"Poppins", sans-serif',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-4px)';
                e.target.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
            }}
            onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
            }}
        >
            {/* Background accent */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: `linear-gradient(90deg, ${colors.icon} 0%, ${colors.bg} 100%)`,
                opacity: 0.6
            }}></div>

            <div
                style={{
                    backgroundColor: colors.bg,
                    borderRadius: '12px',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.3s ease'
                }}
            >
                <Icon size={28} color={colors.icon} />
            </div>
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', color: theme.gray[600], fontWeight: '500', marginBottom: '4px' }}>
                    {title}
                </div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: theme.gray[900], marginBottom: '4px' }}>
                    {value}
                </div>
                {trend && (
                    <div
                        style={{
                            fontSize: '12px',
                            color: trend.isPositive ? theme.primary[600] : '#dc2626',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: '500'
                        }}
                    >
                        <TrendingUp size={12} />
                        {trend.isPositive ? '+' : ''}
                        {trend.value}% from last month
                    </div>
                )}
            </div>
        </div>
    );
};

// ====== Get Greeting Function ======
const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
};

// ====== Format Time Ago Function ======
const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return date.toLocaleDateString();
};

// ====== Dashboard Component ======
const Dashboard = ({ children }) => {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        activeProjects: 0,
        pendingTasks: 0,
        overdueTasks: 0
    });
    const [recentActivities, setRecentActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const location = useLocation();
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const currentUser = authUtils.getUser();
        setUser(currentUser);

        // Update time every minute
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000);

        // Only fetch dashboard data if we're on the dashboard page
        if (location.pathname === '/dashboard') {
            fetchDashboardData();
        } else {
            setLoading(false);
        }

        return () => clearInterval(timer);
    }, [location.pathname]);

    const fetchDashboardData = async () => {
        try {
            const [employees, projects, tasks, overdueTasks] = await Promise.all([
                employeeAPI.getAll(),
                projectAPI.getAll(),
                taskAPI.getAll(),
                taskAPI.getOverdue()
            ]);

            const activeProjects = projects.data.filter(
                (p) => p.status === 'InProgress' || p.status === 'Planning'
            ).length;

            const pendingTasks = tasks.data.filter(
                (t) => t.status === 'NotStarted' || t.status === 'InProgress'
            ).length;

            setStats({
                totalEmployees: employees.data.length,
                activeProjects,
                pendingTasks,
                overdueTasks: overdueTasks.data.length
            });

            // Generate recent activities from actual data
            const activities = generateRecentActivities(employees.data, projects.data, tasks.data);
            setRecentActivities(activities);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const generateRecentActivities = (employees, projects, tasks) => {
        const activities = [];

        // Recent projects
        const recentProjects = projects
            .sort((a, b) => new Date(b.createdDate || b.startDate) - new Date(a.createdDate || a.startDate))
            .slice(0, 2);

        recentProjects.forEach(project => {
            activities.push({
                activity: `New project "${project.name}" created`,
                time: getTimeAgo(project.createdDate || project.startDate),
                type: 'project'
            });
        });

        // Recent employees
        const recentEmployees = employees
            .sort((a, b) => new Date(b.hireDate) - new Date(a.hireDate))
            .slice(0, 2);

        recentEmployees.forEach(employee => {
            activities.push({
                activity: `New employee ${employee.firstName} ${employee.lastName} onboarded`,
                time: getTimeAgo(employee.hireDate),
                type: 'employee'
            });
        });

        // Completed tasks
        const completedTasks = tasks
            .filter(task => task.status === 'Completed')
            .sort((a, b) => new Date(b.updatedDate || b.dueDate) - new Date(a.updatedDate || a.dueDate))
            .slice(0, 2);

        completedTasks.forEach(task => {
            activities.push({
                activity: `Task "${task.title}" completed`,
                time: getTimeAgo(task.updatedDate || task.dueDate),
                type: 'task'
            });
        });

        // Overdue tasks
        const overdueTasks = tasks
            .filter(task => new Date(task.dueDate) < new Date() && task.status !== 'Completed')
            .slice(0, 1);

        overdueTasks.forEach(task => {
            activities.push({
                activity: `Task "${task.title}" is overdue`,
                time: getTimeAgo(task.dueDate),
                type: 'overdue'
            });
        });

        // Sort all activities by time (newest first) and take top 5
        return activities
            .sort((a, b) => new Date(b.time) - new Date(a.time))
            .slice(0, 5);
    };

    // If we have children (other pages), render them with the sidebar
    if (children) {
        return (
            <div style={{ display: 'flex', fontFamily: '"Poppins", sans-serif' }}>
                <style>
                    {`
                        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
                    `}
                </style>

                {/* Sidebar */}
                <Sidebar user={user} />

                {/* Main Content - Render children */}
                <main
                    style={{
                        flex: 1,
                        padding: '32px',
                        backgroundColor: theme.gray[50],
                        minHeight: '100vh',
                        fontFamily: '"Poppins", sans-serif'
                    }}
                >
                    {children}
                </main>
            </div>
        );
    }

    // Otherwise, render the dashboard content
    if (loading) {
        return (
            <div style={{ display: 'flex', fontFamily: '"Poppins", sans-serif' }}>
                <Sidebar user={user} />
                <main
                    style={{
                        flex: 1,
                        padding: '32px',
                        backgroundColor: theme.gray[50],
                        minHeight: '100vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: '"Poppins", sans-serif'
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '16px'
                        }}
                    >
                        <div
                            style={{
                                width: '60px',
                                height: '60px',
                                border: '3px solid transparent',
                                borderTop: `3px solid ${theme.primary[500]}`,
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite'
                            }}
                        ></div>
                        <div style={{ color: theme.gray[600], fontSize: '16px', fontWeight: '500' }}>
                            Loading dashboard...
                        </div>
                    </div>
                </main>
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
    }

    const greeting = getGreeting();
    const formattedTime = currentTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    return (
        <div style={{ display: 'flex', fontFamily: '"Poppins", sans-serif' }}>
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
                `}
            </style>

            {/* Sidebar */}
            <Sidebar user={user} />

            {/* Main Content */}
            <main
                style={{
                    flex: 1,
                    padding: '32px',
                    backgroundColor: theme.gray[50],
                    minHeight: '100vh',
                    fontFamily: '"Poppins", sans-serif'
                }}
            >
                {/* Welcome Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '16px'
                    }}>
                        <div>
                            <h1
                                style={{
                                    fontSize: '28px',
                                    fontWeight: '700',
                                    color: theme.gray[900],
                                    margin: '0 0 8px 0',
                                    fontFamily: '"Poppins", sans-serif',
                                    background: `linear-gradient(135deg, ${theme.primary[500]} 0%, ${theme.primary[600]} 100%)`,
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    color: 'transparent'
                                }}
                            >
                                {greeting}, {user?.firstName}!
                            </h1>
                            <p
                                style={{
                                    color: theme.gray[600],
                                    fontSize: '16px',
                                    margin: 0,
                                    fontFamily: '"Poppins", sans-serif'
                                }}
                            >
                                Here's what's happening today. It's currently {formattedTime}.
                            </p>
                        </div>
                        <div style={{
                            backgroundColor: 'white',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            border: `1px solid ${theme.gray[200]}`,
                            textAlign: 'center'
                        }}>
                            <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>
                                Today
                            </div>
                            <div style={{ fontSize: '14px', color: theme.gray[700], fontWeight: '600' }}>
                                {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Section */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '24px',
                        marginBottom: '32px'
                    }}
                >
                    <StatCard
                        title="Total Employees"
                        value={stats.totalEmployees}
                        icon={Users}
                        color="blue"
                        trend={{ value: 12, isPositive: true }}
                    />
                    <StatCard
                        title="Active Projects"
                        value={stats.activeProjects}
                        icon={FolderKanban}
                        color="green"
                        trend={{ value: 5, isPositive: true }}
                    />
                    <StatCard
                        title="Pending Tasks"
                        value={stats.pendingTasks}
                        icon={CheckSquare}
                        color="orange"
                        trend={{ value: 8, isPositive: false }}
                    />
                    <StatCard
                        title="Overdue Tasks"
                        value={stats.overdueTasks}
                        icon={AlertTriangle}
                        color="red"
                        trend={{ value: 3, isPositive: false }}
                    />
                </div>

                {/* Quick Actions */}
                <div
                    style={{
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        padding: '28px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                        border: `1px solid ${theme.gray[200]}`,
                        marginBottom: '32px',
                        fontFamily: '"Poppins", sans-serif'
                    }}
                >
                    <h3
                        style={{
                            fontSize: '20px',
                            fontWeight: '600',
                            color: theme.gray[900],
                            marginBottom: '20px',
                            fontFamily: '"Poppins", sans-serif',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <BarChart3 size={24} color={theme.primary[500]} />
                        Quick Actions
                    </h3>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                            gap: '16px'
                        }}
                    >
                        {[
                            { icon: Users, label: 'Add Employee' },
                            { icon: FolderKanban, label: 'New Project' },
                            { icon: CheckSquare, label: 'Create Task' },
                            { icon: TrendingUp, label: 'View Reports' }
                        ].map(({ icon: Icon, label }) => (
                            <button
                                key={label}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    padding: '20px 16px',
                                    backgroundColor: theme.primary[50],
                                    borderRadius: '12px',
                                    border: `1px solid ${theme.primary[100]}`,
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    fontFamily: '"Poppins", sans-serif'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.backgroundColor = theme.primary[100];
                                    e.target.style.transform = 'translateY(-4px)';
                                    e.target.style.boxShadow = '0 8px 16px rgba(16, 185, 129, 0.15)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.backgroundColor = theme.primary[50];
                                    e.target.style.transform = 'translateY(0)';
                                    e.target.style.boxShadow = 'none';
                                }}
                            >
                                <Icon size={32} color={theme.primary[600]} style={{ marginBottom: '12px' }} />
                                <span style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900] }}>
                                    {label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Charts and Recent Activity */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '24px'
                    }}
                >
                    {/* Recent Activity */}
                    <div
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '16px',
                            padding: '28px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                            border: `1px solid ${theme.gray[200]}`,
                            fontFamily: '"Poppins", sans-serif'
                        }}
                    >
                        <h3
                            style={{
                                fontSize: '20px',
                                fontWeight: '600',
                                color: theme.gray[900],
                                marginBottom: '20px',
                                fontFamily: '"Poppins", sans-serif',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            <Clock size={24} color={theme.primary[500]} />
                            Recent Activity
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {recentActivities.length > 0 ? (
                                recentActivities.map((item, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '12px',
                                            padding: '16px',
                                            backgroundColor: theme.gray[50],
                                            borderRadius: '12px',
                                            fontFamily: '"Poppins", sans-serif',
                                            transition: 'all 0.3s ease',
                                            border: `1px solid ${theme.gray[200]}`,
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.backgroundColor = theme.primary[50];
                                            e.target.style.borderColor = theme.primary[200];
                                            e.target.style.transform = 'translateX(4px)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.backgroundColor = theme.gray[50];
                                            e.target.style.borderColor = theme.gray[200];
                                            e.target.style.transform = 'translateX(0)';
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: '8px',
                                                height: '8px',
                                                backgroundColor:
                                                    item.type === 'overdue' ? '#ef4444' :
                                                        item.type === 'task' ? '#f59e0b' :
                                                            item.type === 'project' ? '#8b5cf6' :
                                                                theme.primary[500],
                                                borderRadius: '50%',
                                                marginTop: '8px',
                                                flexShrink: 0
                                            }}
                                        ></div>
                                        <div style={{ flex: 1 }}>
                                            <div
                                                style={{
                                                    fontSize: '14px',
                                                    fontWeight: '500',
                                                    color: theme.gray[900],
                                                    marginBottom: '4px'
                                                }}
                                            >
                                                {item.activity}
                                            </div>
                                            <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>
                                                {item.time}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{
                                    textAlign: 'center',
                                    padding: '40px',
                                    color: theme.gray[500],
                                    fontStyle: 'italic'
                                }}>
                                    No recent activities found
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Team Workload */}
                    <div
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '16px',
                            padding: '28px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                            border: `1px solid ${theme.gray[200]}`,
                            fontFamily: '"Poppins", sans-serif'
                        }}
                    >
                        <h3
                            style={{
                                fontSize: '20px',
                                fontWeight: '600',
                                color: theme.gray[900],
                                marginBottom: '20px',
                                fontFamily: '"Poppins", sans-serif',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}
                        >
                            <Calendar size={24} color={theme.primary[500]} />
                            Team Workload
                        </h3>
                        <div
                            style={{
                                height: '200px',
                                display: 'flex',
                                alignItems: 'end',
                                gap: '12px',
                                padding: '20px 0'
                            }}
                        >
                            {[65, 80, 45, 90, 60, 75].map((value, index) => (
                                <div
                                    key={index}
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        flex: 1
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '100%',
                                            background: value > 80
                                                ? 'linear-gradient(180deg, #ef4444 0%, #dc2626 100%)'
                                                : value > 60
                                                    ? 'linear-gradient(180deg, #f59e0b 0%, #d97706 100%)'
                                                    : `linear-gradient(180deg, ${theme.primary[500]} 0%, ${theme.primary[600]} 100%)`,
                                            borderRadius: '6px 6px 0 0',
                                            height: `${value}%`,
                                            minHeight: '20px',
                                            transition: 'all 0.3s ease',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.transform = 'scale(1.05)';
                                            e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transform = 'scale(1)';
                                            e.target.style.boxShadow = 'none';
                                        }}
                                    ></div>
                                    <div
                                        style={{
                                            fontSize: '12px',
                                            color: theme.gray[600],
                                            marginTop: '8px',
                                            fontWeight: '600'
                                        }}
                                    >
                                        Emp {index + 1}
                                    </div>
                                    <div
                                        style={{
                                            fontSize: '11px',
                                            color: theme.gray[500],
                                            fontWeight: '500'
                                        }}
                                    >
                                        {value}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;