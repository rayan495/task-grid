'use client'
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import Select from 'react-select';

const supabase = createClient();

export default function ProjectDetails() {
    const router = useRouter();
    const { id } = useParams();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentUserRole, setCurrentUserRole] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editEndDate, setEditEndDate] = useState('');
    const [editTechStack, setEditTechStack] = useState([]);

    useEffect(() => {
        if (!id) return;

        async function fetchProjectDetails() {
            setLoading(true);

            const { data: sessionData } = await supabase.auth.getSession();
            const currentUserId = sessionData.session?.user?.id;

            const { data: projectData, error: projectError } = await supabase
                .from('projects')
                .select('*')
                .eq('id', id)
                .single();

            if (projectError) {
                console.error('Error fetching project:', projectError.message);
                setLoading(false);
                return;
            }

            const { data: members, error: membersError } = await supabase
                .from('project_members')
                .select('user_id, role, profiles(username)')
                .eq('project_id', id);

            if (membersError) {
                console.error('Error fetching members:', membersError.message);
                setLoading(false);
                return;
            }

            const currentUserMembership = members.find(m => m.user_id === currentUserId);
            setCurrentUserRole(currentUserMembership?.role || null);

            setProject({
                ...projectData,
                members: members.map(m => ({
                    user_id: m.user_id,
                    username: m.profiles?.username || 'Unknown',
                    role: m.role,
                })),
            });

            setEditName(projectData.name);
            setEditDescription(projectData.description || '');
            setEditEndDate(projectData.end_date ? new Date(projectData.end_date).toISOString().split('T')[0] : '');
            setEditTechStack(projectData.tech_stack || []);

            setLoading(false);
        }

        fetchProjectDetails();
    }, [id]);

    const isOwner = currentUserRole === 'owner';

    if (loading) return <p className="text-[var(--color-text)]">Loading project details...</p>;
    if (!project) return <p className="text-[var(--color-text)]">Project not found.</p>;

    const handleDelete = async () => {
        if (!isOwner) return alert("Only the owner can delete this project.");

        const confirmed = window.confirm("Are you sure you want to delete this project? This action cannot be undone.");

        if (!confirmed) return;

        const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Failed to delete project: ' + error.message);
            return;
        }
        router.push('/dashboard/personal-tasks');
    };

    const handleEditToggle = () => {
        if (!isOwner) return alert("Only the owner can edit this project.");
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
       
        setEditName(project.name);
        setEditDescription(project.description || '');
        setEditEndDate(project.end_date ? new Date(project.end_date).toISOString().split('T')[0] : '');
        setEditTechStack(project.tech_stack || []);
        setIsEditing(false);
    };

    const handleSaveEdit = async () => {
        if (!editName) {
            alert('Project name cannot be empty');
            return;
        }

        const { error } = await supabase
            .from('projects')
            .update({
                name: editName,
                description: editDescription,
                end_date: editEndDate || null,
                tech_stack: editTechStack,
            })
            .eq('id', id);

        if (error) {
            alert('Failed to update project: ' + error.message);
            return;
        }

        setProject(prev => ({
            ...prev,
            name: editName,
            description: editDescription,
            end_date: editEndDate,
            tech_stack: editTechStack,
        }));

        setIsEditing(false);
    };
    const availableTechStack = [
        'React', 'Vue', 'Angular', 'Node.js', 'Express', 'Python',
        'Django', 'Flask', 'PostgreSQL', 'MySQL', 'MongoDB',
        'GraphQL', 'TypeScript', 'JavaScript', 'Tailwind CSS',
        'Next.js', 'Nuxt.js', 'Java', 'Spring Boot', 'C#', 'Ruby on Rails'
    ];

    const techOptions = availableTechStack.map(tech => ({
        value: tech,
        label: tech
    }));

    return (
        <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text)] px-6 py-12 relative">

            {/* Top-right icons only when not editing */}
            {isOwner && !isEditing && (
                <div className="absolute top-4 right-4 flex gap-4">
                    <button
                        className="text-[var(--color-primary)] hover:text-blue-400 transition"
                        onClick={handleEditToggle}
                        title="Edit project details"
                    >
                        <FaEdit size={20} />
                    </button>
                    <button
                        className="text-red-500 hover:text-red-600 transition"
                        onClick={handleDelete}
                        title="Delete project"
                    >
                        <FaTrash size={20} />
                    </button>
                </div>
            )}

            {/* Back Button - Top Left */}
            <button
                className="absolute top-4 left-4 text-[var(--color-primary)] hover:text-blue-400 text-2xl"
                title="Go back"
                onClick={() => router.push('/dashboard/personal-tasks')}
            >
                ←
            </button>

            {isEditing ? (
                <>
                    {/* Editable Project Name */}
                    <input
                        type="text"
                        className="text-4xl font-bold text-center mb-6 text-[var(--color-primary)] border-b-2 border-[var(--color-primary)] bg-transparent outline-none mx-auto block"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                    />

                    {/* Editable Description */}
                    <div className="mb-6 max-w-3xl mx-auto">
                        <label className="block font-semibold text-lg mb-1 text-[var(--color-primary)]">Description</label>
                        <textarea
                            className="border rounded p-4 bg-[var(--color-surface)] text-[var(--color-text)] w-full resize-y"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                        />
                    </div>

                    {/* Editable End Date */}
                    <div className="mb-6 max-w-xs mx-auto">
                        <label className="block font-semibold mb-1 text-[var(--color-primary)]">End Date</label>
                        <input
                            type="date"
                            className="border rounded p-2 w-full bg-[var(--color-surface)] text-[var(--color-text)]"
                            value={editEndDate}
                            onChange={(e) => setEditEndDate(e.target.value)}
                        />
                    </div>

                    {/* Editable Tech Stack */}
                    <div className="mb-6 max-w-md mx-auto">
                        <label className="block font-semibold text-lg mb-1 text-[var(--color-primary)]">Tech Stack</label>

                        <Select
                            isMulti
                            options={techOptions}
                            value={editTechStack.map(tech => ({ value: tech, label: tech }))}
                            onChange={(selectedOptions) =>
                                setEditTechStack(selectedOptions.map(option => option.value))
                            }
                            className="text-black"
                            classNamePrefix="react-select"
                            placeholder="Select technologies..."
                        />

                        {editTechStack.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {editTechStack.map((tech) => (
                                    <span key={tech} className="px-2 py-1 bg-blue-600 text-white rounded text-sm">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>



                    {/* Save & Cancel Buttons */}
                    <div className="flex justify-center gap-4 mt-4">
                        <button
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded flex items-center gap-2"
                            onClick={handleSaveEdit}
                        >
                            <FaSave /> Save
                        </button>
                        <button
                            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded flex items-center gap-2"
                            onClick={handleCancelEdit}
                        >
                            <FaTimes /> Cancel
                        </button>
                    </div>
                </>
            ) : (
                <>
                    {/* Static Project Name */}
                    <h1 className="text-4xl font-bold text-center mb-6 text-[var(--color-primary)]">
                        {project.name}
                    </h1>

                    {/* Static Description */}
                    <div className="mb-6 max-w-3xl mx-auto">
                        <label className="block font-semibold text-lg mb-1 text-[var(--color-primary)]">Description</label>
                        <div className="border rounded p-4 bg-[var(--color-surface)] text-[var(--color-text)]">
                            {project.description || 'No description provided.'}
                        </div>
                    </div>

                    {/* Start & End Dates */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6 max-w-xs mx-auto">
                        <div>
                            <label className="block font-semibold mb-1 text-[var(--color-primary)]">Start Date</label>
                            <div className="border rounded p-2 bg-[var(--color-surface)]">
                                {project.start_date
                                    ? new Date(project.start_date).toLocaleDateString()
                                    : 'N/A'}
                            </div>
                        </div>
                        <div>
                            <label className="block font-semibold mb-1 text-[var(--color-primary)]">End Date</label>
                            <div className="border rounded p-2 bg-[var(--color-surface)]">
                                {project.end_date
                                    ? new Date(project.end_date).toLocaleDateString()
                                    : 'N/A'}
                            </div>
                        </div>
                    </div>

                    {/* Tech Stack */}
                    <div className="mb-6 max-w-xs mx-auto">
                        <label className="block font-semibold text-lg mb-1 text-[var(--color-primary)]">Tech Stack</label>
                        <ul className="list-disc list-inside bg-[var(--color-surface)] border rounded p-4">
                            {project.tech_stack?.length > 0 ? (
                                project.tech_stack.map((tech, idx) => <li key={idx}>{tech}</li>)
                            ) : (
                                <li className="italic text-gray-400">No tech stack specified.</li>
                            )}
                        </ul>
                    </div>

                    {/* Members Table */}
                    <div className="mt-8 max-w-4xl mx-auto">
                        <h2 className="text-2xl font-semibold mb-4 text-[var(--color-primary)]">Members</h2>
                        <div className="overflow-x-auto rounded-lg border border-gray-700 shadow">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-[var(--color-primary)] text-[var(--color-surface)] uppercase text-xs">
                                    <tr>
                                        <th className="px-6 py-3">Username</th>
                                        <th className="px-6 py-3">Role</th>
                                        <th className="px-6 py-3 text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {project.members.map((member, index) => (
                                        <tr
                                            key={member.user_id}
                                            className={`${index % 2 === 0 ? 'bg-[var(--color-surface)]' : 'bg-gray-800'} hover:bg-gray-700 transition`}
                                        >
                                            <td className="px-6 py-4 font-medium text-[var(--color-text)]">{member.username}</td>
                                            <td className="px-6 py-4 text-[var(--color-text)] capitalize">{member.role}</td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    className="text-[var(--color-primary)] hover:text-blue-400 font-medium transition"
                                                    title="Edit member"
                                                    onClick={() => router.push(`/projects/${id}/members/${member.user_id}`)}
                                                >
                                                    Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

        </div>
    );
}
