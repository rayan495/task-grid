export default function ProjectDetails({ project, userRole, onClose }) {
    return (
        <div className="modal">
            <button onClick={onClose}>Close</button>

            <h2>{project.name}</h2>
            <p>{project.description}</p>
            <p>Start: {project.start_date}</p>
            <p>End: {project.end_date}</p>
            <p>Tech Stack: {project.tech_stack.join(', ')}</p>

            <h3>Members</h3>
            <ul>
                {project.members.map(m => (
                    <li key={m.user_id}>{m.username} ({m.role})</li>
                ))}
            </ul>

            {userRole === 'owner' && (
                <div className="actions">
                    <button onClick={onEdit}>Edit</button>
                    <button onClick={onDelete}>Delete</button>
                </div>
            )}
        </div>
    );
}
