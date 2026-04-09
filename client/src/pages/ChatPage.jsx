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
    const typingTimeoutRef = useRef(null);
    const navigate = useNavigate();

    const token = localStorage.getItem('token');
    const userId = JSON.parse(atob(localStorage.getItem("token").split(".")[1])).id;

    useEffect(() => {

        socket.auth = { token };
        socket.connect();

        return () => socket.disconnect();
    }, []);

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
    console.log("activeChat", activeChat);

    return (
        <div className="chat-container">
            <ChatList setActiveChat={setActiveChat} activeChat={activeChat} />

            <div className="chat-main">
                <div className="chat-header">
                    <div className="chat-title">
                        {activeChat ? "Chat" : ""}
                        {isTyping && <div className="typing">Typing...</div>}
                    </div>
                    <div style={{ display: "flex", gap: "10px" }}>
                        <button onClick={() => navigate("/profile")} className="logout-btn">Profile</button>
                        <button onClick={logout} className="logout-btn">Logout</button>
                    </div>
                </div>

                {activeChat ? (
                    <>
                        <ChatWindow chat={activeChat} />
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