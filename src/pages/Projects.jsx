import React, { useState, useEffect } from 'react';
import { projectAPI, employeeAPI } from '../services/api';
import {
    Plus, Search, Trash2, Users, Calendar,
    Clock, Target, AlertCircle, CheckCircle, PlayCircle, PauseCircle, Info,
    BarChart3, FolderKanban, GanttChart, PieChart, TrendingUp, CalendarDays,
    X
} from 'lucide-react';

// Theme matching the dashboard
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
    },
    red: {
        500: '#ef4444',
        600: '#dc2626',
    },
    orange: {
        500: '#f97316',
        600: '#ea580c',
    },
    yellow: {
        500: '#eab308',
        600: '#ca8a04',
    },
    blue: {
        500: '#3b82f6',
        600: '#2563eb',
    }
};

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [view, setView] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('projects');
    const [ganttData, setGanttData] = useState(null);
    const [selectedGanttView, setSelectedGanttView] = useState('portfolio');
    const [employeeAvailability, setEmployeeAvailability] = useState({ available: true, conflicts: [] });

    // New project form state - removed budget and estimatedHours
    const [newProject, setNewProject] = useState({
        name: '',
        description: '',
        startDate: '',
        deadline: '',
        priority: 'Medium',
        clientName: '',
        assignedEmployeeId: '',
        assignedToUserName: ''
    });

    // Fetch projects and employees
    const fetchProjects = async () => {
        setLoading(true);
        try {
            let response;
            switch (view) {
                case 'priority':
                    response = await projectAPI.getByPriority();
                    break;
                case 'overdue':
                    response = await projectAPI.getOverdue();
                    break;
                case 'status':
                    if (selectedStatus) {
                        response = await projectAPI.getByStatus(selectedStatus);
                    } else {
                        response = await projectAPI.getAll();
                    }
                    break;
                default:
                    response = await projectAPI.getAll();
            }
            setProjects(response.data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await employeeAPI.getAll();
            setEmployees(response.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    // Check employee availability based on project duration
    const checkEmployeeAvailability = (employeeId, startDate, deadline) => {
        if (!employeeId || !startDate || !deadline) {
            return { available: true, conflicts: [] };
        }

        const employee = employees.find(emp => emp.id === parseInt(employeeId));
        if (!employee) return { available: true, conflicts: [] };

        // Get projects assigned to this employee
        const assignedProjects = projects.filter(project =>
            project.assignedEmployeeId === employeeId ||
            project.assignedToUserName?.toLowerCase().includes(`${employee.firstName} ${employee.lastName}`.toLowerCase())
        );

        const newProjectStart = new Date(startDate);
        const newProjectEnd = new Date(deadline);
        const conflicts = [];

        assignedProjects.forEach(project => {
            if (project.status === 'Completed' || project.status === 'Cancelled') return;

            const projectStart = new Date(project.startDate);
            const projectEnd = new Date(project.deadline);

            // Check for date overlap
            if (
                (newProjectStart >= projectStart && newProjectStart <= projectEnd) ||
                (newProjectEnd >= projectStart && newProjectEnd <= projectEnd) ||
                (newProjectStart <= projectStart && newProjectEnd >= projectEnd)
            ) {
                conflicts.push({
                    ...project,
                    overlapType: getOverlapType(newProjectStart, newProjectEnd, projectStart, projectEnd)
                });
            }
        });

        return {
            available: conflicts.length === 0,
            conflicts: conflicts,
            assignedProjects: assignedProjects
        };
    };

    // Helper function to determine overlap type
    const getOverlapType = (newStart, newEnd, existingStart, existingEnd) => {
        if (newStart >= existingStart && newEnd <= existingEnd) return 'fully-contained';
        if (newStart <= existingStart && newEnd >= existingEnd) return 'fully-overlaps';
        if (newStart >= existingStart && newStart <= existingEnd) return 'start-overlap';
        if (newEnd >= existingStart && newEnd <= existingEnd) return 'end-overlap';
        return 'overlap';
    };

    // Enhanced input change handler with availability check
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewProject(prev => ({
            ...prev,
            [name]: value
        }));

        // Check availability when relevant fields change
        if ((name === 'assignedEmployeeId' || name === 'startDate' || name === 'deadline') &&
            newProject.assignedEmployeeId && newProject.startDate && newProject.deadline) {

            const employeeId = name === 'assignedEmployeeId' ? value : newProject.assignedEmployeeId;
            const startDate = name === 'startDate' ? value : newProject.startDate;
            const deadline = name === 'deadline' ? value : newProject.deadline;

            if (employeeId && startDate && deadline) {
                const availability = checkEmployeeAvailability(employeeId, startDate, deadline);
                setEmployeeAvailability(availability);
            }
        }
    };

    // Handle date changes specifically for availability checking
    const handleDateChange = (name, value) => {
        setNewProject(prev => ({
            ...prev,
            [name]: value
        }));

        // Check availability when dates change
        if (newProject.assignedEmployeeId && value) {
            const startDate = name === 'startDate' ? value : newProject.startDate;
            const deadline = name === 'deadline' ? value : newProject.deadline;

            if (startDate && deadline) {
                const availability = checkEmployeeAvailability(newProject.assignedEmployeeId, startDate, deadline);
                setEmployeeAvailability(availability);
            }
        }
    };

    // Fetch Gantt chart data
    const fetchGanttData = async (viewType, projectId = null) => {
        setLoading(true);
        try {
            let response;
            switch (viewType) {
                case 'portfolio': {
                    response = await projectAPI.getPortfolioGantt();
                    break;
                }
                case 'project': {
                    if (projectId) {
                        response = await projectAPI.getGantt(projectId);
                    }
                    break;
                }
                case 'personal': {
                    const employeeId = employees[0]?.id;
                    if (employeeId) {
                        response = await projectAPI.getPersonalGantt(employeeId);
                    }
                    break;
                }
                default: {
                    response = await projectAPI.getPortfolioGantt();
                    break;
                }
            }
            setGanttData(response.data);
        } catch (error) {
            console.error('Error fetching Gantt data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Create new project - removed budget and estimatedHours
    const handleCreateProject = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Validate required fields
        if (!newProject.name || !newProject.description || !newProject.startDate || !newProject.deadline) {
            alert('Please fill in all required fields: Name, Description, Start Date, and Deadline');
            setLoading(false);
            return;
        }

        // Check employee availability before creating
        if (newProject.assignedEmployeeId && !employeeAvailability.available) {
            const confirmAssign = window.confirm(
                'This employee has scheduling conflicts with existing projects. Are you sure you want to assign them to this project?'
            );
            if (!confirmAssign) {
                setLoading(false);
                return;
            }
        }

        try {
            // Format dates properly - removed budget and estimatedHours
            const projectData = {
                name: newProject.name.trim(),
                description: newProject.description.trim(),
                startDate: newProject.startDate,
                deadline: newProject.deadline,
                priority: newProject.priority,
                clientName: newProject.clientName?.trim() || '',
                assignedEmployeeId: newProject.assignedEmployeeId || null,
                assignedToUserName: newProject.assignedToUserName?.trim() || ''
            };

            console.log('Creating project with data:', projectData);

            const response = await projectAPI.create(projectData);
            console.log('Project created successfully:', response.data);

            // Reset form - removed budget and estimatedHours
            setNewProject({
                name: '',
                description: '',
                startDate: '',
                deadline: '',
                priority: 'Medium',
                clientName: '',
                assignedEmployeeId: '',
                assignedToUserName: ''
            });

            setEmployeeAvailability({ available: true, conflicts: [] });
            setShowCreateForm(false);

            // Refresh projects list
            await fetchProjects();

            // Show success message
            let successMessage = `Project "${projectData.name}" created successfully!`;
            if (projectData.assignedToUserName) {
                successMessage += ` Email notification sent to ${projectData.assignedToUserName}`;
            }
            if (projectData.assignedEmployeeId && !employeeAvailability.available) {
                successMessage += ` Note: Employee has scheduling conflicts.`;
            }

            alert(successMessage);

        } catch (error) {
            console.error('Error creating project:', error);

            const errorMessage = error.response?.data?.title
                || error.response?.data?.message
                || error.response?.data
                || error.message
                || 'Unknown error occurred';

            alert(`Failed to create project: ${errorMessage}`);

            console.error('Full error details:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                config: error.config
            });
        } finally {
            setLoading(false);
        }
    };

    // Update project progress
    const handleUpdateProgress = async (projectId) => {
        try {
            await projectAPI.updateProgress(projectId);
            fetchProjects();
        } catch (error) {
            console.error('Error updating project progress:', error);
        }
    };

    // Delete project
    const handleDeleteProject = async (projectId) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await projectAPI.delete(projectId);
                fetchProjects();
            } catch (error) {
                console.error('Error deleting project:', error);
            }
        }
    };

    // Load portfolio Gantt when switching to Gantt tab
    useEffect(() => {
        if (activeTab === 'gantt' && !ganttData) {
            fetchGanttData('portfolio');
        }
    }, [activeTab, ganttData]);

    useEffect(() => {
        fetchProjects();
        fetchEmployees();
    }, [view, selectedStatus]);

    const getPriorityColor = (priority) => {
        const colors = {
            'Critical': theme.red[500],
            'High': theme.orange[500],
            'Medium': theme.yellow[500],
            'Low': theme.primary[500]
        };
        return colors[priority] || theme.gray[500];
    };

    const getStatusColor = (status) => {
        const colors = {
            'Planning': theme.blue[500],
            'InProgress': theme.yellow[500],
            'Completed': theme.primary[500],
            'OnHold': theme.orange[500],
            'Cancelled': theme.red[500]
        };
        return colors[status] || theme.gray[500];
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Planning': return <Target size={16} />;
            case 'InProgress': return <PlayCircle size={16} />;
            case 'Completed': return <CheckCircle size={16} />;
            case 'OnHold': return <PauseCircle size={16} />;
            case 'Cancelled': return <AlertCircle size={16} />;
            default: return <Target size={16} />;
        }
    };

    const getProgressColor = (progress) => {
        if (progress >= 90) return theme.primary[500];
        if (progress >= 70) return theme.yellow[500];
        if (progress >= 50) return theme.orange[500];
        return theme.red[500];
    };

    const isProjectOverdue = (project) => {
        return new Date(project.deadline) < new Date() && project.status !== 'Completed';
    };

    // Helper function to generate email preview
    const generateEmailPreview = (userName) => {
        if (!userName) return '';
        const nameParts = userName.trim().split(' ');
        if (nameParts.length < 2) return '';
        const firstName = nameParts[0].toLowerCase();
        const lastName = nameParts[nameParts.length - 1].toLowerCase();
        return `${firstName[0]}${lastName}@mra.mw`;
    };

    const filteredProjects = projects.filter(project =>
        project.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.assignedToUserName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const statusOptions = ['Planning', 'InProgress', 'Completed', 'OnHold', 'Cancelled'];
    const priorityOptions = ['Critical', 'High', 'Medium', 'Low'];

    // Gantt Chart View Component
    const GanttChartView = () => (
        <div>
            {/* Gantt View Controls */}
            <div style={{
                display: 'flex',
                gap: '16px',
                marginBottom: '24px',
                padding: '20px',
                backgroundColor: 'white',
                borderRadius: '12px',
                border: `1px solid ${theme.gray[200]}`,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <button
                    onClick={() => fetchGanttData('portfolio')}
                    style={{
                        padding: '12px 20px',
                        border: `1px solid ${selectedGanttView === 'portfolio' ? theme.primary[500] : theme.gray[300]}`,
                        borderRadius: '8px',
                        backgroundColor: selectedGanttView === 'portfolio' ? theme.primary[50] : 'white',
                        color: selectedGanttView === 'portfolio' ? theme.primary[700] : theme.gray[700],
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                        if (selectedGanttView !== 'portfolio') {
                            e.target.style.backgroundColor = theme.primary[50];
                            e.target.style.borderColor = theme.primary[300];
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (selectedGanttView !== 'portfolio') {
                            e.target.style.backgroundColor = 'white';
                            e.target.style.borderColor = theme.gray[300];
                        }
                    }}
                >
                    <PieChart size={18} />
                    Portfolio Overview
                </button>

                <select
                    onChange={(e) => {
                        const projectId = e.target.value;
                        if (projectId) {
                            setSelectedGanttView('project');
                            fetchGanttData('project', parseInt(projectId));
                        }
                    }}
                    style={{
                        padding: '12px 16px',
                        border: `1px solid ${theme.gray[300]}`,
                        borderRadius: '8px',
                        backgroundColor: 'white',
                        fontSize: '14px',
                        fontFamily: '"Poppins", sans-serif',
                        outline: 'none',
                        minWidth: '200px',
                        transition: 'all 0.3s ease'
                    }}
                    onFocus={(e) => {
                        e.target.style.borderColor = theme.primary[500];
                        e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = theme.gray[300];
                        e.target.style.boxShadow = 'none';
                    }}
                >
                    <option value="">Select Project...</option>
                    {projects.map(project => (
                        <option key={project.id} value={project.id}>
                            {project.name}
                        </option>
                    ))}
                </select>

                <select
                    onChange={(e) => {
                        const employeeId = e.target.value;
                        if (employeeId) {
                            setSelectedGanttView('personal');
                            fetchGanttData('personal', parseInt(employeeId));
                        }
                    }}
                    style={{
                        padding: '12px 16px',
                        border: `1px solid ${theme.gray[300]}`,
                        borderRadius: '8px',
                        backgroundColor: 'white',
                        fontSize: '14px',
                        fontFamily: '"Poppins", sans-serif',
                        outline: 'none',
                        minWidth: '200px',
                        transition: 'all 0.3s ease'
                    }}
                    onFocus={(e) => {
                        e.target.style.borderColor = theme.primary[500];
                        e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = theme.gray[300];
                        e.target.style.boxShadow = 'none';
                    }}
                >
                    <option value="">View Employee Timeline</option>
                    {employees.map(employee => (
                        <option key={employee.id} value={employee.id}>
                            {employee.firstName} {employee.lastName}
                        </option>
                    ))}
                </select>
            </div>

            {/* Gantt Chart Display */}
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: `1px solid ${theme.gray[200]}`,
                minHeight: '400px'
            }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <div style={{
                            color: theme.gray[600],
                            fontSize: '16px'
                        }}>
                            Loading Gantt chart...
                        </div>
                    </div>
                ) : ganttData ? (
                    <div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '24px'
                        }}>
                            <GanttChart size={24} color={theme.primary[600]} />
                            <h3 style={{
                                margin: 0,
                                color: theme.gray[900],
                                fontSize: '20px',
                                fontWeight: '600'
                            }}>
                                {ganttData.projectName}
                            </h3>
                            <div style={{
                                marginLeft: 'auto',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: theme.gray[600],
                                fontSize: '14px'
                            }}>
                                <TrendingUp size={16} />
                                {ganttData.tasks?.length || 0} tasks
                                {ganttData.dependencies && ganttData.dependencies.length > 0 && (
                                    <>
                                        <span style={{ margin: '0 8px' }}>•</span>
                                        {ganttData.dependencies.length} dependencies
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Simple Gantt Visualization */}
                        <div style={{
                            border: `1px solid ${theme.gray[200]}`,
                            borderRadius: '8px',
                            overflow: 'hidden'
                        }}>
                            {ganttData.tasks?.map((task, index) => (
                                <div
                                    key={task.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '16px',
                                        backgroundColor: index % 2 === 0 ? theme.gray[50] : 'white',
                                        borderBottom: `1px solid ${theme.gray[200]}`,
                                        transition: 'background-color 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = theme.primary[50];
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.backgroundColor = index % 2 === 0 ? theme.gray[50] : 'white';
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div style={{
                                            fontWeight: '600',
                                            color: theme.gray[900],
                                            marginBottom: '4px'
                                        }}>
                                            {task.text}
                                        </div>
                                        <div style={{
                                            fontSize: '14px',
                                            color: theme.gray[600],
                                            display: 'flex',
                                            gap: '16px',
                                            flexWrap: 'wrap'
                                        }}>
                                            <span>Assigned: {task.assignedTo}</span>
                                            <span>Duration: {task.duration} days</span>
                                            <span>Progress: {(task.progress * 100).toFixed(0)}%</span>
                                            <span>Status: {task.status}</span>
                                        </div>
                                    </div>
                                    <div style={{
                                        width: '200px',
                                        height: '8px',
                                        backgroundColor: theme.gray[200],
                                        borderRadius: '4px',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${task.progress * 100}%`,
                                            height: '100%',
                                            backgroundColor: getProgressColor(task.progress * 100),
                                            transition: 'width 0.3s ease'
                                        }} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {(!ganttData.tasks || ganttData.tasks.length === 0) && (
                            <div style={{
                                textAlign: 'center',
                                padding: '40px',
                                color: theme.gray[500]
                            }}>
                                <CalendarDays size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                                <div style={{ fontSize: '16px', fontWeight: '500' }}>
                                    No tasks found for this view
                                </div>
                                <div style={{ fontSize: '14px', marginTop: '8px' }}>
                                    {selectedGanttView === 'portfolio'
                                        ? 'Create some projects and tasks to see the portfolio overview'
                                        : 'This project or employee has no tasks assigned yet'
                                    }
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={{
                        textAlign: 'center',
                        padding: '40px',
                        color: theme.gray[500]
                    }}>
                        <GanttChart size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                        <div style={{ fontSize: '16px', fontWeight: '500' }}>
                            Select a Gantt chart view to begin
                        </div>
                        <div style={{ fontSize: '14px', marginTop: '8px' }}>
                            Choose from portfolio overview, specific project, or employee timeline
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    if (loading && projects.length === 0 && activeTab === 'projects') {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                fontFamily: '"Poppins", sans-serif'
            }}>
                <div style={{
                    color: theme.gray[600],
                    fontSize: '16px'
                }}>
                    Loading projects...
                </div>
            </div>
        );
    }

    return (
        <div style={{
            padding: '32px',
            maxWidth: '1400px',
            margin: '0 auto',
            fontFamily: '"Poppins", sans-serif',
            backgroundColor: theme.gray[50],
            minHeight: '100vh'
        }}>
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
                `}
            </style>

            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '32px',
                flexWrap: 'wrap',
                gap: '20px'
            }}>
                <div>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '12px'
                    }}>
                        <div style={{
                            backgroundColor: theme.primary[100],
                            padding: '12px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FolderKanban size={28} color={theme.primary[600]} />
                        </div>
                        <h1 style={{
                            fontSize: '28px',
                            fontWeight: '700',
                            color: theme.gray[900],
                            margin: 0,
                            background: `linear-gradient(135deg, ${theme.primary[500]} 0%, ${theme.primary[600]} 100%)`,
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            color: 'transparent'
                        }}>
                            Project Management
                        </h1>
                    </div>
                    <p style={{
                        color: theme.gray[600],
                        fontSize: '16px',
                        margin: 0,
                        maxWidth: '500px'
                    }}>
                        Manage projects, track progress, and assign to team members
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: `linear-gradient(135deg, ${theme.primary[500]} 0%, ${theme.primary[600]} 100%)`,
                        color: 'white',
                        padding: '12px 24px',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 6px 20px 0 rgba(16, 185, 129, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 14px 0 rgba(16, 185, 129, 0.3)';
                    }}
                >
                    <Plus size={20} />
                    <span>Create Project</span>
                </button>
            </div>

            {/* Tab Navigation */}
            <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '24px',
                backgroundColor: 'white',
                padding: '8px',
                borderRadius: '12px',
                border: `1px solid ${theme.gray[200]}`,
                width: 'fit-content'
            }}>
                <button
                    onClick={() => setActiveTab('projects')}
                    style={{
                        padding: '12px 24px',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: activeTab === 'projects' ? theme.primary[500] : 'transparent',
                        color: activeTab === 'projects' ? 'white' : theme.gray[600],
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '14px',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <FolderKanban size={18} />
                    Projects
                </button>
                <button
                    onClick={() => setActiveTab('gantt')}
                    style={{
                        padding: '12px 24px',
                        border: 'none',
                        borderRadius: '8px',
                        backgroundColor: activeTab === 'gantt' ? theme.primary[500] : 'transparent',
                        color: activeTab === 'gantt' ? 'white' : theme.gray[600],
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '14px',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <GanttChart size={18} />
                    Gantt Charts
                </button>
            </div>

            {activeTab === 'projects' ? (
                <>
                    {/* View Controls */}
                    <div style={{
                        display: 'flex',
                        gap: '16px',
                        marginBottom: '32px',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        padding: '24px',
                        backgroundColor: 'white',
                        borderRadius: '16px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                        border: `1px solid ${theme.gray[200]}`
                    }}>
                        <button
                            onClick={() => { setView('all'); setSelectedStatus(''); }}
                            style={{
                                padding: '10px 20px',
                                border: `1px solid ${view === 'all' ? theme.primary[500] : theme.gray[300]}`,
                                borderRadius: '8px',
                                backgroundColor: view === 'all' ? theme.primary[50] : 'white',
                                color: view === 'all' ? theme.primary[700] : theme.gray[700],
                                cursor: 'pointer',
                                fontWeight: '500',
                                fontSize: '14px',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                if (view !== 'all') {
                                    e.target.style.backgroundColor = theme.primary[50];
                                    e.target.style.borderColor = theme.primary[300];
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (view !== 'all') {
                                    e.target.style.backgroundColor = 'white';
                                    e.target.style.borderColor = theme.gray[300];
                                }
                            }}
                        >
                            All Projects
                        </button>
                        <button
                            onClick={() => { setView('priority'); setSelectedStatus(''); }}
                            style={{
                                padding: '10px 20px',
                                border: `1px solid ${view === 'priority' ? theme.primary[500] : theme.gray[300]}`,
                                borderRadius: '8px',
                                backgroundColor: view === 'priority' ? theme.primary[50] : 'white',
                                color: view === 'priority' ? theme.primary[700] : theme.gray[700],
                                cursor: 'pointer',
                                fontWeight: '500',
                                fontSize: '14px',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                if (view !== 'priority') {
                                    e.target.style.backgroundColor = theme.primary[50];
                                    e.target.style.borderColor = theme.primary[300];
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (view !== 'priority') {
                                    e.target.style.backgroundColor = 'white';
                                    e.target.style.borderColor = theme.gray[300];
                                }
                            }}
                        >
                            By Priority
                        </button>
                        <button
                            onClick={() => { setView('overdue'); setSelectedStatus(''); }}
                            style={{
                                padding: '10px 20px',
                                border: `1px solid ${view === 'overdue' ? theme.red[500] : theme.gray[300]}`,
                                borderRadius: '8px',
                                backgroundColor: view === 'overdue' ? theme.red[50] : 'white',
                                color: view === 'overdue' ? theme.red[700] : theme.gray[700],
                                cursor: 'pointer',
                                fontWeight: '500',
                                fontSize: '14px',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                if (view !== 'overdue') {
                                    e.target.style.backgroundColor = theme.red[50];
                                    e.target.style.borderColor = theme.red[300];
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (view !== 'overdue') {
                                    e.target.style.backgroundColor = 'white';
                                    e.target.style.borderColor = theme.gray[300];
                                }
                            }}
                        >
                            Overdue
                        </button>

                        <select
                            value={selectedStatus}
                            onChange={(e) => {
                                setSelectedStatus(e.target.value);
                                setView('status');
                            }}
                            style={{
                                padding: '10px 16px',
                                border: `1px solid ${theme.gray[300]}`,
                                borderRadius: '8px',
                                backgroundColor: 'white',
                                fontSize: '14px',
                                fontFamily: '"Poppins", sans-serif',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => {
                                e.target.style.borderColor = theme.primary[500];
                                e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = theme.gray[300];
                                e.target.style.boxShadow = 'none';
                            }}
                        >
                            <option value="">Filter by Status</option>
                            {statusOptions.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>

                        {/* Search */}
                        <div style={{
                            position: 'relative',
                            flex: 1,
                            minWidth: '280px',
                            transition: 'all 0.3s ease'
                        }}>
                            <Search
                                size={20}
                                color={theme.gray[400]}
                                style={{
                                    position: 'absolute',
                                    left: '16px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    transition: 'color 0.3s ease'
                                }}
                            />
                            <input
                                type="text"
                                placeholder="Search projects..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '12px 12px 12px 48px',
                                    border: `1px solid ${theme.gray[300]}`,
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    outline: 'none',
                                    fontFamily: '"Poppins", sans-serif',
                                    backgroundColor: 'white',
                                    transition: 'all 0.3s ease'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = theme.primary[500];
                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = theme.gray[300];
                                    e.target.style.boxShadow = 'none';
                                }}
                            />
                        </div>
                    </div>

                    {/* Create Project Modal */}
                    {showCreateForm && (
                        <div style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                            backdropFilter: 'blur(4px)'
                        }}>
                            <div style={{
                                backgroundColor: 'white',
                                padding: '32px',
                                borderRadius: '16px',
                                width: '90%',
                                maxWidth: '600px',
                                maxHeight: '90vh',
                                overflowY: 'auto',
                                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                                border: `1px solid ${theme.gray[200]}`,
                                fontFamily: '"Poppins", sans-serif'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '24px'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px'
                                    }}>
                                        <div style={{
                                            backgroundColor: theme.primary[100],
                                            padding: '8px',
                                            borderRadius: '8px'
                                        }}>
                                            <Plus size={24} color={theme.primary[600]} />
                                        </div>
                                        <h2 style={{
                                            margin: 0,
                                            color: theme.gray[900],
                                            fontSize: '24px',
                                            fontWeight: '600'
                                        }}>
                                            Create New Project
                                        </h2>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setShowCreateForm(false);
                                            setEmployeeAvailability({ available: true, conflicts: [] });
                                        }}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            padding: '8px',
                                            borderRadius: '6px',
                                            color: theme.gray[500],
                                            transition: 'all 0.3s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.backgroundColor = theme.gray[100];
                                            e.target.style.color = theme.gray[700];
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.backgroundColor = 'transparent';
                                            e.target.style.color = theme.gray[500];
                                        }}
                                    >
                                        <X size={20} />
                                    </button>
                                </div>

                                <form onSubmit={handleCreateProject}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                marginBottom: '8px',
                                                color: theme.gray[700],
                                                fontWeight: '500',
                                                fontSize: '14px'
                                            }}>
                                                Project Name *
                                            </label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={newProject.name}
                                                onChange={handleInputChange}
                                                required
                                                minLength="2"
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: `1px solid ${theme.gray[300]}`,
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    fontFamily: '"Poppins", sans-serif',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = theme.primary[500];
                                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = theme.gray[300];
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            />
                                        </div>

                                        <div>
                                            <label style={{
                                                display: 'block',
                                                marginBottom: '8px',
                                                color: theme.gray[700],
                                                fontWeight: '500',
                                                fontSize: '14px'
                                            }}>
                                                Priority *
                                            </label>
                                            <select
                                                name="priority"
                                                value={newProject.priority}
                                                onChange={handleInputChange}
                                                required
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: `1px solid ${theme.gray[300]}`,
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    fontFamily: '"Poppins", sans-serif',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = theme.primary[500];
                                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = theme.gray[300];
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            >
                                                {priorityOptions.map(priority => (
                                                    <option key={priority} value={priority}>{priority}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={{
                                            display: 'block',
                                            marginBottom: '8px',
                                            color: theme.gray[700],
                                            fontWeight: '500',
                                            fontSize: '14px'
                                        }}>
                                            Description *
                                        </label>
                                        <textarea
                                            name="description"
                                            value={newProject.description}
                                            onChange={handleInputChange}
                                            required
                                            minLength="10"
                                            rows="3"
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: `1px solid ${theme.gray[300]}`,
                                                borderRadius: '8px',
                                                fontSize: '14px',
                                                resize: 'vertical',
                                                fontFamily: '"Poppins", sans-serif',
                                                transition: 'all 0.3s ease'
                                            }}
                                            onFocus={(e) => {
                                                e.target.style.borderColor = theme.primary[500];
                                                e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                            }}
                                            onBlur={(e) => {
                                                e.target.style.borderColor = theme.gray[300];
                                                e.target.style.boxShadow = 'none';
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={{
                                                display: 'block',
                                                marginBottom: '8px',
                                                color: theme.gray[700],
                                                fontWeight: '500',
                                                fontSize: '14px'
                                            }}>
                                                Start Date *
                                            </label>
                                            <input
                                                type="date"
                                                name="startDate"
                                                value={newProject.startDate}
                                                onChange={(e) => handleDateChange('startDate', e.target.value)}
                                                required
                                                min={new Date().toISOString().split('T')[0]}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: `1px solid ${theme.gray[300]}`,
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    fontFamily: '"Poppins", sans-serif',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = theme.primary[500];
                                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = theme.gray[300];
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            />
                                        </div>

                                        <div>
                                            <label style={{
                                                display: 'block',
                                                marginBottom: '8px',
                                                color: theme.gray[700],
                                                fontWeight: '500',
                                                fontSize: '14px'
                                            }}>
                                                Deadline *
                                            </label>
                                            <input
                                                type="date"
                                                name="deadline"
                                                value={newProject.deadline}
                                                onChange={(e) => handleDateChange('deadline', e.target.value)}
                                                required
                                                min={newProject.startDate || new Date().toISOString().split('T')[0]}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: `1px solid ${theme.gray[300]}`,
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    fontFamily: '"Poppins", sans-serif',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = theme.primary[500];
                                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = theme.gray[300];
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={{
                                            display: 'block',
                                            marginBottom: '8px',
                                            color: theme.gray[700],
                                            fontWeight: '500',
                                            fontSize: '14px'
                                        }}>
                                            Client Name
                                        </label>
                                        <input
                                            type="text"
                                            name="clientName"
                                            value={newProject.clientName}
                                            onChange={handleInputChange}
                                            style={{
                                                width: '100%',
                                                padding: '12px',
                                                border: `1px solid ${theme.gray[300]}`,
                                                borderRadius: '8px',
                                                fontSize: '14px',
                                                fontFamily: '"Poppins", sans-serif',
                                                transition: 'all 0.3s ease'
                                            }}
                                            onFocus={(e) => {
                                                e.target.style.borderColor = theme.primary[500];
                                                e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                            }}
                                            onBlur={(e) => {
                                                e.target.style.borderColor = theme.gray[300];
                                                e.target.style.boxShadow = 'none';
                                            }}
                                        />
                                    </div>

                                    {/* Assignment Section with Availability Check */}
                                    <div style={{ marginBottom: '24px' }}>
                                        <label style={{
                                            display: 'block',
                                            marginBottom: '12px',
                                            color: theme.gray[700],
                                            fontWeight: '500',
                                            fontSize: '14px'
                                        }}>
                                            Assign Project
                                        </label>

                                        {/* Employee Selection with Availability */}
                                        <div style={{ marginBottom: '12px' }}>
                                            <label style={{
                                                display: 'block',
                                                marginBottom: '8px',
                                                color: theme.gray[600],
                                                fontSize: '14px'
                                            }}>
                                                Select Employee:
                                            </label>
                                            <select
                                                name="assignedEmployeeId"
                                                value={newProject.assignedEmployeeId}
                                                onChange={handleInputChange}
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: `1px solid ${theme.gray[300]}`,
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    fontFamily: '"Poppins", sans-serif',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = theme.primary[500];
                                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = theme.gray[300];
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            >
                                                <option value="">Select employee...</option>
                                                {employees.map(employee => {
                                                    const availability = checkEmployeeAvailability(
                                                        employee.id,
                                                        newProject.startDate,
                                                        newProject.deadline
                                                    );

                                                    return (
                                                        <option
                                                            key={employee.id}
                                                            value={employee.id}
                                                            style={{
                                                                color: availability.available ? theme.gray[900] : theme.gray[400]
                                                            }}
                                                        >
                                                            {employee.firstName} {employee.lastName} - {employee.position}
                                                            {!availability.available && ' (Unavailable)'}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </div>

                                        {/* Availability Status Display */}
                                        {newProject.assignedEmployeeId && newProject.startDate && newProject.deadline && (
                                            <div style={{
                                                marginTop: '8px',
                                                padding: '12px',
                                                borderRadius: '8px',
                                                fontSize: '14px',
                                                backgroundColor: employeeAvailability.available ?
                                                    theme.primary[50] : theme.red[50],
                                                border: `1px solid ${employeeAvailability.available ?
                                                    theme.primary[200] : theme.red[200]}`,
                                                color: employeeAvailability.available ?
                                                    theme.primary[700] : theme.red[700]
                                            }}>
                                                {employeeAvailability.available ? (
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <CheckCircle size={16} />
                                                        <div>
                                                            <div style={{ fontWeight: '600' }}>Employee Available</div>
                                                            <div style={{ fontSize: '12px', opacity: 0.8 }}>
                                                                This employee is available for the selected project duration.
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                                            <AlertCircle size={16} />
                                                            <div style={{ fontWeight: '600' }}>Scheduling Conflicts Detected</div>
                                                        </div>
                                                        <div style={{ fontSize: '12px', marginBottom: '8px' }}>
                                                            This employee has conflicts with existing projects:
                                                        </div>
                                                        <ul style={{
                                                            margin: 0,
                                                            paddingLeft: '20px',
                                                            fontSize: '12px'
                                                        }}>
                                                            {employeeAvailability.conflicts.map((project, index) => (
                                                                <li key={index} style={{ marginBottom: '4px' }}>
                                                                    <strong>{project.name}</strong> ({project.status})
                                                                    <br />
                                                                    <span style={{ opacity: 0.7 }}>
                                                                        {new Date(project.startDate).toLocaleDateString()} - {new Date(project.deadline).toLocaleDateString()}
                                                                    </span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Manual Name Assignment (for email notifications) */}
                                        <div style={{ marginTop: '12px' }}>
                                            <label style={{
                                                display: 'block',
                                                marginBottom: '8px',
                                                color: theme.gray[600],
                                                fontSize: '14px'
                                            }}>
                                                Or assign by name (for email notifications):
                                            </label>
                                            <input
                                                type="text"
                                                name="assignedToUserName"
                                                value={newProject.assignedToUserName}
                                                onChange={handleInputChange}
                                                placeholder="Enter full name (e.g., milton chithenga)"
                                                style={{
                                                    width: '100%',
                                                    padding: '12px',
                                                    border: `1px solid ${theme.gray[300]}`,
                                                    borderRadius: '8px',
                                                    fontSize: '14px',
                                                    fontFamily: '"Poppins", sans-serif',
                                                    transition: 'all 0.3s ease'
                                                }}
                                                onFocus={(e) => {
                                                    e.target.style.borderColor = theme.primary[500];
                                                    e.target.style.boxShadow = `0 0 0 3px ${theme.primary[100]}`;
                                                }}
                                                onBlur={(e) => {
                                                    e.target.style.borderColor = theme.gray[300];
                                                    e.target.style.boxShadow = 'none';
                                                }}
                                            />
                                            <small style={{ color: theme.gray[500], fontSize: '12px', display: 'block', marginTop: '6px' }}>
                                                Enter employee's full name to send automatic email notification
                                            </small>
                                        </div>

                                        {newProject.assignedToUserName && (
                                            <div style={{
                                                padding: '12px',
                                                backgroundColor: theme.primary[50],
                                                border: `1px solid ${theme.primary[200]}`,
                                                borderRadius: '8px',
                                                marginTop: '8px'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Info size={16} color={theme.primary[600]} />
                                                    <span style={{ color: theme.primary[700], fontSize: '14px', fontWeight: '500' }}>
                                                        Email will be sent to: <strong>{newProject.assignedToUserName}</strong>
                                                        ({generateEmailPreview(newProject.assignedToUserName)})
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{
                                        display: 'flex',
                                        gap: '12px',
                                        justifyContent: 'flex-end',
                                        paddingTop: '16px',
                                        borderTop: `1px solid ${theme.gray[200]}`
                                    }}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCreateForm(false);
                                                setEmployeeAvailability({ available: true, conflicts: [] });
                                            }}
                                            style={{
                                                padding: '12px 24px',
                                                border: `1px solid ${theme.gray[300]}`,
                                                borderRadius: '8px',
                                                backgroundColor: 'white',
                                                color: theme.gray[700],
                                                cursor: 'pointer',
                                                fontWeight: '500',
                                                fontSize: '14px',
                                                transition: 'all 0.3s ease'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.backgroundColor = theme.gray[50];
                                                e.target.style.borderColor = theme.gray[400];
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.backgroundColor = 'white';
                                                e.target.style.borderColor = theme.gray[300];
                                            }}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            style={{
                                                padding: '12px 24px',
                                                border: 'none',
                                                borderRadius: '8px',
                                                background: `linear-gradient(135deg, ${theme.primary[500]} 0%, ${theme.primary[600]} 100%)`,
                                                color: 'white',
                                                cursor: loading ? 'not-allowed' : 'pointer',
                                                opacity: loading ? 0.6 : 1,
                                                fontWeight: '600',
                                                fontSize: '14px',
                                                transition: 'all 0.3s ease',
                                                boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.3)'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!loading) {
                                                    e.target.style.transform = 'translateY(-1px)';
                                                    e.target.style.boxShadow = '0 6px 20px 0 rgba(16, 185, 129, 0.4)';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!loading) {
                                                    e.target.style.transform = 'translateY(0)';
                                                    e.target.style.boxShadow = '0 4px 14px 0 rgba(16, 185, 129, 0.3)';
                                                }
                                            }}
                                        >
                                            {loading ? (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{
                                                        width: '16px',
                                                        height: '16px',
                                                        border: '2px solid transparent',
                                                        borderTop: '2px solid white',
                                                        borderRadius: '50%',
                                                        animation: 'spin 1s linear infinite'
                                                    }}></div>
                                                    Creating...
                                                </div>
                                            ) : (
                                                'Create Project'
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Projects Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))',
                        gap: '24px'
                    }}>
                        {filteredProjects.map(project => (
                            <div
                                key={project.id}
                                style={{
                                    border: `1px solid ${theme.gray[200]}`,
                                    borderRadius: '16px',
                                    padding: '24px',
                                    backgroundColor: 'white',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                                    position: 'relative',
                                    borderLeft: isProjectOverdue(project) ? `4px solid ${theme.red[500]}` : `4px solid ${getPriorityColor(project.priority)}`,
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer'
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
                                {isProjectOverdue(project) && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '16px',
                                        right: '16px',
                                        backgroundColor: theme.red[500],
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}>
                                        <AlertCircle size={12} />
                                        Overdue
                                    </div>
                                )}

                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: '16px'
                                }}>
                                    <h3 style={{
                                        fontSize: '18px',
                                        fontWeight: '600',
                                        color: theme.gray[900],
                                        margin: 0,
                                        flex: 1,
                                        marginRight: '12px',
                                        lineHeight: '1.4'
                                    }}>
                                        {project.name}
                                    </h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {getStatusIcon(project.status)}
                                        <span
                                            style={{
                                                backgroundColor: getStatusColor(project.status),
                                                color: 'white',
                                                padding: '6px 12px',
                                                borderRadius: '20px',
                                                fontSize: '12px',
                                                fontWeight: '600',
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            {project.status}
                                        </span>
                                    </div>
                                </div>

                                <p style={{
                                    color: theme.gray[600],
                                    fontSize: '14px',
                                    marginBottom: '20px',
                                    lineHeight: '1.5'
                                }}>
                                    {project.description}
                                </p>

                                {/* Progress Bar */}
                                <div style={{ marginBottom: '20px' }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: '8px'
                                    }}>
                                        <span style={{ fontSize: '14px', color: theme.gray[700], fontWeight: '500' }}>
                                            Progress: {project.progress}%
                                        </span>
                                        <span style={{ fontSize: '14px', color: theme.gray[600] }}>
                                            {project.completedTasks}/{project.taskCount} tasks
                                        </span>
                                    </div>
                                    <div style={{
                                        width: '100%',
                                        height: '8px',
                                        backgroundColor: theme.gray[200],
                                        borderRadius: '4px',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: `${project.progress}%`,
                                            height: '100%',
                                            backgroundColor: getProgressColor(project.progress),
                                            transition: 'width 0.3s ease',
                                            borderRadius: '4px'
                                        }} />
                                    </div>
                                </div>

                                <div style={{
                                    fontSize: '14px',
                                    color: theme.gray[700],
                                    marginBottom: '20px'
                                }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Users size={16} color={theme.gray[500]} />
                                            <div>
                                                <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>Client</div>
                                                <div style={{ fontWeight: '500' }}>{project.clientName || 'N/A'}</div>
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>Priority</div>
                                            <div style={{ color: getPriorityColor(project.priority), fontWeight: '600' }}>
                                                {project.priority}
                                            </div>
                                        </div>

                                        {/* Assigned User Section */}
                                        <div style={{
                                            gridColumn: '1 / -1',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px',
                                            backgroundColor: project.assignedToUserName ? theme.primary[50] : theme.gray[100],
                                            borderRadius: '8px',
                                            border: `1px solid ${project.assignedToUserName ? theme.primary[200] : theme.gray[300]}`
                                        }}>
                                            <Users size={14} color={project.assignedToUserName ? theme.primary[500] : theme.gray[500]} />
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>
                                                    Assigned To
                                                </div>
                                                <div style={{
                                                    fontWeight: '500',
                                                    color: project.assignedToUserName ? theme.primary[600] : theme.gray[600]
                                                }}>
                                                    {project.assignedToUserName || 'Not assigned'}
                                                </div>
                                                {project.assignedToUserName && (
                                                    <div style={{
                                                        fontSize: '11px',
                                                        color: theme.primary[500],
                                                        marginTop: '2px'
                                                    }}>
                                                        {generateEmailPreview(project.assignedToUserName)}
                                                    </div>
                                                )}
                                            </div>
                                            {project.assignedToUserName && (
                                                <div style={{
                                                    padding: '4px 8px',
                                                    backgroundColor: theme.primary[100],
                                                    color: theme.primary[700],
                                                    borderRadius: '12px',
                                                    fontSize: '10px',
                                                    fontWeight: '600',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}>
                                                    <CheckCircle size={10} />
                                                    Notified
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Calendar size={16} color={theme.gray[500]} />
                                            <div>
                                                <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>Start</div>
                                                <div style={{ fontWeight: '500' }}>{new Date(project.startDate).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Clock size={16} color={theme.gray[500]} />
                                            <div>
                                                <div style={{ fontSize: '12px', color: theme.gray[500], fontWeight: '500' }}>Deadline</div>
                                                <div style={{ fontWeight: '500' }}>{new Date(project.deadline).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    gap: '12px',
                                    flexWrap: 'wrap'
                                }}>
                                    <button
                                        onClick={() => handleUpdateProgress(project.id)}
                                        style={{
                                            padding: '8px 16px',
                                            border: `1px solid ${theme.primary[300]}`,
                                            borderRadius: '6px',
                                            backgroundColor: theme.primary[50],
                                            color: theme.primary[700],
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            transition: 'all 0.3s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.backgroundColor = theme.primary[100];
                                            e.target.style.transform = 'translateY(-1px)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.backgroundColor = theme.primary[50];
                                            e.target.style.transform = 'translateY(0)';
                                        }}
                                    >
                                        <BarChart3 size={14} />
                                        Update Progress
                                    </button>
                                    <button
                                        onClick={() => handleDeleteProject(project.id)}
                                        style={{
                                            padding: '8px 16px',
                                            border: `1px solid ${theme.red[300]}`,
                                            borderRadius: '6px',
                                            backgroundColor: theme.red[50],
                                            color: theme.red[600],
                                            fontSize: '13px',
                                            cursor: 'pointer',
                                            fontWeight: '500',
                                            transition: 'all 0.3s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.backgroundColor = theme.red[100];
                                            e.target.style.transform = 'translateY(-1px)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.backgroundColor = theme.red[50];
                                            e.target.style.transform = 'translateY(0)';
                                        }}
                                    >
                                        <Trash2 size={14} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredProjects.length === 0 && !loading && (
                        <div style={{
                            textAlign: 'center',
                            padding: '60px 40px',
                            color: theme.gray[500],
                            border: `2px dashed ${theme.gray[300]}`,
                            borderRadius: '16px',
                            marginTop: '20px',
                            backgroundColor: 'white'
                        }}>
                            <FolderKanban size={48} color={theme.gray[400]} style={{ marginBottom: '16px' }} />
                            <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                                {searchTerm ? 'No projects match your search' : 'No projects found'}
                            </div>
                            <div style={{ fontSize: '14px' }}>
                                {searchTerm ? 'Try adjusting your search terms' : 'Create your first project to get started'}
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <GanttChartView />
            )}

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

export default Projects;