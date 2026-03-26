import React, { useState, useEffect } from 'react';
import { collaboration } from '../services/api';
import toast from 'react-hot-toast';
import { X, UserPlus, Users, Trash2 } from 'lucide-react';

const TeamModal = ({ isOpen, onClose, projectId }) => {
    const [members, setMembers] = useState([]);
    const [inviteEmail, setInviteEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [inviting, setInviting] = useState(false);

    useEffect(() => {
        if (isOpen && projectId) {
            fetchMembers();
        }
    }, [isOpen, projectId]);

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const res = await collaboration.getMembers(projectId);
            setMembers(res.data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load members");
        } finally {
            setLoading(false);
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        if (!inviteEmail) return;

        setInviting(true);
        try {
            await collaboration.invite(projectId, inviteEmail);
            toast.success("Member invited successfully");
            setInviteEmail('');
            fetchMembers();
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.detail || "Failed to invite member");
        } finally {
            setInviting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 dark:border-gray-700 animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                        <Users className="text-primary" size={24} /> Team Management
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    <form onSubmit={handleInvite} className="mb-8">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Invite New Member</label>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder="colleague@university.edu"
                                className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                required
                            />
                            <button
                                type="submit"
                                disabled={inviting}
                                className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2 disabled:opacity-70"
                            >
                                <UserPlus size={18} />
                                {inviting ? '...' : 'Invite'}
                            </button>
                        </div>
                    </form>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Current Members</h3>
                        {loading ? (
                            <div className="text-center py-4 text-gray-400">Loading...</div>
                        ) : (
                            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                {members.map((member) => (
                                    <div key={member.user_id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-primary font-bold text-xs">
                                                {(member.full_name || member.email)[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {member.full_name || member.email.split('@')[0]}
                                                    {member.role === 'owner' && <span className="ml-2 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">OWNER</span>}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{member.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeamModal;
