import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import Link from 'next/link';
import ProjectItem from './ProjectItem';

const supabase = createClient();

export default function ProjectList() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [filterRole, setFilterRole] = useState('all');

    useEffect(() => {
        async function fetchProjects() {
            setLoading(true);
            const { data: { session } } = await supabase.auth.getSession();
            const currentUserId = session?.user?.id;

            const { data: rawProjects } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
            const projectIds = rawProjects.map(p => p.id);

            const { data: members } = await supabase
                .from('project_members')
                .select('project_id, user_id, role')
                .in('project_id', projectIds);

            const withRoles = rawProjects.map(p => {
                const member = members.find(m => m.project_id === p.id && m.user_id === currentUserId);
                return { ...p, membershipRole: member?.role || 'member' };
            });

            setProjects(withRoles);
            setLoading(false);
        }

        fetchProjects();
    }, []);

    const filtered = projects.filter(p =>
        filterRole === 'all' || p.membershipRole === filterRole
    );

    if (loading && !projects.length) return <p>Loading projects...</p>;
    if (!projects.length) return <p className="text-gray-400">No projects found.</p>;

    return (
        <div className="max-w-4xl mx-auto p-4">
            <h2 className="text-2xl font-bold mb-4">My Projects</h2>
            <div className="flex gap-2 mb-6">
                {['all', 'owner', 'admin', 'member'].map(role => (
                    <button
                        key={role}
                        onClick={() => setFilterRole(role)}
                        className={`px-3 py-1 rounded ${filterRole === role ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                    </button>
                ))}
            </div>

            {filtered.length
                ? filtered.map(p => (
                    <Link key={p.id} href={`/projects/${p.id}`}>
                        <ProjectItem project={p} />
                    </Link>
                ))
                : <p className="text-gray-500">No projects match this filter.</p>
            }
        </div>
    );
}

