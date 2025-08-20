import { FaEdit, FaClock } from "react-icons/fa";
import { useState } from "react";

export default function TaskItem({ task, onDelete, onEdit, onToggleStatus }) {
    const [showEditForm, setShowEditForm] = useState(false);
    const [editTitle, setEditTitle] = useState(task.title);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const createdAt = task.created_at ? new Date(task.created_at) : null;

    const formattedDate = createdAt
        ? createdAt.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
        })
        : "Unknown";

    const statusColors = {
        todo: "bg-red-500",
        inProgress: "bg-orange-500",
        done: "bg-green-500",
    };

   
    const nextStatus = (current) => {
        if (current === "todo") return "inProgress";
        if (current === "inProgress") return "done";
        return "todo";
    };

    const handleStatusChange = () => {
        const newStatus = nextStatus(task.status);
        onToggleStatus(task.id, newStatus);
    };

    
    const handleDelete = () => setShowDeleteConfirm(true);
    const cancelDelete = () => setShowDeleteConfirm(false);
    const confirmDelete = () => {
        onDelete(task.id);
        setShowDeleteConfirm(false);
    };

    
    const openEditForm = () => setShowEditForm(true);
    const cancelEdit = () => {
        setEditTitle(task.title);
        setShowEditForm(false);
    };
    const submitEdit = (e) => {
        e.preventDefault();
        if (editTitle.trim()) {
            onEdit(task.id, { title: editTitle.trim() });
            setShowEditForm(false);
        }
    };
    


    return (
        <div className="relative bg-white rounded-lg shadow-md p-4 w-[23%] min-w-[230px] min-h-[160px] flex flex-col justify-between border border-gray-200 hover:shadow-lg transition">

            <button
                onClick={handleDelete}
                className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                title="Delete task"
            >
                ✕
            </button>

            {/* Task Title or Edit Form */}
            {!showEditForm ? (
                <p
                    className={`text-md font-semibold ${task.status === "done" ? "line-through text-gray-400" : "text-gray-800"
                        }`}
                >
                    {task.title}
                </p>
            ) : (
                <form onSubmit={submitEdit} className="flex flex-col space-y-2">
                    <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1"
                    />
                    <div className="flex gap-2 justify-end">
                        <button
                            type="button"
                            onClick={cancelEdit}
                            className="px-3 py-1 bg-gray-300 rounded hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                        >
                            Save
                        </button>
                    </div>
                </form>
            )}

            {/* Action buttons at bottom right */}
            <div className="flex gap-3 justify-end mt-4 items-center">
                {/* Status toggle */}
                <input
                    type="checkbox"
                    id={`status-toggle-${task.id}`}
                    className="hidden"
                    readOnly
                    onClick={handleStatusChange}
                />
                <label
                    className={`w-6 h-6 rounded-full cursor-pointer inline-flex items-center justify-center border-2 border-gray-400
    ${task.status === "todo"
                            ? "bg-red-500"
                            : task.status === "inProgress"
                                ? "bg-orange-500"
                                : "bg-green-500"
                        }`}
                    title={`Status: ${task.status}`}
                    onClick={(e) => {
                        e.preventDefault();
                        handleStatusChange();
                    }}
                >
                    {task.status === "inProgress" && (
                        <FaClock className="text-white text-sm" />
                    )}
                </label>


                {/* Edit */}
                {!showEditForm && (
                    <button
                        onClick={openEditForm}
                        className="p-2 bg-blue-100 text-blue-600 rounded-full hover:scale-110 transition"
                        title="Edit task"
                    >
                        <FaEdit />
                    </button>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded p-6 w-80 max-w-full shadow-lg">
                        <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
                        <p className="mb-6">Are you sure you want to delete this task?</p>
                        <div className="flex justify-end gap-4">
                            <button
                                onClick={cancelDelete}
                                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className="absolute bottom-2 left-2 bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full shadow-sm">
                {formattedDate}
            </div>
        </div>
    );
}
