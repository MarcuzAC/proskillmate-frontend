import React, { useState, useEffect } from 'react';
import {
    Plus, Search, Filter, Edit, Trash2, Eye, Users, Calendar, Clock,
    CheckCircle, Circle, AlertCircle, PlayCircle, PauseCircle,
    FolderKanban, UserCheck, BarChart3, Share2, Download, Upload
} from 'lucide-react';
import { taskAPI, projectAPI, employeeAPI } from '../services/api';

const Tasks = ({ theme }) => {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [selectedProject, setSelectedProject] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    // New task form state
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        projectId: '',
        assignedTo: [],
        priority: 'Medium',
        estimatedHours: 0,
        deadline: '',
        dependencies: []
    });

    // Fetch data
    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await taskAPI.getAll();
            setTasks(response.data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            const response = await projectAPI.getAll();
            const allProjects = response.data;
            setProjects(allProjects);

            // Filter projects to only show those with multiple team members
            const multiMemberProjects = allProjects.filter(project => {
                // Count unique assigned team members
                const assignedMembers = new Set();

                // Check if project has assignedToUserName (from your Projects component)
                if (project.assignedToUserName) {
                    // Split by common separators to count multiple assignees
                    const assignees = project.assignedToUserName.split(/[,&|;/]+/).map(name => name.trim()).filter(name => name);
                    assignees.forEach(name => assignedMembers.add(name));
                }

                // Also check if there are multiple employees assigned via employee IDs
                if (project.assignedEmployees && project.assignedEmployees.length > 1) {
                    project.assignedEmployees.forEach(emp => assignedMembers.add(emp.id));
                }

                return assignedMembers.size > 1;
            });

            setFilteredProjects(multiMemberProjects);
        } catch (error) {
            console.error('Error fetching projects:', error);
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

    // Create new task
    const handleCreateTask = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const taskData = {
                ...newTask,
                estimatedHours: parseInt(newTask.estimatedHours),
                assignedTo: newTask.assignedTo.map(emp => emp.id)
            };

            await taskAPI.create(taskData);

            // Reset form and refresh
            setNewTask({
                title: '',
                description: '',
                projectId: '',
                assignedTo: [],
                priority: 'Medium',
                estimatedHours: 0,
                deadline: '',
                dependencies: []
            });
            setShowCreateForm(false);
            fetchTasks();

            alert('Task created successfully!');
        } catch (error) {
            console.error('Error creating task:', error);
            alert('Error creating task. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Update task status
    const handleUpdateStatus = async (taskId, newStatus) => {
        try {
            await taskAPI.updateStatus(taskId, newStatus);
            fetchTasks();
        } catch (error) {
            console.error('Error updating task status:', error);
        }
    };

    // Delete task
    const handleDeleteTask = async (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await taskAPI.delete(taskId);
                fetchTasks();
            } catch (error) {
                console.error('Error deleting task:', error);
            }
        }
    };

    // Assign employee to task
    const handleAssignEmployee = (employee) => {
        if (!newTask.assignedTo.find(emp => emp.id === employee.id)) {
            setNewTask(prev => ({
                ...prev,
                assignedTo: [...prev.assignedTo, employee]
            }));
        }
    };

    // Remove assigned employee
    const handleRemoveAssignedEmployee = (employeeId) => {
        setNewTask(prev => ({
            ...prev,
            assignedTo: prev.assignedTo.filter(emp => emp.id !== employeeId)
        }));
    };

    // Calculate workload distribution
    const calculateWorkloadDistribution = (assignedEmployees, totalHours) => {
        if (assignedEmployees.length === 0) return [];

        const baseHours = Math.floor(totalHours / assignedEmployees.length);
        const remainder = totalHours % assignedEmployees.length;

        return assignedEmployees.map((employee, index) => ({
            employee,
            hours: index < remainder ? baseHours + 1 : baseHours
        }));
    };

    // Get employees assigned to the selected project
    const getProjectTeamMembers = (projectId) => {
        const project = projects.find(p => p.id === projectId);
        if (!project) return [];

        const teamMembers = [];

        // Get members from assignedToUserName
        if (project.assignedToUserName) {
            const assigneeNames = project.assignedToUserName.split(/[,&|;/]+/).map(name => name.trim()).filter(name => name);
            assigneeNames.forEach(name => {
                const employee = employees.find(emp =>
                    `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(name.toLowerCase()) ||
                    name.toLowerCase().includes(`${emp.firstName} ${emp.lastName}`.toLowerCase())
                );
                if (employee && !teamMembers.find(tm => tm.id === employee.id)) {
                    teamMembers.push(employee);
                }
            });
        }

        // Get members from assignedEmployees if available
        if (project.assignedEmployees) {
            project.assignedEmployees.forEach(empId => {
                const employee = employees.find(e => e.id === empId);
                if (employee && !teamMembers.find(tm => tm.id === employee.id)) {
                    teamMembers.push(employee);
                }
            });
        }

        return teamMembers;
    };

    useEffect(() => {
        fetchTasks();
        fetchProjects();
        fetchEmployees();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewTask(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'Critical': theme.red?.[500] || '#EF4444',
            'High': theme.orange?.[500] || '#F97316',
            'Medium': theme.yellow?.[500] || '#EAB308',
            'Low': theme.green?.[500] || '#10B981'
        };
        return colors[priority] || theme.gray?.[500];
    };

    const getStatusColor = (status) => {
        const colors = {
            'NotStarted': theme.gray?.[500],
            'InProgress': theme.blue?.[500],
            'InReview': theme.yellow?.[500],
            'Completed': theme.green?.[500],
            'Blocked': theme.red?.[500]
        };
        return colors[status] || theme.gray?.[500];
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'NotStarted': return <Circle size={16} />;
            case 'InProgress': return <PlayCircle size={16} />;
            case 'InReview': return <Eye size={16} />;
            case 'Completed': return <CheckCircle size={16} />;
            case 'Blocked': return <AlertCircle size={16} />;
            default: return <Circle size={16} />;
        }
    };

    // Filter tasks based on search and filters
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesProject = !selectedProject || task.projectId === selectedProject;
        const matchesStatus = !filterStatus || task.status === filterStatus;

        return matchesSearch && matchesProject && matchesStatus;
    });

    const statusOptions = ['NotStarted', 'InProgress', 'InReview', 'Completed', 'Blocked'];
    const priorityOptions = ['Critical', 'High', 'Medium', 'Low'];

    const selectedProjectData = projects.find(p => p.id === selectedProject);
    const workloadDistribution = calculateWorkloadDistribution(
        newTask.assignedTo,
        newTask.estimatedHours
    );

    // Get available team members for the selected project
    const availableTeamMembers = newTask.projectId ?
        getProjectTeamMembers(newTask.projectId).filter(emp =>
            !newTask.assignedTo.find(assigned => assigned.id === emp.id)
        ) : [];

    if (loading && tasks.length === 0) {
        return (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <div style={{ color: theme.gray?.[600] }}>Loading tasks...</div>
            </div>
        );
    }

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px',
                flexWrap: 'wrap',
                gap: '20px'
            }}>
                <div>
                    <h1 style={{
                        fontSize: '30px',
                        fontWeight: 'bold',
                        color: theme.gray?.[900],
                        marginBottom: '8px'
                    }}>
                        Task Management
                    </h1>
                    <p style={{ color: theme.gray?.[600] }}>
                        Divide project tasks among multiple team members
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateForm(true)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: theme.blue?.[600] || '#2563EB',
                        color: 'white',
                        padding: '12px 24px',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.backgroundColor = theme.blue?.[700] || '#1D4ED8';
                        e.target.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.backgroundColor = theme.blue?.[600] || '#2563EB';
                        e.target.style.transform = 'translateY(0)';
                    }}
                >
                    <Plus size={20} />
                    <span>Create Task</span>
                </button>
            </div>

            {/* Info Banner */}
            <div style={{
                padding: '16px',
                backgroundColor: theme.blue?.[50] || '#EFF6FF',
                border: `1px solid ${theme.blue?.[200] || '#BFDBFE'}`,
                borderRadius: '8px',
                marginBottom: '24px',
                color: theme.blue?.[800] || '#1E40AF',
                fontSize: '14px'
            }}>
                <strong>Note:</strong> This module is designed for projects with multiple team members.
                Only projects with 2 or more assigned team members are shown.
            </div>

            {/* Filters */}
            <div style={{
                display: 'flex',
                gap: '15px',
                marginBottom: '30px',
                flexWrap: 'wrap',
                alignItems: 'center',
                padding: '20px',
                backgroundColor: 'white',
                borderRadius: '8px',
                border: `1px solid ${theme.gray?.[200]}`
            }}>
                {/* Project Filter */}
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                        Filter by Project
                    </label>
                    <select
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(e.target.value)}
                        style={{
                            padding: '8px 12px',
                            border: `1px solid ${theme.gray?.[300]}`,
                            borderRadius: '4px',
                            backgroundColor: 'white',
                            minWidth: '200px'
                        }}
                    >
                        <option value="">All Projects</option>
                        {filteredProjects.map(project => (
                            <option key={project.id} value={project.id}>
                                {project.name} ({project.assignedToUserName ? project.assignedToUserName.split(/[,&|;/]+/).length : 'Multiple'} members)
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status Filter */}
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                        Filter by Status
                    </label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{
                            padding: '8px 12px',
                            border: `1px solid ${theme.gray?.[300]}`,
                            borderRadius: '4px',
                            backgroundColor: 'white',
                            minWidth: '150px'
                        }}
                    >
                        <option value="">All Status</option>
                        {statusOptions.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>

                {/* Search */}
                <div style={{ position: 'relative', flex: 1, minWidth: '250px' }}>
                    <Search
                        size={20}
                        color={theme.gray?.[400]}
                        style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                        }}
                    />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '8px 8px 8px 40px',
                            border: `1px solid ${theme.gray?.[300]}`,
                            borderRadius: '8px',
                            fontSize: '14px',
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            {/* Create Task Modal */}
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
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '30px',
                        borderRadius: '8px',
                        width: '90%',
                        maxWidth: '800px',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <h2 style={{ marginBottom: '20px', color: theme.gray?.[900], fontSize: '24px' }}>
                            Create New Task
                        </h2>

                        <form onSubmit={handleCreateTask}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                                        Task Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={newTask.title}
                                        onChange={handleInputChange}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '8px 12px',
                                            border: `1px solid ${theme.gray?.[300]}`,
                                            borderRadius: '4px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                                        Priority *
                                    </label>
                                    <select
                                        name="priority"
                                        value={newTask.priority}
                                        onChange={handleInputChange}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '8px 12px',
                                            border: `1px solid ${theme.gray?.[300]}`,
                                            borderRadius: '4px',
                                            fontSize: '14px'
                                        }}
                                    >
                                        {priorityOptions.map(priority => (
                                            <option key={priority} value={priority}>{priority}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                                    Description *
                                </label>
                                <textarea
                                    name="description"
                                    value={newTask.description}
                                    onChange={handleInputChange}
                                    required
                                    rows="3"
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        border: `1px solid ${theme.gray?.[300]}`,
                                        borderRadius: '4px',
                                        fontSize: '14px',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                                        Project *
                                    </label>
                                    <select
                                        name="projectId"
                                        value={newTask.projectId}
                                        onChange={handleInputChange}
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '8px 12px',
                                            border: `1px solid ${theme.gray?.[300]}`,
                                            borderRadius: '4px',
                                            fontSize: '14px'
                                        }}
                                    >
                                        <option value="">Select Project</option>
                                        {filteredProjects.map(project => (
                                            <option key={project.id} value={project.id}>
                                                {project.name} ({project.assignedToUserName ? project.assignedToUserName.split(/[,&|;/]+/).length : 'Multiple'} members)
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                                        Estimated Hours *
                                    </label>
                                    <input
                                        type="number"
                                        name="estimatedHours"
                                        value={newTask.estimatedHours}
                                        onChange={handleInputChange}
                                        required
                                        min="1"
                                        style={{
                                            width: '100%',
                                            padding: '8px 12px',
                                            border: `1px solid ${theme.gray?.[300]}`,
                                            borderRadius: '4px',
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: '15px' }}>
                                <label style={{ display: 'block', marginBottom: '5px', color: theme.gray?.[700], fontWeight: '500' }}>
                                    Deadline
                                </label>
                                <input
                                    type="date"
                                    name="deadline"
                                    value={newTask.deadline}
                                    onChange={handleInputChange}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        border: `1px solid ${theme.gray?.[300]}`,
                                        borderRadius: '4px',
                                        fontSize: '14px'
                                    }}
                                />
                            </div>

                            {/* Task Assignment Section */}
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', marginBottom: '10px', color: theme.gray?.[700], fontWeight: '500' }}>
                                    Assign Task to Team Members
                                </label>

                                {newTask.projectId ? (
                                    <>
                                        {/* Available Employees */}
                                        <div style={{ marginBottom: '15px' }}>
                                            <label style={{ display: 'block', marginBottom: '8px', color: theme.gray?.[600], fontSize: '14px' }}>
                                                Available Team Members ({availableTeamMembers.length}):
                                            </label>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                                                {availableTeamMembers.map(employee => (
                                                    <button
                                                        key={employee.id}
                                                        type="button"
                                                        onClick={() => handleAssignEmployee(employee)}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '6px',
                                                            padding: '6px 12px',
                                                            border: `1px solid ${theme.gray?.[300]}`,
                                                            borderRadius: '20px',
                                                            backgroundColor: 'white',
                                                            cursor: 'pointer',
                                                            fontSize: '12px',
                                                            transition: 'all 0.2s'
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.target.style.backgroundColor = theme.gray?.[50];
                                                            e.target.style.borderColor = theme.blue?.[300];
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.target.style.backgroundColor = 'white';
                                                            e.target.style.borderColor = theme.gray?.[300];
                                                        }}
                                                    >
                                                        <Users size={12} />
                                                        {employee.firstName} {employee.lastName}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Assigned Employees */}
                                        {newTask.assignedTo.length > 0 && (
                                            <div style={{ marginBottom: '15px' }}>
                                                <label style={{ display: 'block', marginBottom: '8px', color: theme.gray?.[600], fontSize: '14px' }}>
                                                    Assigned Team Members ({newTask.assignedTo.length}):
                                                </label>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                    {newTask.assignedTo.map(employee => (
                                                        <div
                                                            key={employee.id}
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '6px',
                                                                padding: '6px 12px',
                                                                border: `1px solid ${theme.blue?.[200]}`,
                                                                borderRadius: '20px',
                                                                backgroundColor: theme.blue?.[50]
                                                            }}
                                                        >
                                                            <UserCheck size={12} color={theme.blue?.[600]} />
                                                            <span style={{ fontSize: '12px', color: theme.blue?.[700] }}>
                                                                {employee.firstName} {employee.lastName}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveAssignedEmployee(employee.id)}
                                                                style={{
                                                                    background: 'none',
                                                                    border: 'none',
                                                                    color: theme.red?.[500],
                                                                    cursor: 'pointer',
                                                                    padding: '2px',
                                                                    borderRadius: '50%'
                                                                }}
                                                            >
                                                                <Trash2 size={10} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Workload Distribution */}
                                        {newTask.assignedTo.length > 0 && newTask.estimatedHours > 0 && (
                                            <div style={{
                                                padding: '15px',
                                                backgroundColor: theme.green?.[50],
                                                border: `1px solid ${theme.green?.[200]}`,
                                                borderRadius: '6px',
                                                marginBottom: '10px'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                                    <BarChart3 size={16} color={theme.green?.[600]} />
                                                    <span style={{ color: theme.green?.[700], fontWeight: '500' }}>
                                                        Workload Distribution
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: '14px', color: theme.green?.[600] }}>
                                                    Total Hours: {newTask.estimatedHours}h divided among {newTask.assignedTo.length} team members
                                                </div>
                                                <div style={{ marginTop: '10px' }}>
                                                    {workloadDistribution.map((distribution, index) => (
                                                        <div key={distribution.employee.id} style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center',
                                                            padding: '8px',
                                                            backgroundColor: 'white',
                                                            borderRadius: '4px',
                                                            marginBottom: '4px',
                                                            border: `1px solid ${theme.green?.[100]}`
                                                        }}>
                                                            <span style={{ fontSize: '12px' }}>
                                                                {distribution.employee.firstName} {distribution.employee.lastName}
                                                            </span>
                                                            <span style={{
                                                                fontSize: '12px',
                                                                fontWeight: '600',
                                                                color: theme.green?.[600]
                                                            }}>
                                                                {distribution.hours}h
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div style={{
                                        padding: '15px',
                                        backgroundColor: theme.yellow?.[50],
                                        border: `1px solid ${theme.yellow?.[200]}`,
                                        borderRadius: '6px',
                                        color: theme.yellow?.[700],
                                        fontSize: '14px'
                                    }}>
                                        Please select a project first to see available team members.
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateForm(false)}
                                    style={{
                                        padding: '10px 20px',
                                        border: `1px solid ${theme.gray?.[300]}`,
                                        borderRadius: '4px',
                                        backgroundColor: 'white',
                                        color: theme.gray?.[700],
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    style={{
                                        padding: '10px 20px',
                                        border: 'none',
                                        borderRadius: '4px',
                                        backgroundColor: theme.blue?.[600],
                                        color: 'white',
                                        cursor: loading ? 'not-allowed' : 'pointer',
                                        opacity: loading ? 0.6 : 1
                                    }}
                                >
                                    {loading ? 'Creating...' : 'Create Task'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tasks Grid */}
            <div style={{ display: 'grid', gap: '20px' }}>
                {filteredTasks.map(task => {
                    const taskProject = projects.find(p => p.id === task.projectId);
                    const assignedEmployees = employees.filter(emp =>
                        task.assignedTo?.includes(emp.id)
                    );

                    return (
                        <div
                            key={task.id}
                            style={{
                                border: `1px solid ${theme.gray?.[200]}`,
                                borderRadius: '8px',
                                padding: '20px',
                                backgroundColor: 'white',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                borderLeft: `4px solid ${getPriorityColor(task.priority)}`
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: '15px'
                            }}>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{
                                        fontSize: '18px',
                                        fontWeight: '600',
                                        color: theme.gray?.[900],
                                        margin: 0,
                                        marginBottom: '5px'
                                    }}>
                                        {task.title}
                                    </h3>
                                    {taskProject && (
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            fontSize: '14px',
                                            color: theme.gray?.[600]
                                        }}>
                                            <FolderKanban size={14} />
                                            {taskProject.name}
                                        </div>
                                    )}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {getStatusIcon(task.status)}
                                    <span
                                        style={{
                                            backgroundColor: getStatusColor(task.status),
                                            color: 'white',
                                            padding: '4px 8px',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: '500'
                                        }}
                                    >
                                        {task.status}
                                    </span>
                                </div>
                            </div>

                            <p style={{
                                color: theme.gray?.[600],
                                fontSize: '14px',
                                marginBottom: '15px',
                                lineHeight: '1.4'
                            }}>
                                {task.description}
                            </p>

                            {/* Assigned Team Members */}
                            {assignedEmployees.length > 0 && (
                                <div style={{ marginBottom: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                        <Users size={14} color={theme.gray?.[500]} />
                                        <span style={{ fontSize: '12px', color: theme.gray?.[600], fontWeight: '500' }}>
                                            Assigned to ({assignedEmployees.length}):
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                                        {assignedEmployees.map(employee => (
                                            <div
                                                key={employee.id}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                    padding: '4px 8px',
                                                    backgroundColor: theme.blue?.[50],
                                                    borderRadius: '12px',
                                                    fontSize: '11px',
                                                    color: theme.blue?.[700]
                                                }}
                                            >
                                                <UserCheck size={10} />
                                                {employee.firstName} {employee.lastName}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                gap: '10px',
                                fontSize: '14px',
                                color: theme.gray?.[700],
                                marginBottom: '15px'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <Clock size={14} />
                                    <strong>Estimate:</strong> {task.estimatedHours}h
                                </div>
                                {task.deadline && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Calendar size={14} />
                                        <strong>Deadline:</strong> {new Date(task.deadline).toLocaleDateString()}
                                    </div>
                                )}
                                <div>
                                    <strong>Priority:</strong>
                                    <span style={{ color: getPriorityColor(task.priority), fontWeight: '600', marginLeft: '4px' }}>
                                        {task.priority}
                                    </span>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                <select
                                    value={task.status}
                                    onChange={(e) => handleUpdateStatus(task.id, e.target.value)}
                                    style={{
                                        padding: '6px 12px',
                                        border: `1px solid ${theme.gray?.[300]}`,
                                        borderRadius: '4px',
                                        backgroundColor: 'white',
                                        fontSize: '12px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {statusOptions.map(status => (
                                        <option key={status} value={status}>{status}</option>
                                    ))}
                                </select>
                                <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    style={{
                                        padding: '6px 12px',
                                        border: `1px solid ${theme.red?.[300]}`,
                                        borderRadius: '4px',
                                        backgroundColor: theme.red?.[50],
                                        color: theme.red?.[600],
                                        fontSize: '12px',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredTasks.length === 0 && !loading && (
                <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    color: theme.gray?.[500],
                    border: `2px dashed ${theme.gray?.[300]}`,
                    borderRadius: '8px',
                    marginTop: '20px'
                }}>
                    {searchTerm || selectedProject || filterStatus ?
                        'No tasks match your filters' :
                        'No tasks found. Create your first task to get started.'
                    }
                </div>
            )}
        </div>
    );
};

export default Tasks;