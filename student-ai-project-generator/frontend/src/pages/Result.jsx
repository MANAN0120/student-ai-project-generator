import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { projects } from '../services/api';
import toast from 'react-hot-toast';
import { Lock, Unlock, Download, Code, FileText, CheckCircle, Users, MessageSquare, ListChecks, HelpCircle, Wrench, Target } from 'lucide-react';
import TeamModal from '../components/TeamModal';
import ChatDrawer from '../components/ChatDrawer';
import StepsModal from '../components/StepsModal';
import AiAssistant from '../components/AiAssistant';

const Result = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
    const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);
    const [isStepsModalOpen, setIsStepsModalOpen] = useState(false);

    useEffect(() => {
        fetchProject();
    }, [id]);

    const fetchProject = async () => {
        try {
            const res = await projects.get(id);
            setProject(res.data);
        } catch (error) {
            toast.error('Failed to load project.');
        } finally {
            setLoading(false);
        }
    };

    // Unlock logic removed - Free Tier

    const handleDownload = async (type) => {
        const toastId = toast.loading(`Preparing ${type.toUpperCase()}...`);
        try {
            const response = await projects.download(id, type);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${project.title}_${type.toUpperCase()}.${type === 'ppt' ? 'pptx' : type}`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success("Download Started!", { id: toastId });
        } catch (error) {
            toast.error("Download failed.", { id: toastId });
            console.error(error);
        }
    };

    if (loading) return <div className="text-center mt-20">Loading...</div>;
    if (!project) return <div className="text-center mt-20">Project not found</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 mb-8 transition-colors">
                {/* ... existing header code ... */}
                <div className="flex justify-between items-start mb-4">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{project.title}</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsTeamModalOpen(true)}
                            className="p-2 text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary transition bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                            title="Manage Team"
                        >
                            <Users size={20} />
                        </button>
                        <button
                            onClick={() => setIsChatDrawerOpen(true)}
                            className="p-2 text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary transition bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                            title="Project Chat"
                        >
                            <MessageSquare size={20} />
                        </button>
                        <button
                            onClick={() => setIsStepsModalOpen(true)}
                            className="p-2 text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary transition bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                            title="Implementation Steps"
                        >
                            <ListChecks size={20} />
                        </button>
                    </div>
                </div>
                <div className="flex gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6 flex-wrap">
                    <span className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">{project.domain}</span>
                    <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full">{project.difficulty}</span>
                    <span className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-3 py-1 rounded-full">{project.language}</span>
                </div>

                <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-2 dark:text-gray-200">Problem Statement</h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg border border-gray-100 dark:border-gray-600">
                        {project.problem_statement}
                    </p>
                </div>

                <div className="space-y-8 animate-fade-in">
                    <div className="grid md:grid-cols-2 gap-8">
                        <Section title="Real World Application" content={project.real_world_application} />
                        <Section title="Features" list={project.features} />
                        <Section title="Tech Stack" list={project.tech_stack} />
                        <Section title="Viva Questions" list={project.viva_questions} />
                    </div>

                    {project.implementation_steps && (
                        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Step-by-Step Implementation Guide</h3>
                            <div className="space-y-5">
                                {project.implementation_steps.map((step, index) => (
                                    <StepCard key={index} step={step} index={index} />
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="bg-gray-900 dark:bg-black text-gray-100 p-6 rounded-xl font-mono text-sm overflow-x-auto shadow-inner">
                        <h3 className="text-gray-400 font-sans font-bold mb-4 flex items-center gap-2"><Code size={16} /> Starter Code</h3>
                        <pre>{project.starter_code}</pre>
                    </div>

                    <div className="flex gap-4 flex-col md:flex-row">
                        <button onClick={() => handleDownload('zip')} className="flex-1 bg-gray-800 dark:bg-gray-700 text-white py-3 rounded-lg font-semibold hover:bg-gray-900 dark:hover:bg-gray-600 flex justify-center items-center gap-2 transition-colors">
                            <Download size={20} /> Code (ZIP)
                        </button>
                        <button onClick={() => handleDownload('pdf')} className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 flex justify-center items-center gap-2 transition-colors">
                            <FileText size={20} /> Report (PDF)
                        </button>
                        <button onClick={() => handleDownload('ppt')} className="flex-1 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 flex justify-center items-center gap-2 transition-colors">
                            <FileText size={20} /> PPT
                        </button>
                    </div>
                </div>
            </div>
            <TeamModal
                isOpen={isTeamModalOpen}
                onClose={() => setIsTeamModalOpen(false)}
                projectId={id}
            />
            <ChatDrawer
                isOpen={isChatDrawerOpen}
                onClose={() => setIsChatDrawerOpen(false)}
                projectId={id}
            />
            <StepsModal
                isOpen={isStepsModalOpen}
                onClose={() => setIsStepsModalOpen(false)}
                steps={project?.implementation_steps}
            />
            <AiAssistant projectId={id} project={project} />
        </div>
    );
};

const SECTION_LABELS = [
    { key: 'Why:', label: 'Why', color: 'amber' },
    { key: 'Where:', label: 'Where', color: 'purple' },
    { key: 'Install:', label: 'Install', color: 'code' },
    { key: 'How:', label: 'How', color: 'blue' },
    { key: 'Outcome:', label: 'Outcome', color: 'green' },
];

const parseStep = (step) => {
    const lines = step.split('\n').map(l => l.trim()).filter(Boolean);
    const title = lines[0]?.replace(/^Step\s*\d+:\s*/i, '').trim() || lines[0] || step;
    const sections = [];
    lines.slice(1).forEach(line => {
        for (const s of SECTION_LABELS) {
            if (line.startsWith(s.key)) {
                sections.push({ label: s.label, text: line.slice(s.key.length).trim(), color: s.color });
                return;
            }
        }
    });
    return { title, sections };
};

const colorMap = {
    amber: 'bg-amber-50  dark:bg-amber-900/20  text-amber-800  dark:text-amber-200',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-800 dark:text-purple-200',
    blue: 'bg-blue-50   dark:bg-blue-900/20   text-blue-800   dark:text-blue-200',
    green: 'bg-green-50  dark:bg-green-900/20  text-green-800  dark:text-green-200',
    code: 'bg-gray-900  dark:bg-black         text-green-400  dark:text-green-400',
};

const badgeMap = {
    amber: 'bg-amber-200  dark:bg-amber-800  text-amber-900  dark:text-amber-100',
    purple: 'bg-purple-200 dark:bg-purple-800 text-purple-900 dark:text-purple-100',
    blue: 'bg-blue-200   dark:bg-blue-800   text-blue-900   dark:text-blue-100',
    green: 'bg-green-200  dark:bg-green-800  text-green-900  dark:text-green-100',
    code: 'bg-green-700  text-white',
};

const StepCard = ({ step, index }) => {
    const { title, sections } = parseStep(step);
    return (
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
            {/* Step header */}
            <div className="flex items-center gap-3 px-5 py-3 bg-gray-100 dark:bg-gray-700/70 border-b border-gray-200 dark:border-gray-700">
                <div className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {index + 1}
                </div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm md:text-base">{title}</h4>
            </div>
            {/* Sub-sections */}
            {sections.length > 0 ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                    {sections.map((s, i) => (
                        <div key={i} className={`px-5 py-3 flex gap-3 items-start ${colorMap[s.color]}`}>
                            <span className={`flex-shrink-0 inline-block text-xs font-bold px-2 py-0.5 rounded mt-0.5 ${badgeMap[s.color]}`}>{s.label}</span>
                            {s.color === 'code' ? (
                                <code className="font-mono text-sm leading-relaxed break-all whitespace-pre-wrap">{s.text}</code>
                            ) : (
                                <span className="text-sm leading-relaxed">{s.text}</span>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="px-5 py-3">
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{step}</p>
                </div>
            )}
        </div>
    );
};

const Section = ({ title, content, list }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{title}</h3>
        {content && <p className="text-gray-600 dark:text-gray-300">{content}</p>}
        {list && (
            <ul className="list-disc pl-5 text-gray-600 dark:text-gray-300 space-y-1">
                {list.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
        )}
    </div>
);

export default Result;
