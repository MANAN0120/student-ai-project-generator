import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { users, projects as projectsApi } from '../services/api';
import toast from 'react-hot-toast';
import {
    User, Mail, Phone, AtSign, Save, Loader2, Edit3, Check, X,
    Code, Layers, Trophy, Zap, Calendar, Clock, ArrowRight,
    BarChart2, Globe, Shield, Cpu, Wifi, Link2, ChevronRight, Camera, Trash2
} from 'lucide-react';

/* ───────── helpers ───────── */
const DOMAIN_ICONS = {
    'Web Development': Globe,
    'Machine Learning': Cpu,
    'App Development': Zap,
    'Cyber Security': Shield,
    'Blockchain': Link2,
    'IoT': Wifi,
};
const DOMAIN_COLORS = {
    'Web Development': 'from-blue-500 to-cyan-400',
    'Machine Learning': 'from-purple-500 to-pink-400',
    'App Development': 'from-green-500 to-emerald-400',
    'Cyber Security': 'from-red-500 to-orange-400',
    'Blockchain': 'from-yellow-500 to-amber-400',
    'IoT': 'from-teal-500 to-cyan-400',
};
const LANG_COLOR = {
    Python: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
    JavaScript: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300',
    Java: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
    'C++': 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    Go: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300',
    Rust: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};
const DIFF_COLOR = {
    Beginner: 'text-green-500',
    Intermediate: 'text-yellow-500',
    Advanced: 'text-red-500',
};

function getInitials(name, email) {
    if (name) return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    return (email || 'U')[0].toUpperCase();
}

function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
}

