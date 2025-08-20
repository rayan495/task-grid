"use client"
import { useEffect, useState } from "react";
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import { createClient } from "@/lib/supabase";
import { FaSearch } from "react-icons/fa";
import { FaBars, FaTimes, FaClipboardList } from "react-icons/fa";
import { FaChevronDown, FaChevronUp } from "react-icons/fa6";
import { FaProjectDiagram } from "react-icons/fa";
import ProjectList from './ProjectList';
import ProjectForm from './ProjectForm';
import PomodoroTimer from "@/app/pomodoro/page";
import { FaClock } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { FiLogOut } from "react-icons/fi";




const supabase = createClient();

export default function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [taskInput, setTaskInput] = useState('');
    const [session, setSession] = useState(null);
    const [supabase] = useState(() => createClient());
    const [showTasks, setShowTasks] = useState(false);
    const [showInput, setShowInput] = useState(false);
    const [filterStatus, setFilterStatus] = useState("todo");
    const [projects, setProjects] = useState([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [showProjects, setShowProjects] = useState(false); // for toggling view
    const [projectRoleFilter, setProjectRoleFilter] = useState("all"); // all | owner | admin | member
    const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
    const [showProjectInput, setShowProjectInput] = useState(false);
    const [showTimer, setShowTimer] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const [username, setUsername] = useState("");
    const [totalTasks, setTotalTasks] = useState(0);
    const [completedTasks, setCompletedTasks] = useState(0);
    const [projectsJoined, setProjectsJoined] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchedTasks, setSearchedTasks] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [categoriesOpen, setCategoriesOpen] = useState(false);
    const [hobbies, setHobbies] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showCategories, setShowCategories] = useState(false);

    const user = supabase.auth.getUser();

    useEffect(() => {
        const fetchDashboardStats = async () => {
            const {
                data: { user },
                error: userError,
            } = await supabase.auth.getUser();

            if (userError || !user) {
                console.error("User not logged in");
                return;
            }

            const userId = user.id;
            setUsername(user.user_metadata.username || "User");

            
            const { data: allTasks = [] } = await supabase
                .from("tasks")
                .select("id")
                .eq("user_id", userId);
            setTotalTasks(allTasks.length);

            
            const { data: completed = [] } = await supabase
                .from("tasks")
                .select("id")
                .eq("user_id", userId)
                .eq("status", "done");
            setCompletedTasks(completed.length);

            
            const { data: memberProjects = [], error: memberError } = await supabase
                .from("project_members")
                .select("project_id")
                .eq("user_id", userId);

            if (memberError) {
                console.error("Error fetching project memberships:", memberError.message);
            }

            
            const { data: ownedProjects = [], error: ownerError } = await supabase
                .from("projects")
                .select("id")
                .eq("owner_id", userId);

            if (ownerError) {
                console.error("Error fetching owned projects:", ownerError.message);
            }

           
            const memberIds = memberProjects.map(p => p.project_id);
            const ownerIds = ownedProjects.map(p => p.id);

            const allProjectIds = [...new Set([...memberIds, ...ownerIds])];

            setProjectsJoined(allProjectIds.length);
        };

        fetchDashboardStats();

    }, []);

    const handleChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

       
        if (value.trim() === "") {
            navigate("/all-tasks"); 
        }
    };


    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            const trimmedTerm = searchTerm.trim();
            if (trimmedTerm !== "") {
                router.push(`/all-tasks?search=${encodeURIComponent(trimmedTerm)}`);
            }
        }
    }

    const handleSearch = async (e) => {
        e.preventDefault();

        if (!searchQuery.trim()) return;

        const {
            data: { session },
        } = await supabase.auth.getSession();

        const { data, error } = await supabase
            .from("tasks")
            .select("*")
            .ilike("title", `%${searchQuery}%`)
            .eq("user_id", session.user.id);

        if (!error) {
            setSearchedTasks(data);
            setIsSearching(true);     
            setShowTasks(false);      
        }
    };



    useEffect(() => {
        const fetchData = async () => {
            const {
                data: { user },
                error,
            } = await supabase.auth.getUser();

            if (error || !user) {
                console.error("User not logged in");
                return;
            }

            const userId = user.id;
            setUsername(user.user_metadata.username || "User");

            
            const { data: allTasks, error: totalError } = await supabase
                .from("tasks")
                .select("id")
                .eq("user_id", userId);

            if (totalError) {
                console.error("Failed to fetch total tasks:", totalError.message);
            } else {
                setTotalTasks(allTasks.length);
            }

            
            const { data: doneTasks, error: doneError } = await supabase
                .from("tasks")
                .select("id")
                .eq("user_id", userId)
                .eq("status", "done");

            if (doneError) {
                console.error("Failed to fetch completed tasks:", doneError.message);
            } else {
                setCompletedTasks(doneTasks.length);
            }
        };

        fetchData();
    }, [supabase]);


    useEffect(() => {
        const getUsername = async () => {
            const {
                data: { user },
                error: sessionError,
            } = await supabase.auth.getUser();

            if (sessionError || !user) {
                console.error("User not logged in");
                return;
            }

            
            const userData = user.user_metadata;
            setUsername(userData.username || "User");
        };

        getUsername();
    }, [supabase]);


    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            toast.error("Failed to logout, please try again.");
            return;
        }
        toast.success("Logged out successfully");
        setShowLogoutConfirm(false);
        router.push("/LandingPage"); 
    };



    const handleShowTasks = () => {
        setShowTasks(true);
        setShowInput(false); 
    };
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const handleSelect = (value) => {
        setFilterStatus(value);
        setDropdownOpen(false); 
    };
    
    useEffect(() => {

        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });


        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });


        return () => {
            listener.subscription.unsubscribe();
        };
    }, []);
    const filteredTasks = isSearching
        ? tasks.filter((task) =>
            task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : filterStatus === "all"
            ? tasks
            : tasks.filter((task) => task.status === filterStatus);


    useEffect(() => {
        if (!session) {
            setErrors({ fetch: "You must be logged in to see tasks." });
            setTasks([]);
            setIsLoading(false);
            return;
        }

        const fetchTasks = async () => {
            setIsLoading(true);
            try {
                const userId = session.user.id;
                const { data, error } = await supabase
                    .from("tasks")
                    .select("*")
                    .eq("user_id", userId);

                if (error) throw error;

                setTasks(data);
                setErrors({});
            } catch (err) {
                setErrors({ fetch: err.message });
            } finally {
                setIsLoading(false);
            }
        };

        fetchTasks();
    }, [session]);


    const handleTaskInput = (e) => {
        setTaskInput(e.target.value);
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!taskInput.trim()) {
            setErrors({ form: "Task title cannot be empty" });
            return;
        }

        setIsLoading(true);
        try {
            const {
                data: { session },
            } = await supabase.auth.getSession();

            if (!session) {
                setErrors({ form: "You must be logged in to create tasks." });
                setIsLoading(false);
                return;
            }

            const userId = session.user.id;

            const { data, error } = await supabase
                .from('tasks')
                .insert([{ title: taskInput, user_id: userId, status: 'todo', }])
                .select()
                .single();

            if (error) throw error;

            setTasks((prev) => [data, ...prev]);
            setTaskInput("");
            setErrors({});
        } catch (err) {
            setErrors({ form: err.message || "Failed to create task" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setTasks((prev) => prev.filter(task => task.id !== id));
            setErrors({});
        } catch (err) {
            setErrors({ form: err.message || "Failed to delete the task" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = async (id, updatedTask) => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('tasks')
                .update(updatedTask)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;

            setTasks((prev) =>
                prev.map((task) => (task.id === id ? data : task))
            );
            setErrors({});
        } catch (err) {
            setErrors({ form: err.message || "Failed to edit the task" });
        } finally {
            setIsLoading(false);
        }
    };

    const nextStatus = (current) => {
        if (current === "todo") return "inProgress";
        if (current === "inProgress") return "done";
        return "todo";
    };

    const handleToggleStatus = async (id) => {
        const taskToToggle = tasks.find((task) => task.id === id);
        if (!taskToToggle) return;

        const newStatus = nextStatus(taskToToggle.status);

        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('tasks')
                .update({ status: newStatus })
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;

            setTasks((prev) =>
                prev.map((task) => (task.id === id ? data : task))
            );
            setErrors({});
        } catch (err) {
            setErrors({ form: err.message || "Failed to toggle task status" });
        } finally {
            setIsLoading(false);
        }
    };
    const today = new Date();
    const weekday = today.toLocaleDateString("en-US", { weekday: "long" });
    const date = today.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    console.log("Rendering TaskList with tasks:", tasks);
    console.log("Filter status:", filterStatus);
    
    useEffect(() => {
        const fetchProjects = async () => {
            setLoadingProjects(true);

            const { data, error } = await supabase
                .from('project_members')
                .select('project_id ( id, name, description ), role')
                .eq('user_id', session?.user?.id); // or however your session is stored

            if (error) {
                console.error("Error fetching projects:", error.message);
            } else {
                const mapped = data.map((item) => ({
                    ...item.project_id,
                    membershipRole: item.role,
                }));
                setProjects(mapped);
            }

            setLoadingProjects(false);
        };

        if (showProjects) {
            fetchProjects();
        }
    }, [showProjects, session]);

    const filteredProjects = projectRoleFilter === "all"
        ? projects
        : projects.filter((p) => p.membershipRole === projectRoleFilter);


    console.log("Search query:", searchQuery);
    console.log("Tasks shown:", searchedTasks);


    return (
        <div className="min-h-screen bg-gray-100">
            {/* Sidebar - always rendered, only translated in/out */}
            <div
                className={`fixed top-0 left-0 w-64 h-screen bg-[var(--color-surface)] text-white pl-4 pr-6 pt-6 z-50 shadow-lg transform transition-transform duration-300 ${isMenuOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >

                <div className="flex items-center justify-between mb-6">
                    {/* Dashboard text on the left */}
                    <h2
                        className="text-2xl font-extrabold tracking-wide"
                        style={{
                            background: "linear-gradient(90deg, var(--color-primary), var(--color-accent))",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.4))",
                        }}
                    >
                        Dashboard
                    </h2>

                    {/* Close menu icon on the right */}
                    <button onClick={() => setIsMenuOpen(false)}>
                        <FaTimes className="text-[var(--color-primary)] text-2xl cursor-pointer" />
                    </button>
                </div>

                <ul className="space-y-2 text-[var(--color-text)] font-medium">
                    {/* --- My Tasks --- */}
                    <li>
                        <div
                            className="flex items-center justify-between px-3 py-2 -ml-2 hover:bg-white hover:text-[var(--color-surface)] rounded cursor-pointer transition"
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                        >
                            <div className="flex items-center gap-2">
                                <FaClipboardList className="text-[var(--color-primary)]" />
                                <span>My Tasks</span>
                            </div>
                            {dropdownOpen ? <FaChevronUp className="text-sm" /> : <FaChevronDown className="text-sm" />}
                        </div>

                        {/* Dropdown Options (inside the flow now) */}
                        {dropdownOpen && (
                            <ul className="pl-8 mt-1 space-y-1">
                                {[
                                    { label: "All Tasks", value: "all" },
                                    { label: "To-do", value: "todo" },
                                    { label: "In Progress", value: "inProgress" },
                                    { label: "Done", value: "done" },
                                ].map((option) => (
                                    <li
                                        key={option.value}
                                        onClick={() => {
                                            handleSelect(option.value);
                                            setShowTasks(true);
                                            setShowProjects(false);
                                        }}
                                        className="px-2 py-1 text-sm text-[var(--color-primary)] hover:bg-gray-800 hover:text-white rounded cursor-pointer transition"
                                    >
                                        {option.label}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>

                    {/* --- My Projects --- */}
                    <li>
                        <div
                            className="flex items-center justify-between px-3 py-2 -ml-2 hover:bg-white hover:text-[var(--color-surface)] rounded cursor-pointer transition"
                            onClick={() => {
                                setProjectRoleFilter("all");     
                                setShowProjects(true);           
                                setShowTasks(false);             
                            }}
                        >
                            <div className="flex items-center gap-2">
                                <FaProjectDiagram className="text-[var(--color-primary)]" />
                                <span>My Projects</span>
                            </div>
                        </div>
                    </li>
                    <li>
                        <div
                            className="flex items-center px-3 py-2 -ml-2 hover:bg-white hover:text-[var(--color-surface)] rounded cursor-pointer transition"
                            onClick={() => {
                                setShowTimer(true);
                                setShowTasks(false);
                                setShowProjects(false);
                                setIsMenuOpen(false); 
                            }}
                        >
                            <FaClock className="text-[var(--color-primary)] mr-2" />
                            <span>Timer</span>
                        </div>
                    </li>
                    <li className="absolute bottom-4 left-4 w-full">
                        <div
                            className="flex items-center gap-2 text-[var(--color-primary)] hover:text-red-600 cursor-pointer px-3 py-2 rounded transition"
                            onClick={() => setShowLogoutConfirm(true)}
                        >
                            <FiLogOut className="text-xl" />
                            <span className="font-medium">Logout</span>
                        </div>
                    </li>

                </ul>
            </div>

            {/* Header */}
            <header
                className="w-full px-6 py-4 flex items-center bg-[var(--color-surface)] select-none relative"
                style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.4)" }}
            >
                {/* Left: Menu icon + Menu/Dashboard label */}
                <div
                    className="flex items-center space-x-2 cursor-pointer flex-shrink-0 min-w-[150px]"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    {!isMenuOpen ? (
                        <>
                            <FaBars className="text-[var(--color-primary)] text-2xl" />
                            <span className="text-xl font-semibold tracking-wide text-[var(--color-primary)]">

                            </span>
                        </>
                    ) : (
                        <span
                            className="text-4xl font-extrabold tracking-wide"
                            style={{
                                background: "linear-gradient(90deg, var(--color-primary), var(--color-accent))",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.4))",
                            }}
                        >
                            Dashboard
                        </span>
                    )}
                </div>

                {/* Center: Search bar */}
                <div className="flex-grow flex justify-center">
                    <div className="relative w-full max-w-xs">
                        <FaSearch
                            className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--color-primary)] pointer-events-none"
                            size={18}
                        />
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            className="w-full pl-10 pr-10 py-2 rounded-md bg-[var(--background)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                if (e.target.value === '') {
                                    setIsSearching(false); 
                                }
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    setIsSearching(true);     
                                    setShowTasks(true);       
                                    setShowProjects(false);
                                    setShowTimer(false);
                                }
                            }}
                        />
                        {searchQuery && (
                            <button
                                className="absolute top-1/2 right-2 -translate-y-1/2 text-[var(--color-primary)] hover:text-red-500"
                                onClick={() => {
                                    setSearchQuery('');
                                    setIsSearching(false);
                                }}
                            >
                                ✕
                            </button>
                        )}

                    </div>
                </div>



                {/* Right: Date */}
                <div className="flex flex-col items-center space-y-0.5 ml-6 flex-shrink-0 text-right min-w-[90px]">
                    <p className="text-lg font-semibold text-[var(--color-accent)]">{weekday}</p>
                    <p className="text-sm font-mono text-[var(--color-text)]">{date}</p>
                </div>
            </header >

            <main
                className={`p-6 transition-all duration-300 ${isMenuOpen ? "ml-64" : "ml-0"
                    }`}
            >
                {showTasks && (
                    <>
                        <div className="flex justify-end mb-4">
                            <button
                                onClick={() => setShowInput(true)}
                                className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:scale-105 transition"
                            >
                                Add a Task
                            </button>
                        </div>

                        {showInput && (
                            <form
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    if (!taskInput.trim()) return;

                                    await handleSubmit(e);
                                    setShowInput(false); 
                                }}
                                className="mb-4 flex items-center gap-4"
                            >
                                <div>
                                    <TaskForm
                                        type="text"
                                        value={taskInput}
                                        onChange={handleTaskInput}
                                        placeholder="Enter a task"
                                        className="w-64 px-4 py-2 border-2 border-dashed rounded-md text-gray-800 placeholder-gray-500 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading || !taskInput.trim()}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md transition disabled:opacity-50"
                                >
                                    {loading ? "Adding..." : "Submit"}
                                </button>
                            </form>
                        )}

                        {errors.form && <p className="text-red-500 mb-2">{errors.form}</p>}
                        {errors.fetch && <p className="text-red-500 mb-2">{errors.fetch}</p>}

                        
                        {showTasks && (
                            <TaskList
                                tasks={filteredTasks}
                                onDelete={handleDelete}
                                onEdit={handleEdit}
                                onToggleStatus={handleToggleStatus}
                            />
                        )}



                    </>
                )}

                {showProjects && (
                    <div className="p-4">
                        <div className="flex justify-end mb-4">
                            {!showProjectInput && (
                                <button
                                    onClick={() => setShowProjectInput(true)}
                                    className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:scale-105 transition"
                                >
                                    Add Project
                                </button>
                            )}
                        </div>

                        {showProjectInput && (
                            <ProjectForm
                                onCreate={(newProject) => {
                                    setProjects((prev) => [...prev, newProject]);
                                    setShowProjectInput(false);  
                                }}
                            />
                        )}

                        <ProjectList projects={filteredProjects} />
                    </div>
                )}
                {showTimer && (
                    <div
                        className="w-full min-h-[80vh] bg-[var(--color-surface)] rounded-md px-6 pb-6 flex justify-center items-start"
                        style={{ paddingTop: '2px' }}
                    >
                        <PomodoroTimer />
                    </div>



                )}

                {showLogoutConfirm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-lg text-center">
                            <h2 className="text-xl font-semibold mb-4">Confirm Logout</h2>
                            <p className="mb-6">Are you sure you want to logout?</p>
                            <div className="flex justify-center gap-4">
                                <button
                                    onClick={() => setShowLogoutConfirm(false)}
                                    className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {!showTasks && !showProjects && !showTimer && (
                    <div className="absolute top-[70px] left-0 w-full h-[calc(100vh-64px)] bg-gray-900 z-0 flex items-center justify-center p-10">
                        <section className="w-full min-h-[80vh] flex flex-col items-center justify-center bg-gray-900 from-[var(--color-surface)] to-gray-900 px-6 py-16">
                            {/* Welcome Text */}
                            <div className="text-center text-white mb-12">
                                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                                    Welcome Back,{" "}
                                    <span className="text-[var(--color-accent)]">{username}</span>
                                </h1>
                                <p className="text-lg md:text-xl max-w-xl mx-auto text-[var(--color-text)]">
                                    Ready to manage your tasks and projects? Let’s make today productive. 🚀
                                </p>
                            </div>

                            {/* Stats Section */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl text-white">
                                <div className="bg-[var(--color-primary)] rounded-xl p-6 shadow-lg hover:scale-105 transition-transform duration-300">
                                    <h3 className="text-xl font-semibold mb-2">Total Tasks</h3>
                                    <p className="text-4xl font-extrabold">{totalTasks}</p>
                                </div>

                                <div className="bg-[var(--color-accent)] rounded-xl p-6 shadow-lg hover:scale-105 transition-transform duration-300">
                                    <h3 className="text-xl font-semibold mb-2">Projects Joined</h3>
                                    <p className="text-4xl font-extrabold">{projectsJoined}</p>
                                </div>

                                <div className="bg-[var(--color-primary)] rounded-xl p-6 shadow-lg hover:scale-105 transition-transform duration-300">
                                    <h3 className="text-xl font-semibold mb-2">Completed Tasks</h3>
                                    <p className="text-4xl font-extrabold">{completedTasks}</p>
                                </div>
                            </div>
                        </section>


                    </div>
                )}

                




            </main >
        </div >
    )
}
