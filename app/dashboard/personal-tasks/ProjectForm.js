import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase";
import Select from 'react-select';
const supabase = createClient();

const FRAMEWORK_OPTIONS = [
    { value: "react", label: "React" },
    { value: "nextjs", label: "Next.js" },
    { value: "vue", label: "Vue.js" },
    { value: "angular", label: "Angular" },
    
];

export default function ProjectForm({ onCreate }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [techStack, setTechStack] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [invitees, setInvitees] = useState([]);
    const [inviteesToAdd, setInviteesToAdd] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function loadUsers() {
            const { data, error } = await supabase
                .from('profiles')
                .select('id, username')
                .neq('username', '');

            if (error) {
                console.error("Error loading users:", error.message);
            } else {
                setAllUsers(data.map(u => ({ value: u.id, label: u.username })));
            }
        }

        loadUsers();
    }, []);

    const handleInviteesToAddChange = (selectedUsers) => {
        
        if (!selectedUsers) {
            setInviteesToAdd([]);
            return;
        }

        
        const newInvitees = selectedUsers.map(user => {
            const existing = inviteesToAdd.find(inv => inv.value === user.value);
            return existing ? existing : { ...user, role: 'member' };
        });
        setInviteesToAdd(newInvitees);
    };

    const handleRoleChangeForToAdd = (userId, newRole) => {
        setInviteesToAdd(prev =>
            prev.map(inv =>
                inv.value === userId ? { ...inv, role: newRole } : inv
            )
        );
    };

    const handleAddInvitees = () => {
        if (!inviteesToAdd.length) return;

        
        const existingAdmin = invitees.some(inv => inv.role === 'admin');
        const newAdmins = inviteesToAdd.filter(inv => inv.role === 'admin');

        if (existingAdmin && newAdmins.length > 0) {
            alert('Only one admin allowed per project.');
            return;
        }
        if (newAdmins.length > 1) {
            alert('Only one admin allowed in new invitees.');
            return;
        }

       
        const newInviteesClean = inviteesToAdd.filter(inv =>
            !invitees.some(existing => existing.userId === inv.value)
        ).map(inv => ({
            userId: inv.value,
            username: inv.label,
            role: inv.role,
        }));

        setInvitees([...invitees, ...newInviteesClean]);
        setInviteesToAdd([]);
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) return setError("Project name is required.");

        setLoading(true);
        const {
            data: { session },
        } = await supabase.auth.getSession();
        const ownerId = session?.user?.id;

        const { data, error: projectError } = await supabase
            .from("projects")
            .insert([{ name, description, owner_id: ownerId, start_date: startDate, end_date: endDate, tech_stack: techStack.map(s => s.value) }])
            .select()
            .single();

        if (projectError) {
            setError(projectError.message);
            setLoading(false);
            return;
        }

        
        const memberInserts = [
            { project_id: data.id, user_id: ownerId, role: "owner" },
            ...invitees.map(inv => ({ project_id: data.id, user_id: inv.userId, role: inv.role })),
        ];
       
        const uniqueMembersMap = new Map();
        memberInserts.forEach(item => {
            uniqueMembersMap.set(`${item.project_id}-${item.user_id}`, item);
        });
        const uniqueMembers = Array.from(uniqueMembersMap.values());

        
        const { error: memberError } = await supabase
            .from("project_members")
            .upsert(uniqueMembers, { onConflict: ['project_id', 'user_id'] });

        if (memberError) {
            setError(`Error adding members: ${memberError.message}`);
            setLoading(false);
            return;
        }


        onCreate({ ...data, membershipRole: "owner" });
       
        setName(""); setDescription(""); setStartDate(""); setEndDate(""); setTechStack([]); setInvitees([]);
        setLoading(false);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input placeholder="Project Name*" value={name} onChange={e => setName(e.target.value)} className="border px-3 py-2 rounded w-full" required />
                <input type="date" placeholder="Start Date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border px-3 py-2 rounded w-full" />
                <input type="date" placeholder="End Date" value={endDate} onChange={e => setEndDate(e.target.value)} className="border px-3 py-2 rounded w-full" />
            </div>
            <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} className="border px-3 py-2 rounded w-full" rows={3} />
            <div>
                <label className="block mb-1">Tech Stack</label>
                <Select
                    isMulti
                    options={FRAMEWORK_OPTIONS}
                    value={techStack}
                    onChange={setTechStack}
                    className="w-full"
                    placeholder="Select frameworks & languages..."
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end">
                <div>
                    <Select
                        options={allUsers}
                        value={inviteesToAdd}
                        onChange={handleInviteesToAddChange}
                        className="w-full"
                        isMulti
                        placeholder="Select users to invite..."
                    />

                </div>

            </div>

            {inviteesToAdd.length > 0 && (
                <div className="mt-2 space-y-2">
                    {inviteesToAdd.map((user, idx) => (
                        <div key={user.value} className="flex items-center gap-2">
                            <span>{user.label}</span>
                            <select
                                value={user.role}
                                onChange={e => handleRoleChangeForToAdd(user.value, e.target.value)}
                                className="border px-2 py-1 rounded"
                            >
                                <option value="member">Member</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    ))}
                </div>
            )}

            <button
                type="button"
                onClick={handleAddInvitees}
                disabled={inviteesToAdd.length === 0}
                className="bg-green-500 text-white px-4 py-2 rounded mt-2"
            >
                Add Selected Users
            </button>

            {error && <p className="text-red-500">{error}</p>}

            <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded mt-4"
            >
                {loading ? "Creating Project..." : "Create Project"}
            </button>
        </form>
    );
}