import { useEffect, useState, useRef } from 'react'
import axios from 'axios';
import { socket } from '../Socket';
import "../styles/chat.css";

const ChatWindow = ({ chat }) => {

    const [messages, setMessages] = useState([]);
    const [isTyping, setIsTyping] = useState(false);

    const token = localStorage.getItem('token');
    const userId = JSON.parse(atob(localStorage.getItem("token").split(".")[1])).id;
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (!chat) return;

        console.log("chat", chat);
        socket.emit("markAsRead", {
            conversationId: chat.conversationId
        });

        const fetchMessages = async () => {
            const response = await axios.get(`http://localhost:3000/api/messages?conversationId=${chat.conversationId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setMessages(response.data.messages);
        }
        fetchMessages();

        // socket.emit("joinConversation", {
        //     conversationId: chat.conversationId
        // });

        socket.on('receiveMessage', (msg) => {
            console.log("receiveMessageread", msg);
            if (msg.conversationId === chat.conversationId) {
                setMessages((prev) => [...prev, msg]);
                socket.emit("markAsRead", {
                    conversationId: chat.conversationId
                });
            }
        });



        socket.on("messagesRead", ({ conversationId }) => {
            console.log("messagesRead", conversationId);
            if (conversationId === chat?.conversationId) {
                console.log("messagesRead", { conversationId: conversationId, chat: chat.conversationId });
                fetchMessages();
            }
        });
        return () => {
            socket.off('receiveMessage');
            socket.off('messagesRead');
        };
    }, [chat])

    if (!chat) return <div className="chat-window">Select a chat</div>;

    console.log("userId", userId);
    return (
        // <div className="chat-window">
        // <h3>Messages</h3>
        <div className="messages">
            {isTyping && <div className="typing">Typing...</div>}
            {messages.map((msg) => (
                <div key={msg.id} className={`message ${msg.senderId === userId ? "sent" : "received"}`}>
                    <p>{msg.content}
                        {msg.senderId === userId && (
                            <span style={{ fontSize: "10px", marginLeft: "5px" }}>
                                {msg.status === "sent" && "✓"}
                                {msg.status === "delivered" && "✓✓"}
                                {msg.status === "read" && "✓✓ (seen)"}
                            </span>
                        )}
                    </p>
                </div>
            ))}
            <div ref={messagesEndRef} />
        </div>
        // </div>
    )
}

export default ChatWindow