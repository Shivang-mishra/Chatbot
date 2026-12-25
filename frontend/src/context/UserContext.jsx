import { createContext, useState, useEffect, useContext, useRef } from 'react'
import { AuthContext } from './AuthContext'
import { getApiUrl } from '../config/api'

export const dataContext = createContext()

function UserContext({ children }) {
    const { user, loading: authLoading } = useContext(AuthContext);
    const [input, setInput] = useState("")
    const [showResult, setShowResult] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [messages, setMessages] = useState([])
    const [conversations, setConversations] = useState([])
    const [activeConversationId, setActiveConversationId] = useState(null)

    // Changes every time a chat is opened or a message is sent, so late answers can be ignored
    const openChatRef = useRef(0)

    useEffect(() => {
        // Wait for the login check, otherwise the saved chat id is removed on every reload
        if (authLoading) return;
        if (user) {
            // Clear any guest chat before showing the user's own chats
            setMessages([]);
            setShowResult(false);
            fetchConversations();
            const storedId = localStorage.getItem('activeConversationId');
            if (storedId) {
                loadConversation(storedId, true);
            }
        } else {
            setConversations([]);
            newChat();
        }
    }, [user, authLoading])

    async function fetchConversations() {
        if (!user) return;
        try {
            const response = await fetch(getApiUrl('/api/conversations'), { credentials: 'include' });
            if (response.ok) {
                const data = await response.json();
                setConversations(data);
            }
        } catch (err) {
            console.error("Failed to load conversations:", err);
        }
    }

    function newChat() {
        openChatRef.current++;
        setActiveConversationId(null)
        localStorage.removeItem('activeConversationId');
        setShowResult(false)
        setLoading(false)
        setError(null)
        setMessages([])
    }

    async function loadConversation(id, isInitialLoad = false) {
        if (!user) return;
        const chatId = ++openChatRef.current;
        const isSameChat = () => openChatRef.current === chatId;
        try {
            setLoading(true);
            setError(null);
            
            const response = await fetch(getApiUrl(`/api/conversations/${id}`), { credentials: 'include' });
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || "Failed to load conversation");
            }
            
            if (!isSameChat()) return;
            setActiveConversationId(id);
            localStorage.setItem('activeConversationId', id);
            setMessages(data.messages);
            setShowResult(data.messages.length > 0);
        } catch (err) {
            console.error(err);
            if (!isSameChat()) return;
            if (isInitialLoad) {
                newChat();
            } else {
                setError(getDisplayError(err));
            }
        } finally {
            if (isSameChat()) setLoading(false);
        }
    }

    async function deleteConversation(id) {
        if (!user) return;
        try {
            const response = await fetch(getApiUrl(`/api/conversations/${id}`), {
                method: 'DELETE',
                credentials: 'include'
            });
            
            if (response.ok) {
                if (activeConversationId === id || localStorage.getItem('activeConversationId') === id) {
                    newChat();
                }
                await fetchConversations();
            }
        } catch (err) {
            console.error("Failed to delete conversation:", err);
        }
    }

    async function renameConversation(id, newTitle) {
        if (!user) return;
        try {
            const response = await fetch(getApiUrl(`/api/conversations/${id}/rename`), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ title: newTitle })
            });
            
            if (response.ok) {
                await fetchConversations();
            }
        } catch (err) {
            console.error("Failed to rename conversation:", err);
        }
    }

    // Send a request and return its JSON, or throw an error that can be shown to the user
    async function postJson(url, body) {
        const response = await fetch(getApiUrl(url), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(body)
        });

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            throw new Error("Unexpected server response. Please try again.");
        }
        const result = await response.json();

        if (!response.ok) {
            if (response.status === 429) {
                const message = "Too many requests. Please wait a moment and try again.";
                window.dispatchEvent(new CustomEvent('show-toast', { detail: message }));
                throw new Error(message);
            }
            throw new Error(result.error || "Failed to get AI response.");
        }
        return result;
    }

    function getDisplayError(err) {
        const message = err.message || "Failed to process your request. Please try again.";
        if (/failed to fetch|network ?error|load failed/i.test(message)) {
            return "Unable to connect to the server. Please check your connection.";
        }
        return message;
    }

    async function sent(input) {
        if (!input.trim() || loading) return;
        const chatId = ++openChatRef.current;
        const isSameChat = () => openChatRef.current === chatId;
        const oldMessages = messages;
        const newMessages = [...messages, { role: "user", content: input }];

        setError(null)
        setShowResult(true)
        setLoading(true)
        setInput("")
        setMessages(newMessages);

        try {
            let answer;
            if (user) {
                let convId = activeConversationId;
                if (!convId) {
                    const conversation = await postJson('/api/conversations', { messageContent: input });
                    convId = conversation._id;
                    if (isSameChat()) {
                        setActiveConversationId(convId);
                        localStorage.setItem('activeConversationId', convId);
                    }
                }
                answer = await postJson(`/api/conversations/${convId}/messages`, { content: input });
                fetchConversations();
            } else {
                answer = await postJson('/api/chat/public', { messages: newMessages.slice(-20) });
            }
            // Ignore the answer if the user has opened another chat meanwhile
            if (isSameChat()) {
                setMessages([...newMessages, { role: "assistant", content: answer.content }]);
            }
        } catch (err) {
            console.error(err);
            if (isSameChat()) {
                // Put the question back in the input box, so it can be sent again
                setMessages(oldMessages);
                setInput(current => current || input);
                setError(getDisplayError(err));
            }
        } finally {
            if (isSameChat()) setLoading(false)
        }
    }

    async function regenerate() {
        const lastMessage = messages[messages.length - 1];
        if (loading || !lastMessage || lastMessage.role !== 'assistant') return;
        const chatId = ++openChatRef.current;
        const isSameChat = () => openChatRef.current === chatId;
        const oldMessages = messages;
        const question = messages.slice(0, -1);

        setError(null)
        setLoading(true)
        setMessages(question);

        try {
            const answer = user
                ? await postJson(`/api/conversations/${activeConversationId}/regenerate`, {})
                : await postJson('/api/chat/public', { messages: question.slice(-20) });
            if (isSameChat()) {
                setMessages([...question, { role: "assistant", content: answer.content }]);
            }
        } catch (err) {
            console.error(err);
            if (isSameChat()) {
                setMessages(oldMessages);
                setError(getDisplayError(err));
            }
        } finally {
            if (isSameChat()) setLoading(false)
        }
    }

    const data = {
        input,
        setInput,
        sent,
        regenerate,
        loading,
        setLoading,
        showResult,
        setShowResult,
        messages,
        error,
        newChat,
        conversations,
        loadConversation,
        deleteConversation,
        renameConversation,
        activeConversationId
    }

    return (
        <dataContext.Provider value={data}>
            {children}
        </dataContext.Provider>
    )
}

export default UserContext
