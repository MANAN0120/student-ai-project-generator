import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../services/api';
import toast from 'react-hot-toast';
import { ArrowRight, Lock, Unlock, Calendar, Trash2 } from 'lucide-react';

const Dashboard = () => {
    const [projectList, setProjectList] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchProjects = () => {
        projects.list()
            .then(res => setProjectList(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleDelete = async (e, id) => {
        e.preventDefault(); // Prevent Link navigation
        if (!window.confirm("Are you sure you want to delete this project?")) return;

        try {
            await projects.delete(id);
            toast.success("Project deleted");
            setProjectList(prev => prev.filter(p => p.id !== id));
        } catch (error) {
            toast.error("Failed to delete project");
            console.error(error);
        }
    };

    if (loading) return <div className="text-center mt-20 dark:text-gray-300">Loading projects...</div>;

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Projects</h1>
                <Link to="/generate" className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30">
                    + New Project
                </Link>
            </div>

            {projectList.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't generated any projects yet.</p>
                    <Link to="/generate" className="text-primary font-medium hover:underline">
                        Generate your first project now
                    </Link>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projectList.map(project => (
                        <div key={project.id} className="relative group">
                            <Link
                                to={`/project/${project.id}`}
                                className="block bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg transition h-full"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-xs font-semibold px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300">
                                        {project.domain}
                                    </span>
                                    {project.is_locked ? (
                                        <Lock size={16} className="text-gray-400" />
                                    ) : (
                                        <Unlock size={16} className="text-green-500" />
                                    )}
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary transition">
                                    {project.title}
                                </h3>

                                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 mb-6">
                                    {project.problem_statement}
                                </p>

                                <div className="flex justify-between items-center text-xs text-gray-400 border-t dark:border-gray-700 pt-4 mt-auto">
                                    <span className="flex items-center gap-1">
                                        <Calendar size={12} /> {new Date(project.created_at).toLocaleDateString()}
                                    </span>
                                    <span className="group-hover:translate-x-1 transition flex items-center gap-1 text-primary font-medium">
                                        View <ArrowRight size={12} />
                                    </span>
                                </div>
                            </Link>

                            <button
                                onClick={(e) => handleDelete(e, project.id)}
                                className="absolute top-4 right-12 p-2 text-gray-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100 bg-white dark:bg-gray-800 rounded-full shadow-sm"
                                title="Delete Project"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
