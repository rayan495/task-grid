"use client";
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { FaTrash, FaSave, FaEdit, FaTimes } from 'react-icons/fa';
import Link from 'next/link';

const supabase = createClient();

export default function MemberDetails() {
    const router = useRouter();
    const { id, userId } = useParams();
    const [loading, setLoading] = useState(true);

    const [member, setMember] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [currentUserRole, setCurrentUserRole] = useState(null);

    const [editingRole, setEditingRole] = useState(false);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);

    
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '' });
    const [editingTaskId, setEditingTaskId] = useState(null);

   
    const handleTaskSubmit = async () => {
        if (!newTask.title || !newTask.description || !newTask.due_date) return;

        if (editingTaskId) {
            
            await supabase
                .from('tasks')
                .update({
                    title: newTask.title,
                    description: newTask.description,
                    due_date: newTask.due_date,
                })
                .eq('id', editingTaskId);

            setTasks((prev) =>
                prev.map((t) =>
                    t.id === editingTaskId ? { ...t, ...newTask } : t
                )
            );
            setEditingTaskId(null);
        } else {
            
            const { data: insertedTask } = await supabase
                .from('tasks')
                .insert({
                    project_id: id,
                    user_id: userId,
                    title: newTask.title,
                    description: newTask.description,
                    due_date: newTask.due_date,
                    status: 'todo',
                })
                .select()
                .single();

            setTasks([...tasks, insertedTask]);
        }

        setNewTask({ title: '', description: '', due_date: '' });
        setShowTaskForm(false);
    };

    const handleEditTask = (task) => {
        setNewTask({
            title: task.title,
            description: task.description,
            due_date: task.due_date,
        });
        setEditingTaskId(task.id);
        setShowTaskForm(true);
    };

    const handleDeleteTask = async (taskId) => {
        await supabase.from('tasks').delete().eq('id', taskId);
        setTasks((prev) => prev.filter((task) => task.id !== taskId));
    };


    useEffect(() => {
        if (!id || !userId) return;

        async function fetchDetails() {
            setLoading(true);

            const { data: sessionData } = await supabase.auth.getSession();
            const currentUserId = sessionData.session.user.id;

            const { data: membershipData } = await supabase
                .from('project_members')
                .select('role')
                .eq('project_id', id)
                .eq('user_id', currentUserId)
                .single();

            setCurrentUserRole(membershipData?.role);

            const { data: profiles } = await supabase
                .from('profiles')
                .select('username')
                .eq('id', userId)
                .single();

            const { data: memberMembership } = await supabase
                .from('project_members')
                .select('role')
                .eq('project_id', id)
                .eq('user_id', userId)
                .single();

            setMember({
                username: profiles.username,
                role: memberMembership.role,
            });

            const { data: assignedTasks } = await supabase
                .from('tasks')
                .select('*')
                .eq('project_id', id)
                .eq('user_id', userId);

            setTasks(assignedTasks || []);
            setLoading(false);
        }

        fetchDetails();
    }, [id, userId]);

    const isOwner = currentUserRole === 'owner';
    const isAdmin = currentUserRole === 'admin';

    const handleDelete = async () => {
        await supabase
            .from('project_members')
            .delete()
            .eq('project_id', id)
            .eq('user_id', userId);

        router.push(`/projects/${id}`);
    };

    if (loading) return <p className="text-center text-[var(--color-text)]">Loading...</p>;
    console.log('Project ID:', id);


    return (
        <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-text)] px-6 py-10 relative font-sans">
            {/* Top-right Delete Button */}

            <Link href={`/projects/${id}`} className="mb-6 text-[var(--color-primary)] hover:underline">
                ← Back
            </Link>

            <div className="fixed top-8 left-0 right-0 flex flex-col items-center gap-2 z-50">
                <h1 className="text-5xl font-bold">{member.username}</h1>

                {isOwner && (
                    <button
                        onClick={() => setShowConfirmDelete(true)}
                        className="absolute top-0 right-6 text-red-500 hover:text-red-700 text-lg"
                        title="Remove Member"
                    >
                        <FaTimes size={20} />
                    </button>
                )}
                {!editingRole ? (
                    <div className="inline-flex items-center gap-2 bg-gray-800 px-3 py-1 rounded-full text-sm text-white">
                        <span className="capitalize">{member.role}</span>

                        {isOwner && (
                            <button
                                onClick={() => setEditingRole(true)}
                                title="Edit Role"
                                className="text-[var(--color-primary)] hover:text-blue-400"
                            >
                                <FaEdit size={14} />
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-4">
                        <select
                            value={member.role}
                            onChange={(e) => setMember({ ...member, role: e.target.value })}
                            className="px-3 py-1 rounded border bg-[var(--color-surface)] text-[var(--color-text)]"
                        >
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                        </select>
                        <button
                            onClick={async () => {
                                await supabase
                                    .from('project_members')
                                    .update({ role: member.role })
                                    .eq('project_id', id)
                                    .eq('user_id', userId);
                                setEditingRole(false);
                            }}
                            className="flex items-center gap-1 text-white bg-[var(--color-primary)] px-3 py-1 rounded hover:bg-blue-500 transition"
                        >
                            <FaSave size={14} />
                            <span className="text-sm">Save</span>
                        </button>
                    </div>
                )}

            </div>

            {/* Spacer div so rest of content isn't overlapped */}
            <div className="h-24"></div>


            {/* Tasks Section */}
            <h2 className="text-2xl font-semibold mb-3">Tasks</h2>
            <div className="w-full">
                <table className="table-fixed w-full border border-gray-700 text-sm text-left text-white">
                    <thead className="bg-gray-900">
                        <tr>
                            <th className="w-[20%] px-4 py-2">Title</th>
                            <th className="w-[40%] px-4 py-2">Description</th>
                            <th className="w-[15%] px-4 py-2">Due</th>
                            <th className="w-[15%] px-4 py-2">Status</th>
                            <th className="w-[10%] px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map((task) => (
                            <tr key={task.id} className="border-t border-gray-700 align-top">
                                <td className="px-4 py-2 break-words whitespace-normal">{task.title}</td>
                                <td className="px-4 py-2 break-words whitespace-normal">{task.description}</td>
                                <td className="px-4 py-2">{task.due_date}</td>
                                <td className="px-4 py-2">
                                    <select
                                        value={task.status}
                                        onChange={async (e) => {
                                            const newStatus = e.target.value;
                                            await supabase
                                                .from('tasks')
                                                .update({ status: newStatus })
                                                .eq('id', task.id);
                                            setTasks((prev) =>
                                                prev.map((t) =>
                                                    t.id === task.id ? { ...t, status: newStatus } : t
                                                )
                                            );
                                        }}
                                        className="bg-gray-800 p-1 rounded text-white"
                                        disabled={!(isOwner || isAdmin || task.user_id === userId)}
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in-progress">In Progress</option>
                                        <option value="done">Done</option>
                                    </select>
                                </td>
                                <td className="px-4 py-2 flex gap-2">
                                    {(isOwner || isAdmin) && (
                                        <>
                                            <button
                                                onClick={() => {
                                                    setShowTaskForm(true);
                                                    setEditingTaskId(task.id);
                                                    setNewTask({
                                                        title: task.title,
                                                        description: task.description,
                                                        due_date: task.due_date,
                                                    });
                                                }}
                                                className="text-yellow-400 hover:text-yellow-300"
                                                title="Edit Task"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    await supabase.from('tasks').delete().eq('id', task.id);
                                                    setTasks((prev) => prev.filter((t) => t.id !== task.id));
                                                }}
                                                className="text-red-500 hover:text-red-400"
                                                title="Delete Task"
                                            >
                                                <FaTrash />
                                            </button>
                                        </>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>




            {
                (isOwner || isAdmin) && (
                    <button
                        onClick={() => setShowTaskForm((prev) => !prev)}
                        className="mt-6 bg-[var(--color-primary)] text-white px-4 py-2 rounded-lg hover:bg-blue-500 transition"
                    >
                        {editingTaskId ? 'Edit Task' : showTaskForm ? 'Cancel' : 'Assign New Task'}
                    </button>
                )
            }

            {/* Task Form */}
            {
                showTaskForm && (
                    <div className="mt-4 space-y-4 bg-gray-900 p-6 rounded-lg shadow">
                        <input
                            type="text"
                            placeholder="Task Title"
                            value={newTask.title}
                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            className="w-full px-3 py-2 rounded bg-gray-800 text-white border"
                        />
                        <textarea
                            placeholder="Task Description"
                            value={newTask.description}
                            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                            className="w-full px-3 py-2 rounded bg-gray-800 text-white border"
                        />
                        <input
                            type="date"
                            value={newTask.due_date}
                            onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                            className="w-full px-3 py-2 rounded bg-gray-800 text-white border"
                        />
                        <button
                            onClick={handleTaskSubmit}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                            {editingTaskId ? 'Save Changes' : 'Add Task'}
                        </button>
                    </div>
                )
            }


            {/* Confirmation Prompt for Deletion */}
            {
                showConfirmDelete && (
                    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
                        <div className="bg-[var(--color-surface)] rounded-lg p-6 shadow-lg text-center w-[90%] max-w-sm">
                            <h3 className="text-lg font-semibold mb-4">Remove {member.username} from the project?</h3>
                            <p className="text-sm text-gray-400 mb-6">
                                This action cannot be undone.
                            </p>
                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={handleDelete}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                >
                                    Remove
                                </button>
                                <button
                                    onClick={() => setShowConfirmDelete(false)}
                                    className="bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-600"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >

    );
}

