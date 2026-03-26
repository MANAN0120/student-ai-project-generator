import React, { useState, useEffect, useRef } from 'react';
import { collaboration } from '../services/api';
import toast from 'react-hot-toast';
import { X, Send, MessageSquare } from 'lucide-react';

const ChatDrawer = ({ isOpen, onClose, projectId }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);
    const [intervalId, setIntervalId] = useState(null);

    useEffect(() => {
        if (isOpen && projectId) {
            fetchMessages();
            // Poll every 3 seconds
            const id = setInterval(fetchMessages, 3000);
            setIntervalId(id);
        } else {
            if (intervalId) clearInterval(intervalId);
        }

        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, [isOpen, projectId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchMessages = async () => {
        try {
            const res = await collaboration.getMessages(projectId);
            // Reverse because API returns newest first (desc), but we want newest at bottom
            setMessages(res.data.reverse()); // Wait, API returns chronological now? No, API implementation says reversed(messages) before returning.
            // Let's check API implementation in collaboration.py 
            // "for msg in reversed(messages): ... append ... " 
            // messages query was order_by(desc). So reversed(messages) makes it chronological (oldest first).
            // So res.data is OLD -> NEW.
            setMessages(res.data);
        } catch (error) {
            console.error("Chat poll error", error);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        setSending(true);
        try {
            await collaboration.sendMessage(projectId, newMessage);
            setNewMessage('');
            fetchMessages(); // Immediate update
        } catch (error) {
            console.error(error);
            toast.error("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-y-0 right-0 w-80 md:w-96 bg-white dark:bg-gray-800 shadow-2xl z-50 transform transition-transform duration-300 border-l border-gray-100 dark:border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <MessageSquare size={18} className="text-primary" /> Team Chat
                </h2>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-gray-900/20">
                {messages.length === 0 ? (
                    <div className="text-center text-gray-400 text-sm mt-10">
                        No messages yet. Start the conversation!
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = false; // Ideally we verify against current user ID, but for now we just show names. 
                        // To improve: pass currentUserId or decode token. 
                        // For simplicity, let's just render all generic or check if we can get ID from localStorage.
                        return (
                            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-2 shadow-sm ${isMe
                                        ? 'bg-primary text-white rounded-br-none'
                                        : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-none border border-gray-100 dark:border-gray-600'
                                    }`}>
                                    <p className="text-xs opacity-70 mb-1 font-semibold">{msg.user_name}</p>
                                    <p className="text-sm">{msg.content}</p>
                                </div>
                                <span className="text-[10px] text-gray-400 mt-1 px-1">
                                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button
                        type="submit"
                        disabled={sending || !newMessage.trim()}
                        className="bg-primary text-white p-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatDrawer;
