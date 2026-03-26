import React, { useState, useRef, useEffect } from 'react';
import { projects } from '../services/api';
import { Bot, X, Send, Sparkles, ChevronDown, MessageSquareDot } from 'lucide-react';

const QUICK_QUESTIONS = [
    "How do I get started?",
    "Explain the tech stack",
    "How does authentication work?",
    "How do I set up the database?",
    "Show me the key features",
    "How do I deploy this project?",
    "Give me sample viva questions",
];

/* Welcome pop-up suggestions — rotated so it feels fresh */
const WELCOME_TIPS = [
    "Ask me how to set up the backend! 🛠️",
    "Confused about the tech stack? Ask me! ⚡",
    "Want viva prep questions? I've got them! 🎓",
    "Ask me anything about your new project! 🚀",
    "Need help with deployment? Just ask! 🌐",
];

const TypingDots = () => (
    <div className="flex items-center gap-1 px-4 py-3">
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
);

const renderAnswer = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) =>
        part.startsWith('**') && part.endsWith('**')
            ? <strong key={i}>{part.slice(2, -2)}</strong>
            : part
    );
};

const AiAssistant = ({ projectId, project }) => {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            text: `Hi! I'm your AI mentor for **${project?.title || 'this project'}**. Ask me anything — how to set up the backend, what the tech stack means, viva questions, or anything you're stuck on! 🚀`,
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [showQuicks, setShowQuicks] = useState(true);

    /* ── welcome bubble state ── */
    const [showWelcome, setShowWelcome] = useState(false);
    const welcomeTip = useRef(WELCOME_TIPS[Math.floor(Math.random() * WELCOME_TIPS.length)]);
    const welcomeTimer = useRef(null);
    const dismissTimer = useRef(null);

    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    /* Show the welcome bubble 1.8 s after mount, hide after 7 s */
    useEffect(() => {
        welcomeTimer.current = setTimeout(() => {
            setShowWelcome(true);
            dismissTimer.current = setTimeout(() => setShowWelcome(false), 7000);
        }, 1800);

        return () => {
            clearTimeout(welcomeTimer.current);
            clearTimeout(dismissTimer.current);
        };
    }, []);

    /* Hide bubble once user opens the chat */
    const handleOpen = () => {
        setOpen(o => !o);
        setShowWelcome(false);
        clearTimeout(dismissTimer.current);
    };

    useEffect(() => {
        if (open) {
            setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
            setTimeout(() => inputRef.current?.focus(), 200);
        }
    }, [open, messages]);

    const sendMessage = async (question) => {
        const q = question.trim();
        if (!q || loading) return;

        setShowQuicks(false);
        setMessages(prev => [...prev, { role: 'user', text: q }]);
        setInput('');
        setLoading(true);

        try {
            const res = await projects.ask(projectId, q);
            setMessages(prev => [...prev, { role: 'assistant', text: res.data.answer }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                text: "Sorry, I couldn't get an answer right now. Please try again in a moment.",
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        sendMessage(input);
    };

    return (
        <>
            {/* ── Welcome pop-up bubble ── */}
            <div
                className={`fixed bottom-24 right-6 z-50 transition-all duration-500 ${showWelcome && !open
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-3 pointer-events-none'
                    }`}
            >
                <div className="relative bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 rounded-2xl rounded-br-none shadow-xl px-4 py-3 max-w-[240px]">
                    {/* dismiss X */}
                    <button
                        onClick={() => { setShowWelcome(false); clearTimeout(dismissTimer.current); }}
                        className="absolute top-1.5 right-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
                    >
                        <X size={13} />
                    </button>

                    {/* sparkle + text */}
                    <div className="flex items-start gap-2 pr-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mt-0.5">
                            <Sparkles size={12} className="text-white" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 mb-0.5">
                                AI Mentor is ready!
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug">
                                {welcomeTip.current}
                            </p>
                        </div>
                    </div>

                    {/* CTA button */}
                    <button
                        onClick={handleOpen}
                        className="mt-2.5 w-full text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg py-1.5 hover:opacity-90 transition flex items-center justify-center gap-1.5"
                    >
                        <MessageSquareDot size={13} />
                        Ask a question
                    </button>

                    {/* little tail pointing to button */}
                    <div className="absolute -bottom-2 right-5 w-0 h-0"
                        style={{
                            borderLeft: '8px solid transparent',
                            borderRight: '0px solid transparent',
                            borderTop: '8px solid',
                            borderTopColor: 'rgb(165 180 252 / 0.5)', /* indigo-300/50 */
                        }}
                    />
                </div>
            </div>

            {/* ── Floating bubble button ── */}
            <button
                onClick={handleOpen}
                className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 group
                    ${open
                        ? 'bg-gray-700 dark:bg-gray-600 rotate-0'
                        : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:scale-110 hover:shadow-indigo-500/40'
                    }`}
                title="AI Project Assistant"
            >
                {open
                    ? <ChevronDown size={22} className="text-white" />
                    : <Bot size={24} className="text-white" />
                }
                {/* green online dot — pulse harder when welcome is showing */}
                {!open && (
                    <span className={`absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white ${showWelcome ? 'animate-ping' : 'animate-pulse'}`} />
                )}
            </button>

            {/* ── Chat panel ── */}
            <div
                className={`fixed bottom-24 right-6 z-50 w-[360px] md:w-[420px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right
                    ${open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}
                style={{ maxHeight: '580px' }}
            >
                {/* Header */}
                <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                        <Bot size={18} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm leading-tight">AI Project Mentor</p>
                        <p className="text-indigo-200 text-xs truncate">{project?.title}</p>
                    </div>
                    <div className="flex items-center gap-1 mr-1">
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-green-300 text-xs">Online</span>
                    </div>
                    <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition">
                        <X size={18} />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-950/60" style={{ minHeight: 0 }}>
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.role === 'assistant' && (
                                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mt-0.5">
                                    <Sparkles size={13} className="text-white" />
                                </div>
                            )}
                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm whitespace-pre-wrap
                                    ${msg.role === 'user'
                                        ? 'bg-indigo-600 text-white rounded-br-none'
                                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-100 dark:border-gray-700'
                                    }`}
                            >
                                {msg.role === 'assistant' ? renderAnswer(msg.text) : msg.text}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="flex gap-2 justify-start">
                            <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <Sparkles size={13} className="text-white" />
                            </div>
                            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-bl-none shadow-sm">
                                <TypingDots />
                            </div>
                        </div>
                    )}

                    {/* Quick question chips */}
                    {showQuicks && !loading && (
                        <div className="pt-1">
                            <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                                <Sparkles size={10} /> Try asking:
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {QUICK_QUESTIONS.map((q, i) => (
                                    <button
                                        key={i}
                                        onClick={() => sendMessage(q)}
                                        className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 rounded-full px-3 py-1 hover:bg-indigo-100 dark:hover:bg-indigo-800/40 transition"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSubmit} className="flex gap-2 p-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 flex-shrink-0">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Ask anything about this project..."
                        className="flex-1 px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white placeholder-gray-400"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        className="w-9 h-9 rounded-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition flex-shrink-0"
                    >
                        <Send size={15} className="text-white" />
                    </button>
                </form>
            </div>
        </>
    );
};

export default AiAssistant;
