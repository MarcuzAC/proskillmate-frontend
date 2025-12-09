// src/pages/Employees.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, Filter, Edit, Trash2, Eye, RefreshCw, Users, FolderKanban, Calendar, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { employeeAPI, projectAPI } from '../services/api';

const Employees = ({ theme }) => {
    const [employees, setEmployees] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchEmployees();
        fetchProjects();
    }, []);

    const fetchEmployees = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await employeeAPI.getAll();
            setEmployees(response.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
            setError('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            const response = await projectAPI.getAll();
            setProjects(response.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
            setError('Failed to load project data');
        }
    };

    // Improved matching function
    const normalizeName = (name) => {
        if (!name) return '';
        return name
            .toLowerCase()
            .trim()
            .replace(/\s+/g, ' ')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    };

    // Memoized project assignment calculation
    const employeeAssignments = useMemo(() => {
        const assignments = new Map();

        projects.forEach(project => {
            if (!project.assignedToUserName && !project.assignedEmployeeId) return;

            const assignedName = normalizeName(project.assignedToUserName);

            employees.forEach(employee => {
                const employeeFullName = normalizeName(`${employee.firstName} ${employee.lastName}`);
                const employeeIdMatch = project.assignedEmployeeId === employee.id;

                // Check for exact name match or ID match
                if (employeeIdMatch || assignedName === employeeFullName) {
                    if (!assignments.has(employee.id)) {
                        assignments.set(employee.id, []);
                    }
                    assignments.get(employee.id).push(project);
                } else {
                    // Check for partial matches
                    const employeeFirstName = normalizeName(employee.firstName);
                    const employeeLastName = normalizeName(employee.lastName);
                    const assignedParts = assignedName.split(' ');

                    if (assignedParts.length >= 2) {
                        const assignedFirstName = assignedParts[0];
                        const assignedLastName = assignedParts[assignedParts.length - 1];

                        if ((assignedFirstName === employeeFirstName && assignedLastName === employeeLastName) ||
                            (assignedFirstName === employeeFirstName && assignedLastName[0] === employeeLastName[0])) {
                            if (!assignments.has(employee.id)) {
                                assignments.set(employee.id, []);
                            }
                            assignments.get(employee.id).push(project);
                        }
                    }
                }
            });
        });

        return assignments;
    }, [employees, projects]);

    // Helper function to get assigned projects for an employee
    const getAssignedProjects = (employee) => {
        return employeeAssignments.get(employee.id) || [];
    };

    // Improved workload calculation function
    const calculateWorkload = (employee) => {
        const assignedProjects = getAssignedProjects(employee);

        if (assignedProjects.length === 0) return 0;

        let totalWorkloadScore = 0;
        const currentDate = new Date();

        assignedProjects.forEach(project => {
            if (project.status === 'Completed' || project.status === 'Cancelled') return;

            let projectScore = 0;

            // 1. Project Priority Weight (40% of score)
            const priorityWeights = {
                'Critical': 1.0,
                'High': 0.7,
                'Medium': 0.4,
                'Low': 0.2
            };
            projectScore += (priorityWeights[project.priority] || 0.4) * 40;

            // 2. Project Status Weight (30% of score)
            const statusWeights = {
                'InProgress': 1.0,    // Actively working on it
                'Planning': 0.6,      // Planning phase
                'OnHold': 0.2,        // Minimal effort required
                'Completed': 0,
                'Cancelled': 0
            };
            projectScore += (statusWeights[project.status] || 0.6) * 30;

            // 3. Timeline Urgency (20% of score)
            const deadline = new Date(project.deadline);
            const daysUntilDeadline = Math.ceil((deadline - currentDate) / (1000 * 60 * 60 * 24));

            let urgencyMultiplier = 0;
            if (daysUntilDeadline <= 7) urgencyMultiplier = 1.0;      // This week
            else if (daysUntilDeadline <= 14) urgencyMultiplier = 0.8; // Next week
            else if (daysUntilDeadline <= 30) urgencyMultiplier = 0.6; // This month
            else if (daysUntilDeadline <= 60) urgencyMultiplier = 0.4; // Next 2 months
            else urgencyMultiplier = 0.2;                             // Distant future

            projectScore += urgencyMultiplier * 20;

            // 4. Project Complexity/Size (10% of score)
            // Use estimated hours if available, otherwise default based on priority
            let complexityScore = 0;
            if (project.estimatedHours) {
                if (project.estimatedHours > 160) complexityScore = 1.0;      // Large project (1 month+)
                else if (project.estimatedHours > 80) complexityScore = 0.7;   // Medium project (2 weeks)
                else if (project.estimatedHours > 40) complexityScore = 0.5;   // Small project (1 week)
                else complexityScore = 0.3;                                   // Very small
            } else {
                // Fallback: estimate based on priority
                complexityScore = priorityWeights[project.priority] || 0.4;
            }
            projectScore += complexityScore * 10;

            totalWorkloadScore += Math.min(projectScore, 100); // Cap individual project score at 100
        });

        // Apply diminishing returns for multiple projects
        let finalWorkload = 0;
        if (assignedProjects.length === 1) {
            finalWorkload = totalWorkloadScore;
        } else if (assignedProjects.length === 2) {
            finalWorkload = Math.min(100, totalWorkloadScore * 0.8); // 20% efficiency loss
        } else if (assignedProjects.length === 3) {
            finalWorkload = Math.min(100, totalWorkloadScore * 0.65); // 35% efficiency loss
        } else {
            finalWorkload = Math.min(100, totalWorkloadScore * 0.5); // 50% efficiency loss for 4+ projects
        }

        return Math.round(finalWorkload);
    };

    // Enhanced availability calculation with workload consideration
    const calculateEmployeeAvailability = (employee) => {
        const assignedProjects = getAssignedProjects(employee);

        if (assignedProjects.length === 0) {
            return {
                available: true,
                status: 'available',
                nextAvailableDate: null,
                activeProjects: [],
                upcomingProjects: [],
                completedProjects: [],
                workloadScore: 0,
                capacityRemaining: 100
            };
        }

        const currentDate = new Date();

        // Categorize projects
        const activeProjects = assignedProjects.filter(project => {
            if (project.status === 'Completed' || project.status === 'Cancelled') return false;
            const projectStart = new Date(project.startDate);
            const projectEnd = new Date(project.deadline);
            return currentDate >= projectStart && currentDate <= projectEnd;
        });

        const upcomingProjects = assignedProjects.filter(project => {
            if (project.status === 'Completed' || project.status === 'Cancelled') return false;
            const projectStart = new Date(project.startDate);
            return projectStart > currentDate;
        });

        const completedProjects = assignedProjects.filter(project =>
            project.status === 'Completed' || project.status === 'Cancelled'
        );

        // Calculate workload score
        const workloadScore = calculateWorkload(employee);
        const capacityRemaining = Math.max(0, 100 - workloadScore);

        // Determine next available date considering current workload
        let nextAvailableDate = null;
        let status = 'available';
        let available = true;

        if (activeProjects.length > 0) {
            // Find the latest deadline among active projects
            const latestDeadline = Math.max(...activeProjects.map(project =>
                new Date(project.deadline).getTime()
            ));
            nextAvailableDate = new Date(latestDeadline);
        }

        // Enhanced status determination with workload thresholds
        if (workloadScore >= 90) {
            status = 'overloaded';
            available = false;
        } else if (workloadScore >= 70) {
            status = 'heavily_engaged';
            available = false;
        } else if (workloadScore >= 50) {
            status = 'moderately_engaged';
            available = capacityRemaining >= 30; // Available for small tasks only
        } else if (workloadScore >= 30) {
            status = 'lightly_engaged';
            available = true;
        } else if (upcomingProjects.length > 0) {
            status = 'scheduled';
            available = false;
        } else {
            status = 'available';
            available = true;
        }

        return {
            available: available,
            status: status,
            nextAvailableDate: nextAvailableDate,
            activeProjects: activeProjects,
            upcomingProjects: upcomingProjects,
            completedProjects: completedProjects,
            totalProjects: assignedProjects.length,
            workloadScore: workloadScore,
            capacityRemaining: capacityRemaining
        };
    };

    // Updated status function with workload context
    const getEmployeeStatus = (employee) => {
        const availability = calculateEmployeeAvailability(employee);

        const statusConfigs = {
            'available': {
                text: 'Available Now',
                color: { bg: theme.green?.[50] || '#dcfce7', text: theme.green?.[700] || '#166534' },
                icon: <CheckCircle size={14} />,
                description: `${availability.capacityRemaining}% capacity available`,
                available: true
            },
            'lightly_engaged': {
                text: 'Light Workload',
                color: { bg: theme.green?.[50] || '#dcfce7', text: theme.green?.[700] || '#166534' },
                icon: <CheckCircle size={14} />,
                description: `${availability.capacityRemaining}% capacity available`,
                available: true
            },
            'moderately_engaged': {
                text: 'Moderate Workload',
                color: { bg: theme.yellow?.[50] || '#fef3c7', text: theme.yellow?.[700] || '#92400e' },
                icon: <Clock size={14} />,
                description: `${availability.capacityRemaining}% capacity remaining - suitable for small tasks`,
                available: availability.capacityRemaining >= 30
            },
            'heavily_engaged': {
                text: 'Heavy Workload',
                color: { bg: theme.orange?.[50] || '#ffedd5', text: theme.orange?.[700] || '#c2410c' },
                icon: <AlertCircle size={14} />,
                description: `${availability.capacityRemaining}% capacity remaining - consider workload before assigning`,
                available: false
            },
            'overloaded': {
                text: 'Overloaded',
                color: { bg: theme.red?.[50] || '#fef2f2', text: theme.red?.[700] || '#b91c1c' },
                icon: <AlertCircle size={14} />,
                description: `${availability.capacityRemaining}% capacity remaining - do not assign new work`,
                available: false
            },
            'scheduled': {
                text: `Available from ${availability.nextAvailableDate ? availability.nextAvailableDate.toLocaleDateString() : 'N/A'}`,
                color: { bg: theme.blue?.[50] || '#dbeafe', text: theme.blue?.[700] || '#1d4ed8' },
                icon: <Calendar size={14} />,
                description: `${availability.upcomingProjects.length} upcoming project(s)`,
                available: false
            }
        };

        return statusConfigs[availability.status] || statusConfigs.available;
    };

    // Enhanced workload color with more granular thresholds
    const getWorkloadColor = (workload) => {
        if (workload <= 30) return theme.green?.[500] || '#10b981';      // Light - Green
        if (workload <= 50) return theme.lime?.[500] || '#84cc16';       // Light-Moderate - Lime
        if (workload <= 70) return theme.yellow?.[500] || '#eab308';     // Moderate - Yellow
        if (workload <= 85) return theme.orange?.[500] || '#f97316';     // Heavy - Orange
        return theme.red?.[500] || '#ef4444';                           // Overloaded - Red
    };

    // Helper function to get workload description
    const getWorkloadDescription = (workload) => {
        if (workload <= 30) return 'Light workload';
        if (workload <= 50) return 'Comfortable workload';
        if (workload <= 70) return 'Moderate workload';
        if (workload <= 85) return 'Heavy workload';
        return 'Overloaded - urgent attention needed';
    };

    const filteredEmployees = employees.filter((employee) =>
        employee.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '256px',
            }}>
                <div style={{
                    width: '48px',
                    height: '48px',
                    border: '3px solid transparent',
                    borderTop: `3px solid ${theme.primary?.[600] || '#2563eb'}`,
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                }}></div>
                <style>
                    {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
                </style>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div>
                    <h1 style={{
                        fontSize: '30px',
                        fontWeight: 'bold',
                        color: theme.gray?.[900] || '#111827',
                        margin: 0,
                    }}>
                        Employees
                    </h1>
                    <p style={{
                        color: theme.gray?.[600] || '#4b5563',
                        margin: '4px 0 0 0',
                        fontSize: '14px',
                    }}>
                        Manage your team members and track availability based on project deadlines
                    </p>
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div style={{
                    padding: '16px',
                    backgroundColor: theme.red?.[50] || '#fef2f2',
                    border: `1px solid ${theme.red?.[200] || '#fecaca'}`,
                    borderRadius: '8px',
                    color: theme.red?.[800] || '#991b1b',
                    fontSize: '14px',
                }}>
                    {error}
                </div>
            )}

            {/* Search and Filters */}
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '16px',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                    border: `1px solid ${theme.gray?.[200] || '#e5e7eb'}`,
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search
                            size={20}
                            color={theme.gray?.[400] || '#9ca3af'}
                            style={{
                                position: 'absolute',
                                left: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                            }}
                        />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 8px 8px 40px',
                                border: `1px solid ${theme.gray?.[300] || '#d1d5db'}`,
                                borderRadius: '8px',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'all 0.2s',
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Employees Table */}
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                    border: `1px solid ${theme.gray?.[200] || '#e5e7eb'}`,
                    overflow: 'hidden',
                }}
            >
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: theme.gray?.[50] || '#f9fafb' }}>
                            <tr>
                                {['Employee', 'Position', 'Department', 'Availability Status', 'Assigned Projects', 'Current Workload'].map((header) => (
                                    <th
                                        key={header}
                                        style={{
                                            padding: '12px 24px',
                                            textAlign: 'left',
                                            fontSize: '12px',
                                            fontWeight: '500',
                                            color: theme.gray?.[500] || '#6b7280',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em',
                                        }}
                                    >
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEmployees.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        style={{
                                            padding: '48px 24px',
                                            textAlign: 'center',
                                            color: theme.gray?.[500] || '#6b7280',
                                            fontSize: '16px',
                                        }}
                                    >
                                        {searchTerm ? 'No employees match your search' : 'No employees found'}
                                    </td>
                                </tr>
                            ) : (
                                filteredEmployees.map((employee) => {
                                    const statusInfo = getEmployeeStatus(employee);
                                    const assignedProjects = getAssignedProjects(employee);
                                    const availability = calculateEmployeeAvailability(employee);
                                    const workload = availability.workloadScore;

                                    return (
                                        <tr
                                            key={employee.id}
                                            style={{
                                                borderBottom: `1px solid ${theme.gray?.[200] || '#e5e7eb'}`,
                                                transition: 'background-color 0.2s',
                                            }}
                                        >
                                            {/* Employee Info */}
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                                    <div
                                                        style={{
                                                            width: '40px',
                                                            height: '40px',
                                                            backgroundColor: theme.primary?.[100] || '#dbeafe',
                                                            borderRadius: '50%',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                color: theme.primary?.[600] || '#2563eb',
                                                                fontWeight: '600',
                                                                fontSize: '14px',
                                                            }}
                                                        >
                                                            {employee.firstName?.[0] || 'U'}
                                                            {employee.lastName?.[0] || 'S'}
                                                        </span>
                                                    </div>
                                                    <div style={{ marginLeft: '16px' }}>
                                                        <div
                                                            style={{
                                                                fontSize: '14px',
                                                                fontWeight: '500',
                                                                color: theme.gray?.[900] || '#111827',
                                                            }}
                                                        >
                                                            {employee.firstName} {employee.lastName}
                                                        </div>
                                                        <div
                                                            style={{
                                                                fontSize: '14px',
                                                                color: theme.gray?.[500] || '#6b7280',
                                                            }}
                                                        >
                                                            {employee.email}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Position */}
                                            <td
                                                style={{
                                                    padding: '16px 24px',
                                                    fontSize: '14px',
                                                    color: theme.gray?.[900] || '#111827',
                                                }}
                                            >
                                                {employee.position || 'Not specified'}
                                            </td>

                                            {/* Department */}
                                            <td
                                                style={{
                                                    padding: '16px 24px',
                                                    fontSize: '14px',
                                                    color: theme.gray?.[900] || '#111827',
                                                }}
                                            >
                                                {employee.department || 'Not assigned'}
                                            </td>

                                            {/* Availability Status */}
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {statusInfo.icon}
                                                    <div>
                                                        <div
                                                            style={{
                                                                display: 'inline-flex',
                                                                padding: '6px 12px',
                                                                fontSize: '12px',
                                                                fontWeight: '600',
                                                                borderRadius: '6px',
                                                                backgroundColor: statusInfo.color.bg,
                                                                color: statusInfo.color.text,
                                                                maxWidth: '200px',
                                                                lineHeight: '1.3',
                                                                marginBottom: '4px',
                                                            }}
                                                        >
                                                            {statusInfo.text}
                                                        </div>
                                                        <div style={{ fontSize: '11px', color: theme.gray?.[500] }}>
                                                            {statusInfo.description}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Assigned Projects */}
                                            <td style={{ padding: '16px 24px' }}>
                                                {assignedProjects.length > 0 ? (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                        {assignedProjects.slice(0, 3).map((project) => (
                                                            <div
                                                                key={project.id}
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '6px',
                                                                    padding: '4px 8px',
                                                                    backgroundColor: theme.primary?.[50] || '#eff6ff',
                                                                    borderRadius: '4px',
                                                                    border: `1px solid ${theme.primary?.[200] || '#bfdbfe'}`,
                                                                }}
                                                            >
                                                                <FolderKanban size={12} color={theme.primary?.[600] || '#2563eb'} />
                                                                <div style={{ flex: 1 }}>
                                                                    <div
                                                                        style={{
                                                                            fontSize: '12px',
                                                                            color: theme.primary?.[700] || '#1d4ed8',
                                                                            fontWeight: '500',
                                                                            whiteSpace: 'nowrap',
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                            maxWidth: '150px',
                                                                        }}
                                                                    >
                                                                        {project.name}
                                                                    </div>
                                                                    <div style={{ fontSize: '10px', color: theme.gray?.[500] }}>
                                                                        {new Date(project.startDate).toLocaleDateString()} - {new Date(project.deadline).toLocaleDateString()}
                                                                        {project.status !== 'Planning' && project.status !== 'InProgress' && (
                                                                            <span style={{ marginLeft: '4px', color: theme.green?.[500] }}>
                                                                                ({project.status})
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        {assignedProjects.length > 3 && (
                                                            <div
                                                                style={{
                                                                    fontSize: '11px',
                                                                    color: theme.gray?.[500] || '#6b7280',
                                                                    fontStyle: 'italic',
                                                                    paddingLeft: '4px',
                                                                }}
                                                            >
                                                                +{assignedProjects.length - 3} more projects
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span
                                                        style={{
                                                            fontSize: '12px',
                                                            color: theme.gray?.[500] || '#6b7280',
                                                            fontStyle: 'italic',
                                                        }}
                                                    >
                                                        No assigned projects
                                                    </span>
                                                )}
                                            </td>

                                            {/* Current Workload */}
                                            <td style={{ padding: '16px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div
                                                        style={{
                                                            width: '64px',
                                                            backgroundColor: theme.gray?.[200] || '#e5e7eb',
                                                            borderRadius: '9999px',
                                                            height: '8px',
                                                            overflow: 'hidden',
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                backgroundColor: getWorkloadColor(workload),
                                                                height: '100%',
                                                                borderRadius: '9999px',
                                                                transition: 'width 0.3s ease',
                                                                width: `${workload}%`,
                                                            }}
                                                        ></div>
                                                    </div>
                                                    <span
                                                        style={{
                                                            fontSize: '14px',
                                                            color: theme.gray?.[600] || '#4b5563',
                                                            fontWeight: '500',
                                                            minWidth: '40px',
                                                        }}
                                                    >
                                                        {workload}%
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: '11px', color: theme.gray?.[500], marginTop: '4px' }}>
                                                    {getWorkloadDescription(workload)}
                                                    {availability.capacityRemaining > 0 && ` (${availability.capacityRemaining}% available)`}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <style>
                {`
                .spin {
                    animation: spin 1s linear infinite;
                }
                `}
            </style>
        </div>
    );
};

export default Employees;