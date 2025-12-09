// src/pages/Settings.jsx
import React, { useState } from 'react';
import {
    User,
    Shield,
    Bell,
    Palette,
    Database,
    Download,
    Upload,
    Save,
    Eye,
    EyeOff,
    CheckCircle,
    XCircle
} from 'lucide-react';

const Settings = ({ theme, user }) => {
    const [activeTab, setActiveTab] = useState('profile');
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState(null);

    // Profile Settings
    const [profile, setProfile] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        position: user?.position || '',
        department: user?.department || ''
    });

    // Security Settings
    const [security, setSecurity] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        twoFactorEnabled: false
    });

    // Notification Settings
    const [notifications, setNotifications] = useState({
        emailNotifications: true,
        pushNotifications: false,
        taskAssignments: true,
        projectUpdates: true,
        overdueAlerts: true,
        weeklyReports: false
    });

    // Theme Settings
    const [themeSettings, setThemeSettings] = useState({
        theme: 'light',
        compactMode: false,
        highContrast: false,
        reducedMotion: false
    });

    const showSaveStatus = (success, message) => {
        setSaveStatus({ success, message });
        setSaving(false);
        setTimeout(() => setSaveStatus(null), 3000);
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        // Simulate API call
        setTimeout(() => {
            showSaveStatus(true, 'Profile updated successfully');
        }, 1000);
    };

    const handleChangePassword = async () => {
        if (security.newPassword !== security.confirmPassword) {
            showSaveStatus(false, 'New passwords do not match');
            return;
        }
        setSaving(true);
        // Simulate API call
        setTimeout(() => {
            showSaveStatus(true, 'Password changed successfully');
            setSecurity({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
                twoFactorEnabled: security.twoFactorEnabled
            });
        }, 1000);
    };

    const handleExportData = () => {
        // Simulate data export
        showSaveStatus(true, 'Data exported successfully');
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Shield },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'data', label: 'Data Management', icon: Database }
    ];

    const renderProfileTab = () => (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            border: `1px solid ${theme.gray[200]}`
        }}>
            <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: theme.gray[900],
                margin: '0 0 24px 0'
            }}>
                Profile Information
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                    <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.gray[700],
                        marginBottom: '8px'
                    }}>
                        First Name
                    </label>
                    <input
                        type="text"
                        value={profile.firstName}
                        onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                        onFocus={(e) => e.target.style.borderColor = theme.primary[500]}
                        onBlur={(e) => e.target.style.borderColor = theme.gray[300]}
                    />
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.gray[700],
                        marginBottom: '8px'
                    }}>
                        Last Name
                    </label>
                    <input
                        type="text"
                        value={profile.lastName}
                        onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                    />
                </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
                <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: theme.gray[700],
                    marginBottom: '8px'
                }}>
                    Email Address
                </label>
                <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    style={{
                        width: '100%',
                        padding: '12px',
                        border: `1px solid ${theme.gray[300]}`,
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        transition: 'border-color 0.2s'
                    }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                <div>
                    <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.gray[700],
                        marginBottom: '8px'
                    }}>
                        Position
                    </label>
                    <input
                        type="text"
                        value={profile.position}
                        onChange={(e) => setProfile({ ...profile, position: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                    />
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.gray[700],
                        marginBottom: '8px'
                    }}>
                        Department
                    </label>
                    <input
                        type="text"
                        value={profile.department}
                        onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                    />
                </div>
            </div>

            <button
                onClick={handleSaveProfile}
                disabled={saving}
                style={{
                    padding: '12px 24px',
                    backgroundColor: theme.primary[600],
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}
            >
                <Save size={16} />
                {saving ? 'Saving...' : 'Save Changes'}
            </button>
        </div>
    );

    const renderSecurityTab = () => (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            border: `1px solid ${theme.gray[200]}`
        }}>
            <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: theme.gray[900],
                margin: '0 0 24px 0'
            }}>
                Security Settings
            </h3>

            <div style={{ marginBottom: '24px' }}>
                <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: theme.gray[700],
                    marginBottom: '8px'
                }}>
                    Current Password
                </label>
                <input
                    type="password"
                    value={security.currentPassword}
                    onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                    style={{
                        width: '100%',
                        padding: '12px',
                        border: `1px solid ${theme.gray[300]}`,
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        transition: 'border-color 0.2s'
                    }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                    <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.gray[700],
                        marginBottom: '8px'
                    }}>
                        New Password
                    </label>
                    <input
                        type="password"
                        value={security.newPassword}
                        onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                    />
                </div>

                <div>
                    <label style={{
                        display: 'block',
                        fontSize: '14px',
                        fontWeight: '500',
                        color: theme.gray[700],
                        marginBottom: '8px'
                    }}>
                        Confirm Password
                    </label>
                    <input
                        type="password"
                        value={security.confirmPassword}
                        onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                        style={{
                            width: '100%',
                            padding: '12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none',
                            transition: 'border-color 0.2s'
                        }}
                    />
                </div>
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                backgroundColor: theme.gray[50],
                borderRadius: '8px',
                marginBottom: '32px'
            }}>
                <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900], marginBottom: '4px' }}>
                        Two-Factor Authentication
                    </div>
                    <div style={{ fontSize: '12px', color: theme.gray[600] }}>
                        Add an extra layer of security to your account
                    </div>
                </div>
                <button
                    onClick={() => setSecurity({ ...security, twoFactorEnabled: !security.twoFactorEnabled })}
                    style={{
                        padding: '8px 16px',
                        backgroundColor: security.twoFactorEnabled ? theme.primary[600] : theme.gray[300],
                        color: security.twoFactorEnabled ? 'white' : theme.gray[700],
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    {security.twoFactorEnabled ? 'Enabled' : 'Enable'}
                </button>
            </div>

            <button
                onClick={handleChangePassword}
                disabled={saving}
                style={{
                    padding: '12px 24px',
                    backgroundColor: theme.primary[600],
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: saving ? 'not-allowed' : 'pointer',
                    opacity: saving ? 0.7 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}
            >
                <Shield size={16} />
                {saving ? 'Updating...' : 'Update Password'}
            </button>
        </div>
    );

    const renderNotificationsTab = () => (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            border: `1px solid ${theme.gray[200]}`
        }}>
            <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: theme.gray[900],
                margin: '0 0 24px 0'
            }}>
                Notification Preferences
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {Object.entries(notifications).map(([key, value]) => (
                    <div key={key} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '16px',
                        backgroundColor: theme.gray[50],
                        borderRadius: '8px'
                    }}>
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900], marginBottom: '4px' }}>
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </div>
                            <div style={{ fontSize: '12px', color: theme.gray[600] }}>
                                Receive notifications for {key.toLowerCase().replace(/([A-Z])/g, ' $1')}
                            </div>
                        </div>
                        <button
                            onClick={() => setNotifications({ ...notifications, [key]: !value })}
                            style={{
                                width: '44px',
                                height: '24px',
                                backgroundColor: value ? theme.primary[600] : theme.gray[300],
                                border: 'none',
                                borderRadius: '12px',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{
                                position: 'absolute',
                                top: '2px',
                                left: value ? '22px' : '2px',
                                width: '20px',
                                height: '20px',
                                backgroundColor: 'white',
                                borderRadius: '50%',
                                transition: 'all 0.2s'
                            }} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderAppearanceTab = () => (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            border: `1px solid ${theme.gray[200]}`
        }}>
            <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: theme.gray[900],
                margin: '0 0 24px 0'
            }}>
                Appearance Settings
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                    backgroundColor: theme.gray[50],
                    borderRadius: '8px'
                }}>
                    <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900], marginBottom: '4px' }}>
                            Theme
                        </div>
                        <div style={{ fontSize: '12px', color: theme.gray[600] }}>
                            Choose between light and dark mode
                        </div>
                    </div>
                    <select
                        value={themeSettings.theme}
                        onChange={(e) => setThemeSettings({ ...themeSettings, theme: e.target.value })}
                        style={{
                            padding: '8px 12px',
                            border: `1px solid ${theme.gray[300]}`,
                            borderRadius: '6px',
                            fontSize: '14px',
                            outline: 'none'
                        }}
                    >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="auto">Auto</option>
                    </select>
                </div>

                {Object.entries(themeSettings).filter(([key]) => key !== 'theme').map(([key, value]) => (
                    <div key={key} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '16px',
                        backgroundColor: theme.gray[50],
                        borderRadius: '8px'
                    }}>
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900], marginBottom: '4px' }}>
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </div>
                            <div style={{ fontSize: '12px', color: theme.gray[600] }}>
                                Enable {key.toLowerCase().replace(/([A-Z])/g, ' $1')}
                            </div>
                        </div>
                        <button
                            onClick={() => setThemeSettings({ ...themeSettings, [key]: !value })}
                            style={{
                                width: '44px',
                                height: '24px',
                                backgroundColor: value ? theme.primary[600] : theme.gray[300],
                                border: 'none',
                                borderRadius: '12px',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{
                                position: 'absolute',
                                top: '2px',
                                left: value ? '22px' : '2px',
                                width: '20px',
                                height: '20px',
                                backgroundColor: 'white',
                                borderRadius: '50%',
                                transition: 'all 0.2s'
                            }} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderDataTab = () => (
        <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            border: `1px solid ${theme.gray[200]}`
        }}>
            <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: theme.gray[900],
                margin: '0 0 24px 0'
            }}>
                Data Management
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px',
                    backgroundColor: theme.gray[50],
                    borderRadius: '8px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Download size={20} color={theme.primary[600]} />
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900], marginBottom: '4px' }}>
                                Export Data
                            </div>
                            <div style={{ fontSize: '12px', color: theme.gray[600] }}>
                                Download all your data in JSON format
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleExportData}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: theme.primary[600],
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <Download size={14} />
                        Export
                    </button>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '20px',
                    backgroundColor: theme.gray[50],
                    borderRadius: '8px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Upload size={20} color={theme.gray[600]} />
                        <div>
                            <div style={{ fontSize: '14px', fontWeight: '600', color: theme.gray[900], marginBottom: '4px' }}>
                                Import Data
                            </div>
                            <div style={{ fontSize: '12px', color: theme.gray[600] }}>
                                Upload data from previous exports
                            </div>
                        </div>
                    </div>
                    <button
                        style={{
                            padding: '8px 16px',
                            backgroundColor: theme.gray[300],
                            color: theme.gray[700],
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                    >
                        <Upload size={14} />
                        Import
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Header */}
            <div>
                <h1 style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    color: theme.gray[900],
                    margin: '0 0 8px 0'
                }}>
                    Settings
                </h1>
                <p style={{
                    color: theme.gray[600],
                    margin: 0,
                    fontSize: '16px'
                }}>
                    Manage your account settings and preferences
                </p>
            </div>

            {/* Save Status */}
            {saveStatus && (
                <div style={{
                    padding: '16px',
                    backgroundColor: saveStatus.success ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    border: `1px solid ${saveStatus.success ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                }}>
                    {saveStatus.success ? <CheckCircle size={20} color="#16a34a" /> : <XCircle size={20} color="#dc2626" />}
                    <span style={{
                        color: saveStatus.success ? '#16a34a' : '#dc2626',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}>
                        {saveStatus.message}
                    </span>
                </div>
            )}

            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Tabs Navigation */}
                <div style={{
                    width: '250px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '16px',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                    border: `1px solid ${theme.gray[200]}`,
                    height: 'fit-content'
                }}>
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '12px 16px',
                                    backgroundColor: activeTab === tab.id ? theme.primary[50] : 'transparent',
                                    border: 'none',
                                    color: activeTab === tab.id ? theme.primary[700] : theme.gray[700],
                                    cursor: 'pointer',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: '500',
                                    transition: 'all 0.2s',
                                    marginBottom: '4px'
                                }}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Tab Content */}
                <div style={{ flex: 1 }}>
                    {activeTab === 'profile' && renderProfileTab()}
                    {activeTab === 'security' && renderSecurityTab()}
                    {activeTab === 'notifications' && renderNotificationsTab()}
                    {activeTab === 'appearance' && renderAppearanceTab()}
                    {activeTab === 'data' && renderDataTab()}
                </div>
            </div>
        </div>
    );
};

export default Settings;