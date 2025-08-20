import { FaProjectDiagram } from 'react-icons/fa';
import { formatDistanceToNowStrict, parseISO, differenceInDays } from 'date-fns';

export default function ProjectItem({ project }) {
    const badgeColor = {
        owner: 'bg-green-500',
        admin: 'bg-blue-500',
        member: 'bg-yellow-500'
    }[project.membershipRole] || 'bg-gray-400';

    const createdAt = project.created_at ? parseISO(project.created_at) : null;
    const createdDateFormatted = createdAt ? createdAt.toLocaleDateString() : 'Unknown';

    const endDate = project.end_date ? parseISO(project.end_date) : null;
    const remainingDays = endDate ? differenceInDays(endDate, new Date()) : null;

    return (
        <div className="border p-4 rounded shadow bg-white text-black mb-4 flex gap-4 items-start">
            {/* Icon on the left */}
            <div className="text-3xl text-blue-600 mt-1">
                <FaProjectDiagram />
            </div>

            {/* Project info */}
            <div className="flex-1">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold">{project.name}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${badgeColor} text-white capitalize`}>
                        {project.membershipRole}
                    </span>
                </div>

                {project.description && (
                    <p className="text-sm text-gray-700 mt-1">{project.description}</p>
                )}

                <div className="text-sm text-gray-600 mt-2 space-y-1">
                    <p><strong>Created:</strong> {createdDateFormatted}</p>
                    {remainingDays !== null && (
                        <p>
                            <strong>Time Left:</strong> {remainingDays > 0
                                ? `${remainingDays} day${remainingDays > 1 ? 's' : ''} remaining`
                                : 'Ended'}
                        </p>
                    )}
                    <p><strong>Tech Stack:</strong> {project.tech_stack?.join(', ')}</p>
                </div>
            </div>
        </div>
    );
}

