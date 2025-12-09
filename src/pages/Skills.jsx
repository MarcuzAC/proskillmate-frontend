// src/pages/Skills.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, ChevronDown, ChevronUp, X } from 'lucide-react';
import { employeeAPI, skillAPI } from '../services/api';

const Skills = ({ theme }) => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const [expandedEmployee, setExpandedEmployee] = useState(null);
    const [showAddSkillModal, setShowAddSkillModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [newSkill, setNewSkill] = useState({
        skillName: '',
        category: 'Technical',
        proficiencyLevel: 5,
        yearsOfExperience: 1,
        isCertified: false
    });

    useEffect(() => {
        fetchEmployeesWithSkills();
    }, []);

    const fetchEmployeesWithSkills = async () => {
        setLoading(true);
        setError(null);
        try {
            console.log('Fetching all employees...');
            const response = await employeeAPI.getAll();
            console.log('Employees fetched:', response.data);

            // Use the correct API call to get skills for each employee
            const employeesWithSkills = await Promise.all(
                response.data.map(async (employee) => {
                    try {
                        console.log(`Fetching skills for employee ${employee.id}...`);
                        // Use the correct endpoint: GET /api/Skills/employee/{employeeId}
                        const skillsRes = await skillAPI.getEmployeeSkills(employee.id);
                        console.log(`Skills for employee ${employee.id}:`, skillsRes.data);
                        return {
                            ...employee,
                            skills: skillsRes.data || [],
                        };
                    } catch (skillErr) {
                        console.error(`Error fetching skills for employee ${employee.id}:`, {
                            message: skillErr.message,
                            response: skillErr.response,
                            data: skillErr.response?.data,
                            status: skillErr.response?.status
                        });
                        return {
                            ...employee,
                            skills: [],
                        };
                    }
                })
            );
            setEmployees(employeesWithSkills);
        } catch (err) {
            console.error('Error fetching employees with skills:', {
                message: err.message,
                response: err.response,
                data: err.response?.data,
                status: err.response?.status
            });
            setError('Failed to load employees and their skills');
        } finally {
            setLoading(false);
        }
    };

    const toggleEmployeeExpansion = (employeeId) => {
        setExpandedEmployee(expandedEmployee === employeeId ? null : employeeId);
    };

    const openAddSkillModal = (employee) => {
        setSelectedEmployee(employee);
        setNewSkill({
            skillName: '',
            category: 'Technical',
            proficiencyLevel: 5,
            yearsOfExperience: 1,
            isCertified: false
        });
        setShowAddSkillModal(true);
    };

    const closeAddSkillModal = () => {
        setShowAddSkillModal(false);
        setSelectedEmployee(null);
    };

    const handleAddSkill = async () => {
        if (!newSkill.skillName.trim()) {
            alert('Please enter a skill name');
            return;
        }

        try {
            console.log('Starting to add skill...', { employee: selectedEmployee, newSkill });

            // First, check if the skill exists in the system
            console.log('Fetching all skills...');
            const skillsResponse = await skillAPI.getAll();
            console.log('Available skills:', skillsResponse.data);

            const existingSkill = skillsResponse.data.find(
                skill => skill.name.toLowerCase() === newSkill.skillName.toLowerCase()
            );
            console.log('Existing skill found:', existingSkill);

            let skillId;

            if (existingSkill) {
                // Use existing skill
                skillId = existingSkill.id;
                console.log('Using existing skill with ID:', skillId);
            } else {
                // Create new skill
                console.log('Creating new skill...');

                // Map category string to enum number
                const categoryMap = {
                    'Technical': 0,
                    'SoftSkills': 1,
                    'Management': 2,
                    'Creative': 3,
                    'Analytical': 4
                };

                const skillData = {
                    name: newSkill.skillName,
                    description: `${newSkill.skillName} skill`,
                    category: categoryMap[newSkill.category] || 0 // Default to Technical (0)
                };
                console.log('Skill creation data:', skillData);

                const newSkillResponse = await skillAPI.create(skillData);
                console.log('New skill response:', newSkillResponse);

                skillId = newSkillResponse.data.id;
                console.log('New skill created with ID:', skillId);
            }

            // Add skill to employee
            console.log('Adding skill to employee...');
            const employeeSkillData = {
                skillId: skillId,
                proficiencyLevel: newSkill.proficiencyLevel,
                yearsOfExperience: newSkill.yearsOfExperience,
                isCertified: newSkill.isCertified,
                lastUsed: new Date().toISOString()
            };
            console.log('Employee skill data:', employeeSkillData);

            await skillAPI.addEmployeeSkill(selectedEmployee.id, employeeSkillData);
            console.log('Skill added successfully to employee');

            await fetchEmployeesWithSkills(); // Refresh the data
            closeAddSkillModal();
        } catch (err) {
            console.error('Detailed error adding skill:', {
                message: err.message,
                response: err.response,
                data: err.response?.data,
                status: err.response?.status,
                stack: err.stack
            });
            alert(`Failed to add skill: ${err.response?.data?.message || err.message}`);
        }
    };

    const handleRemoveSkill = async (employeeId, skillId) => {
        if (!window.confirm('Are you sure you want to remove this skill?')) {
            return;
        }

        try {
            console.log('Removing skill...', { employeeId, skillId });
            // Use the correct endpoint: DELETE /api/Skills/employee/{employeeId}/{skillId}
            await skillAPI.removeEmployeeSkill(employeeId, skillId);
            console.log('Skill removed successfully');
            await fetchEmployeesWithSkills(); // Refresh the data
        } catch (err) {
            console.error('Detailed error removing skill:', {
                message: err.message,
                response: err.response,
                data: err.response?.data,
                status: err.response?.status,
                stack: err.stack
            });
            alert(`Failed to remove skill: ${err.response?.data?.message || err.message}`);
        }
    };

    const getProficiencyStars = (level) => {
        const totalStars = 10;
        const filledStars = level;
        const emptyStars = totalStars - filledStars;

        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                {'★'.repeat(filledStars)}
                {'☆'.repeat(emptyStars)}
                <span style={{ marginLeft: '8px', fontSize: '12px', color: theme.gray?.[600] }}>
                    ({level}/10)
                </span>
            </div>
        );
    };

    // Updated filter to include skill search
    const filteredEmployees = employees.filter((employee) => {
        if (!searchTerm) return true;

        const lowerSearchTerm = searchTerm.toLowerCase();

        // Check employee fields
        const employeeMatches =
            employee.firstName?.toLowerCase().includes(lowerSearchTerm) ||
            employee.lastName?.toLowerCase().includes(lowerSearchTerm) ||
            employee.email?.toLowerCase().includes(lowerSearchTerm) ||
            employee.position?.toLowerCase().includes(lowerSearchTerm) ||
            employee.department?.toLowerCase().includes(lowerSearchTerm);

        // Check skills
        const skillMatches = employee.skills?.some(skill =>
            skill.skillName?.toLowerCase().includes(lowerSearchTerm) ||
            skill.category?.toLowerCase().includes(lowerSearchTerm)
        );

        return employeeMatches || skillMatches;
    });

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '256px' }}>
                <div
                    style={{
                        width: '48px',
                        height: '48px',
                        border: '3px solid transparent',
                        borderTop: `3px solid ${theme.primary?.[600] || '#2563eb'}`,
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                    }}
                />
                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ fontSize: '30px', fontWeight: 'bold', color: theme.gray?.[900] || '#111827' }}>
                    Employees & Skills
                </h1>
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '16px' }}>
                <Search
                    size={20}
                    color={theme.gray?.[400] || '#9ca3af'}
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                    type="text"
                    placeholder="Search employees or skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '8px 8px 8px 40px',
                        border: `1px solid ${theme.gray?.[300] || '#d1d5db'}`,
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                    }}
                />
            </div>

            {/* Error */}
            {error && (
                <div
                    style={{
                        padding: '16px',
                        backgroundColor: theme.red?.[50] || '#fef2f2',
                        border: `1px solid ${theme.red?.[200] || '#fecaca'}`,
                        borderRadius: '8px',
                        color: theme.red?.[800] || '#991b1b',
                        fontSize: '14px',
                    }}
                >
                    {error}
                </div>
            )}

            {/* Employees Table */}
            <div style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: theme.gray?.[50] || '#f9fafb' }}>
                        <tr>
                            {['Employee', 'Position', 'Department', 'Skills', 'Actions'].map((header) => (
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
                                <td colSpan="5" style={{ padding: '48px 24px', textAlign: 'center', color: theme.gray?.[500] || '#6b7280', fontSize: '16px' }}>
                                    {searchTerm ? 'No employees or skills match your search' : 'No employees found'}
                                </td>
                            </tr>
                        ) : (
                            filteredEmployees.map((employee) => (
                                <React.Fragment key={employee.id}>
                                    <tr
                                        style={{
                                            borderBottom: `1px solid ${theme.gray?.[200] || '#e5e7eb'}`,
                                            cursor: 'pointer',
                                            backgroundColor: expandedEmployee === employee.id ? theme.gray?.[50] : 'transparent'
                                        }}
                                        onClick={() => toggleEmployeeExpansion(employee.id)}
                                    >
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {expandedEmployee === employee.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                <div>
                                                    <strong>{employee.firstName} {employee.lastName}</strong>
                                                    <div style={{ fontSize: '12px', color: theme.gray?.[500] || '#6b7280' }}>{employee.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>{employee.position || 'Not specified'}</td>
                                        <td style={{ padding: '16px 24px' }}>{employee.department || 'Not assigned'}</td>
                                        <td style={{ padding: '16px 24px' }}>
                                            {employee.skills?.length > 0 ? (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                    {employee.skills.slice(0, 2).map((skill) => (
                                                        <div
                                                            key={skill.id}
                                                            style={{
                                                                padding: '4px 8px',
                                                                backgroundColor: theme.primary?.[50] || '#eff6ff',
                                                                borderRadius: '4px',
                                                                fontSize: '12px'
                                                            }}
                                                        >
                                                            {skill.skillName} ({skill.proficiencyLevel}/10)
                                                        </div>
                                                    ))}
                                                    {employee.skills.length > 2 && (
                                                        <div style={{ fontSize: '12px', color: theme.gray?.[500] }}>
                                                            +{employee.skills.length - 2} more
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span style={{ fontSize: '12px', color: theme.gray?.[500], fontStyle: 'italic' }}>No skills assigned</span>
                                            )}
                                        </td>
                                        <td style={{ padding: '16px 24px', display: 'flex', gap: '8px' }}>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    openAddSkillModal(employee);
                                                }}
                                                style={{
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                    padding: '4px 8px',
                                                    backgroundColor: theme.primary?.[600] || '#2563eb',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                <Plus size={12} />
                                                Add Skill
                                            </button>
                                        </td>
                                    </tr>

                                    {/* Expanded Skills View */}
                                    {expandedEmployee === employee.id && (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '24px', backgroundColor: theme.gray?.[50] || '#f9fafb' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: theme.gray?.[900] }}>
                                                        {employee.firstName}'s Skills
                                                    </h3>

                                                    {employee.skills?.length > 0 ? (
                                                        <div style={{ display: 'grid', gap: '12px' }}>
                                                            {employee.skills.map((skill) => (
                                                                <div
                                                                    key={skill.id}
                                                                    style={{
                                                                        display: 'flex',
                                                                        justifyContent: 'space-between',
                                                                        alignItems: 'center',
                                                                        padding: '16px',
                                                                        backgroundColor: 'white',
                                                                        borderRadius: '8px',
                                                                        border: `1px solid ${theme.gray?.[200] || '#e5e7eb'}`
                                                                    }}
                                                                >
                                                                    <div style={{ flex: 1 }}>
                                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                                            <div>
                                                                                <strong style={{ fontSize: '16px' }}>{skill.skillName}</strong>
                                                                                <span style={{ marginLeft: '12px', fontSize: '14px', color: theme.gray?.[600], backgroundColor: theme.gray?.[100], padding: '2px 8px', borderRadius: '12px' }}>
                                                                                    {skill.category}
                                                                                </span>
                                                                            </div>
                                                                            {skill.isCertified && (
                                                                                <span style={{ fontSize: '12px', color: theme.green?.[600], fontWeight: '500' }}>
                                                                                    ✅ Certified
                                                                                </span>
                                                                            )}
                                                                        </div>

                                                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '14px' }}>
                                                                            <div>
                                                                                <strong>Proficiency:</strong>
                                                                                {getProficiencyStars(skill.proficiencyLevel)}
                                                                            </div>
                                                                            <div>
                                                                                <strong>Experience:</strong> {skill.yearsOfExperience} years
                                                                            </div>
                                                                            <div>
                                                                                <strong>Last Used:</strong> {new Date(skill.lastUsed).toLocaleDateString()}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <button
                                                                        onClick={() => handleRemoveSkill(employee.id, skill.skillId)}
                                                                        style={{
                                                                            cursor: 'pointer',
                                                                            padding: '8px',
                                                                            backgroundColor: theme.red?.[50] || '#fef2f2',
                                                                            border: `1px solid ${theme.red?.[200] || '#fecaca'}`,
                                                                            borderRadius: '4px',
                                                                            color: theme.red?.[600] || '#dc2626'
                                                                        }}
                                                                        title="Remove skill"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div style={{ textAlign: 'center', padding: '32px', color: theme.gray?.[500] }}>
                                                            No skills assigned yet. Click "Add Skill" to get started.
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Skill Modal */}
            {showAddSkillModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '24px',
                        borderRadius: '12px',
                        width: '90%',
                        maxWidth: '500px',
                        maxHeight: '90vh',
                        overflow: 'auto'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '600' }}>
                                Add Skill to {selectedEmployee?.firstName} {selectedEmployee?.lastName}
                            </h2>
                            <button onClick={closeAddSkillModal} style={{ cursor: 'pointer', border: 'none', background: 'none' }}>
                                <X size={20} />
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Skill Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g., C# Programming, React.js, Project Management"
                                    value={newSkill.skillName}
                                    onChange={(e) => setNewSkill({ ...newSkill, skillName: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        border: `1px solid ${theme.gray?.[300] || '#d1d5db'}`,
                                        borderRadius: '6px',
                                        fontSize: '14px'
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Category</label>
                                <select
                                    value={newSkill.category}
                                    onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        border: `1px solid ${theme.gray?.[300] || '#d1d5db'}`,
                                        borderRadius: '6px',
                                        fontSize: '14px'
                                    }}
                                >
                                    <option value="Technical">Technical</option>
                                    <option value="SoftSkills">Soft Skills</option>
                                    <option value="Management">Management</option>
                                    <option value="Creative">Creative</option>
                                    <option value="Analytical">Analytical</option>
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                                    Proficiency Level: {newSkill.proficiencyLevel}/10
                                </label>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={newSkill.proficiencyLevel}
                                    onChange={(e) => setNewSkill({ ...newSkill, proficiencyLevel: parseInt(e.target.value) })}
                                    style={{ width: '100%' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: theme.gray?.[600], marginTop: '4px' }}>
                                    <span>Beginner</span>
                                    <span>Expert</span>
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Years of Experience</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="50"
                                    value={newSkill.yearsOfExperience}
                                    onChange={(e) => setNewSkill({ ...newSkill, yearsOfExperience: parseInt(e.target.value) })}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        border: `1px solid ${theme.gray?.[300] || '#d1d5db'}`,
                                        borderRadius: '6px',
                                        fontSize: '14px'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input
                                    type="checkbox"
                                    id="isCertified"
                                    checked={newSkill.isCertified}
                                    onChange={(e) => setNewSkill({ ...newSkill, isCertified: e.target.checked })}
                                />
                                <label htmlFor="isCertified" style={{ fontWeight: '500' }}>Certified in this skill</label>
                            </div>

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                                <button
                                    onClick={closeAddSkillModal}
                                    style={{
                                        padding: '8px 16px',
                                        border: `1px solid ${theme.gray?.[300] || '#d1d5db'}`,
                                        borderRadius: '6px',
                                        backgroundColor: 'white',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddSkill}
                                    style={{
                                        padding: '8px 16px',
                                        border: 'none',
                                        borderRadius: '6px',
                                        backgroundColor: theme.primary?.[600] || '#2563eb',
                                        color: 'white',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Add Skill
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Skills;