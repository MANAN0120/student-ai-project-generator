import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Code, BookOpen, Layers } from 'lucide-react';

const Landing = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const handleStart = () => {
        if (token) {
            navigate('/generate');
        } else {
            navigate('/auth');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="animate-fade-in-down bg-indigo-50 dark:bg-gray-800 text-primary px-4 py-1 rounded-full text-sm font-semibold mb-6 transition-colors">
                ✨ The Ultimate AI Tool for Students
            </div>

            <h1 className="animate-fade-in delay-100 text-5xl font-extrabold text-gray-900 dark:text-white mb-6 leading-tight max-w-4xl transition-colors">
                Generate Complete Academic Projects <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                    in Seconds
                </span>
            </h1>

            <p className="animate-fade-in delay-200 text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl transition-colors">
                Stuck on what to build? Get a unique project idea, full source code, documentation, and viva questions instantly.
            </p>

            <div className="animate-fade-in-scale delay-300">
                {token ? (
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <button
                            onClick={() => navigate('/generate')}
                            className="bg-primary text-white text-lg px-8 py-4 rounded-full font-bold shadow-lg hover:bg-indigo-700 hover:scale-105 transition flex items-center gap-2"
                        >
                            Create New Project <ArrowRight size={20} />
                        </button>
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="bg-white dark:bg-gray-800 text-primary text-lg px-8 py-4 rounded-full font-bold shadow-lg border border-primary hover:bg-indigo-50 dark:hover:bg-gray-700 hover:scale-105 transition flex items-center gap-2"
                        >
                            View Dashboard <ArrowRight size={20} />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={handleStart}
                        className="bg-primary text-white text-lg px-8 py-4 rounded-full font-bold shadow-lg hover:bg-indigo-700 hover:scale-105 transition flex items-center gap-2"
                    >
                        Start Generating Now <ArrowRight size={20} />
                    </button>
                )}
            </div>

            <div className="grid md:grid-cols-3 gap-8 mt-24 max-w-6xl w-full">
                <FeatureCard icon={<Code size={32} />} title="Full Source Code" desc="Production-ready code in Python, React, Java, and more." className="animate-fade-in-up delay-300" />
                <FeatureCard icon={<BookOpen size={32} />} title="Complete Documentation" desc="Includes Abstract, Problem Statement, and Report structure." className="animate-fade-in-up delay-400" />
                <FeatureCard icon={<Layers size={32} />} title="Viva Prep" desc="AI-generated viva questions and answers to ace your review." className="animate-fade-in-up delay-500" />
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, desc, className = '' }) => (
    <div className={`card-hover bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors ${className}`}>
        <div className="text-primary mb-4 bg-indigo-50 dark:bg-gray-700 w-16 h-16 rounded-full flex items-center justify-center transition-colors">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3 text-gray-800 dark:text-white transition-colors">{title}</h3>
        <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">{desc}</p>
    </div>
);

export default Landing;
