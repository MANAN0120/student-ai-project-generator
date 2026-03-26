import React from 'react';
import { X } from 'lucide-react';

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

const StepsModal = ({ isOpen, onClose, steps }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col border border-gray-100 dark:border-gray-700">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Implementation Guide</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Detailed step-by-step guide — what to install, where to go, and exactly how to build it.
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500 dark:text-gray-400">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {!steps || steps.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No steps available for this project.</p>
                    ) : (
                        <div className="space-y-4">
                            {steps.map((step, index) => {
                                const { title, sections } = parseStep(step);
                                return (
                                    <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm">
                                        {/* Step Header */}
                                        <div className="flex items-center gap-3 px-4 py-3 bg-gray-100 dark:bg-gray-700/70 border-b border-gray-200 dark:border-gray-700">
                                            <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xs">
                                                {index + 1}
                                            </div>
                                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">{title}</h4>
                                        </div>
                                        {/* Sub-sections */}
                                        {sections.length > 0 ? (
                                            <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                                                {sections.map((s, i) => (
                                                    <div key={i} className={`px-4 py-2.5 flex gap-3 items-start ${colorMap[s.color]}`}>
                                                        <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded mt-0.5 ${badgeMap[s.color]}`}>
                                                            {s.label}
                                                        </span>
                                                        {s.color === 'code' ? (
                                                            <code className="font-mono text-xs leading-relaxed break-all whitespace-pre-wrap">{s.text}</code>
                                                        ) : (
                                                            <span className="text-xs leading-relaxed">{s.text}</span>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="px-4 py-3">
                                                <p className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed">{step}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 rounded-b-2xl flex justify-end">
                    <button onClick={onClose} className="px-6 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-medium hover:opacity-90 transition-opacity">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StepsModal;
