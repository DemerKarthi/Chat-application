import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../Socket";
import ChatList from "../components/Chatlist";
import ChatWindow from "../components/ChatWindow";
import MessageInput from "../components/MessageInput";
import "../styles/chat.css";

function ChatPage() {
    const [activeChat, setActiveChat] = useState(null);
    const [isTyping, setIsTyping] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [userLastSeenMap, setUserLastSeenMap] = useState({});
    const typingTimeoutRef = useRef(null);
    const navigate = useNavigate();

    const token = localStorage.getItem('token');
    const userId = JSON.parse(atob(localStorage.getItem("token").split(".")[1])).id;

    useEffect(() => {

        socket.auth = { token };
        socket.connect();

        socket.on('onlineUsers', (users) => {
            setOnlineUsers(users);
        });

        socket.on('userLastSeenUpdated', ({ userId: disconnectedUserId, lastSeen }) => {
            setUserLastSeenMap(prev => ({ ...prev, [disconnectedUserId]: lastSeen }));
        });

        return () => {
            socket.off('onlineUsers');
            socket.off('userLastSeenUpdated');
            socket.disconnect();
        }
    }, [token]);

    useEffect(() => {
        if (!activeChat) return;
        socket.emit("joinConversation", {
            conversationId: activeChat.conversationId
        });
    }, [activeChat]);

    useEffect(() => {
        socket.on('typing', (data) => {
            console.log("typing", data, activeChat);
            if (data.conversationId === activeChat.conversationId && data.userId !== userId) {
                setIsTyping(true);
            }

            clearTimeout(typingTimeoutRef.current);

            typingTimeoutRef.current = setTimeout(() => {
                setIsTyping(false);
            }, 1500);
        });


        return () => {
            socket.off('typing');
        }
    }, [activeChat])

    const logout = () => {
        localStorage.removeItem("token");
        window.location.href = "/login";
    };

    const partner = activeChat?.participants?.find(p => p.id !== userId);
    const isOnline = partner && onlineUsers.includes(partner.id);
    const displayLastSeen = partner ? (userLastSeenMap[partner.id] || partner.lastSeen) : null;

    return (
        <div className="chat-container">
            <ChatList setActiveChat={setActiveChat} activeChat={activeChat} onlineUsers={onlineUsers} />

            <div className="chat-main">
                <div className="chat-header">
                    <div className="chat-title">
                        {partner ? partner.username : (activeChat ? "Chat" : "")}
                        {partner && (
                            <span className={`header-status ${isOnline ? 'online-text' : 'offline-text'}`}>
                                {isOnline ? 'Online' : (displayLastSeen ? `Last seen at ${new Date(displayLastSeen).toLocaleString()}` : 'Offline')}
                            </span>
                        )}
                        {isTyping && <div className="typing">Typing...</div>}
                    </div>
                    <div style={{ display: "flex", gap: "10px" }}>
                        <button onClick={() => navigate("/profile")} className="logout-btn">Profile</button>
                        <button onClick={logout} className="logout-btn">Logout</button>
                    </div>
                </div>

                {activeChat ? (
                    <>
                        <ChatWindow chat={activeChat} onlineUsers={onlineUsers} />
                        <MessageInput chat={activeChat} />
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <p>Select a chat to start messaging</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ChatPage;