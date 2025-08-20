import TaskItem from "./TaskItem";
export default function TaskList({ tasks, onDelete, onEdit, onToggleStatus }) {
    if (!tasks || tasks.length === 0) {
        return <p className="text-gray-500 mt-4">No tasks available.</p>;
    }




    return (
        <div className="flex flex-wrap gap-4 justify-start mt-4">
            {tasks.map((task) => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onToggleStatus={onToggleStatus}
                />
            ))}
        </div>
    );
}