/* ───────── sub-components ───────── */
const StatCard = ({ icon: Icon, label, value, gradient }) => (
    <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm group hover:shadow-md transition-shadow">
        <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3`}>
            <Icon size={18} className="text-white" />
        </div>
        <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{label}</p>
    </div>
);

const EditableField = ({ icon: Icon, label, value, onChange, placeholder, type = 'text', readOnly = false, hint }) => (
    <div className="group">
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">{label}</label>
        <div className="relative">
            <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                readOnly={readOnly}
                className={`w-full pl-9 pr-4 py-2.5 text-sm border rounded-xl transition ${readOnly
                    ? 'bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 border-gray-200 dark:border-gray-700 cursor-not-allowed'
                    : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none hover:border-indigo-300 dark:hover:border-indigo-600'
                    }`}
            />
        </div>
        {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
);

/* ───────── main page ───────── */
const Profile = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [form, setForm] = useState({ full_name: '', username: '', phone_number: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const avatarInputRef = useRef(null);

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        try {
            const res = await users.getProfile();
            setData(res.data);
            setForm({
                full_name: res.data.full_name || '',
                username: res.data.username || '',
                phone_number: res.data.phone_number || '',
            });
        } catch {
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await users.updateProfile(form);
            await fetchProfile();
            setEditMode(false);
            toast.success('Profile updated!');
        } catch {
            toast.error('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            toast.error('Image must be smaller than 2 MB');
            return;
        }
        setAvatarUploading(true);
        const reader = new FileReader();
        reader.onload = async (ev) => {
            const base64 = ev.target.result; // data:image/...;base64,...
            try {
                await users.updateProfile({ avatar_url: base64 });
                await fetchProfile();
                toast.success('Profile photo updated!');
            } catch {
                toast.error('Failed to upload photo');
            } finally {
                setAvatarUploading(false);
            }
        };
        reader.readAsDataURL(file);
        // Reset input so same file can be re-selected
        e.target.value = '';
    };

    const handleRemoveAvatar = async () => {
        setAvatarUploading(true);
        try {
            await users.updateProfile({ avatar_url: '' });
            await fetchProfile();
            toast.success('Profile photo removed');
        } catch {
            toast.error('Failed to remove photo');
        } finally {
            setAvatarUploading(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-3">
                <Loader2 className="animate-spin text-indigo-500" size={40} />
                <p className="text-gray-500 dark:text-gray-400 text-sm">Loading your profile…</p>
            </div>
        </div>
    );

    const stats = data?.stats || {};
    const recentProjects = data?.recent_projects || [];
    const initials = getInitials(data?.full_name, data?.email);
    const joinDate = data?.created_at ? new Date(data.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—';

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">

            {/* ── Hero Card ───────────────────────────────── */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 rounded-3xl p-8 text-white shadow-xl">
                {/* Decorative blobs */}
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full blur-xl" />

                <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0 group">
                        {/* Hidden file input */}
                        <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAvatarChange}
                        />

                        {/* Avatar circle */}
                        <div
                            className="w-24 h-24 rounded-2xl border-2 border-white/30 overflow-hidden cursor-pointer shadow-lg relative"
                            onClick={() => avatarInputRef.current?.click()}
                            title="Click to change photo"
                        >
                            {data?.avatar_url ? (
                                <img
                                    src={data.avatar_url}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl font-black text-white select-none">
                                    {initials}
                                </div>
                            )}

                            {/* Camera overlay on hover */}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                                {avatarUploading
                                    ? <Loader2 size={22} className="text-white animate-spin" />
                                    : <Camera size={22} className="text-white" />
                                }
                            </div>
                        </div>

                        {/* Remove photo button — only show if photo exists */}
                        {data?.avatar_url && (
                            <button
                                onClick={handleRemoveAvatar}
                                title="Remove photo"
                                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center border-2 border-white shadow transition opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 size={11} className="text-white" />
                            </button>
                        )}

                        <span className="absolute bottom-0 right-0 w-5 h-5 bg-green-400 rounded-full border-2 border-white" title="Active" />
                    </div>

                    {/* Info */}
                    <div className="text-center sm:text-left flex-1">
                        <h1 className="text-2xl font-black tracking-tight">
                            {data?.full_name || data?.username || data?.email?.split('@')[0] || 'Student Developer'}
                        </h1>
                        <p className="text-indigo-200 text-sm mt-1">{data?.email}</p>
                        <div className="flex flex-wrap justify-center sm:justify-start gap-3 mt-3">
                            <span className="flex items-center gap-1.5 text-xs bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full">
                                <Calendar size={12} /> Joined {joinDate}
                            </span>
                            {stats.most_used_language && (
                                <span className="flex items-center gap-1.5 text-xs bg-white/15 backdrop-blur-sm px-3 py-1 rounded-full">
                                    <Code size={12} /> Loves {stats.most_used_language}
                                </span>
                            )}
                            <span className="flex items-center gap-1.5 text-xs bg-green-400/30 text-green-100 px-3 py-1 rounded-full">
                                <Zap size={12} /> Active
                            </span>
                        </div>
                    </div>

                    {/* Edit toggle */}
                    <button
                        onClick={() => setEditMode(e => !e)}
                        className="flex-shrink-0 flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-xl transition"
                    >
                        <Edit3 size={15} />
                        {editMode ? 'Cancel' : 'Edit Profile'}
                    </button>
                </div>
            </div>

            {/* ── Stats Row ───────────────────────────────── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon={Layers} label="Projects Built" value={stats.total_projects || 0} gradient="from-indigo-500 to-purple-500" />
                <StatCard icon={Globe} label="Domains Explored" value={stats.domains_explored || 0} gradient="from-pink-500 to-rose-400" />
                <StatCard icon={Code} label="Top Language" value={stats.most_used_language || '—'} gradient="from-amber-500 to-orange-400" />
                <StatCard icon={Trophy} label="Skill Level" value={
                    stats.total_projects >= 10 ? 'Expert' :
                        stats.total_projects >= 5 ? 'Advanced' :
                            stats.total_projects >= 2 ? 'Intermediate' : 'Beginner'
                } gradient="from-emerald-500 to-teal-400" />
            </div>

            {/* ── Main content: Edit Form + Activity ──────── */}
            <div className="grid md:grid-cols-5 gap-6">

                {/* Edit Form (3/5) */}
                <div className="md:col-span-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                        <h2 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2">
                            <User size={16} className="text-indigo-500" /> Personal Information
                        </h2>
                        {editMode ? (
                            <div className="flex gap-2">
                                <button onClick={() => { setEditMode(false); fetchProfile(); }} className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 flex items-center gap-1">
                                    <X size={13} /> Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition disabled:opacity-60"
                                >
                                    {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                                    Save
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => setEditMode(true)} className="text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1 font-medium">
                                <Edit3 size={13} /> Edit
                            </button>
                        )}
                    </div>

                    <div className="p-6 space-y-4">
                        <EditableField
                            icon={User} label="Full Name"
                            value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })}
                            placeholder="Your full name" readOnly={!editMode}
                        />
                        <EditableField
                            icon={AtSign} label="Username"
                            value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                            placeholder="@username" readOnly={!editMode}
                        />
                        <EditableField
                            icon={Mail} label="Email Address"
                            value={data?.email || ''} onChange={() => { }}
                            placeholder="your@email.com" readOnly={true}
                            hint="Email address cannot be changed"
                        />
                        <EditableField
                            icon={Phone} label="Phone Number"
                            value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })}
                            placeholder="+91 9876543210" readOnly={!editMode}
                        />
                    </div>

                    {/* Domain expertise */}
                    {stats.top_domains?.length > 0 && (
                        <div className="px-6 pb-6">
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Domain Expertise</p>
                            <div className="flex flex-wrap gap-2">
                                {stats.top_domains.map(domain => {
                                    const Icon = DOMAIN_ICONS[domain] || Globe;
                                    const grad = DOMAIN_COLORS[domain] || 'from-gray-500 to-gray-400';
                                    return (
                                        <span key={domain} className={`inline-flex items-center gap-1.5 text-xs font-medium bg-gradient-to-r ${grad} text-white px-3 py-1 rounded-full`}>
                                            <Icon size={11} /> {domain}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Language breakdown */}
                    {Object.keys(stats.language_breakdown || {}).length > 0 && (
                        <div className="px-6 pb-6 border-t border-gray-100 dark:border-gray-700 pt-4">
                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Languages Used</p>
                            <div className="space-y-2">
                                {Object.entries(stats.language_breakdown).sort(([, a], [, b]) => b - a).map(([lang, count]) => {
                                    const pct = Math.round((count / stats.total_projects) * 100);
                                    return (
                                        <div key={lang}>
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${LANG_COLOR[lang] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}>{lang}</span>
                                                <span className="text-gray-500 dark:text-gray-400">{count} project{count > 1 ? 's' : ''}</span>
                                            </div>
                                            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5">
                                                <div
                                                    className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Recent Activity (2/5) */}
                <div className="md:col-span-2 space-y-4">

                    {/* Recent Projects */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                            <h2 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2">
                                <Clock size={16} className="text-purple-500" /> Recent Projects
                            </h2>
                            <button onClick={() => navigate('/dashboard')} className="text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-0.5 font-medium">
                                View all <ChevronRight size={13} />
                            </button>
                        </div>

                        {recentProjects.length === 0 ? (
                            <div className="p-8 text-center">
                                <Layers size={36} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                                <p className="text-sm text-gray-500 dark:text-gray-400">No projects yet</p>
                                <button
                                    onClick={() => navigate('/generate')}
                                    className="mt-3 text-xs text-indigo-500 hover:text-indigo-700 font-medium flex items-center gap-1 mx-auto"
                                >
                                    Generate your first project <ArrowRight size={12} />
                                </button>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                {recentProjects.map(proj => {
                                    const Icon = DOMAIN_ICONS[proj.domain] || Globe;
                                    const grad = DOMAIN_COLORS[proj.domain] || 'from-gray-400 to-gray-500';
                                    return (
                                        <button
                                            key={proj.id}
                                            onClick={() => navigate(`/project/${proj.id}`)}
                                            className="w-full px-5 py-3.5 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition text-left group"
                                        >
                                            <div className={`flex-shrink-0 w-9 h-9 rounded-lg bg-gradient-to-br ${grad} flex items-center justify-center shadow-sm`}>
                                                <Icon size={16} className="text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                                                    {proj.title}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className={`text-xs font-medium ${LANG_COLOR[proj.language] || 'bg-gray-100 text-gray-600'} px-1.5 py-0.5 rounded`}>{proj.language}</span>
                                                    <span className={`text-xs font-medium ${DIFF_COLOR[proj.difficulty] || 'text-gray-400'}`}>{proj.difficulty}</span>
                                                </div>
                                            </div>
                                            <span className="flex-shrink-0 text-[10px] text-gray-400 mt-1">{timeAgo(proj.created_at)}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Achievement Badges */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
                        <h2 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2 mb-4">
                            <Trophy size={16} className="text-amber-500" /> Achievements
                        </h2>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { label: 'First Build', icon: '🚀', unlocked: stats.total_projects >= 1 },
                                { label: 'Explorer', icon: '🌐', unlocked: stats.domains_explored >= 2 },
                                { label: 'Trilingual', icon: '🧠', unlocked: Object.keys(stats.language_breakdown || {}).length >= 3 },
                                { label: 'Veteran', icon: '⭐', unlocked: stats.total_projects >= 5 },
                                { label: 'ML Wizard', icon: '🤖', unlocked: (stats.domain_breakdown || {})['Machine Learning'] >= 1 },
                                { label: 'Hacker', icon: '🔐', unlocked: (stats.domain_breakdown || {})['Cyber Security'] >= 1 },
                            ].map(b => (
                                <div key={b.label} className={`flex flex-col items-center gap-1 p-2 rounded-xl text-center transition ${b.unlocked
                                    ? 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200 dark:border-amber-800'
                                    : 'bg-gray-50 dark:bg-gray-700/30 border border-gray-100 dark:border-gray-700 opacity-40 grayscale'
                                    }`}>
                                    <span className="text-2xl">{b.icon}</span>
                                    <span className="text-[10px] font-semibold text-gray-700 dark:text-gray-300">{b.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
