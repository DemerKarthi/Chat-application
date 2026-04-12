import { useState, useEffect } from 'react';
import { socket } from '../Socket';
import axios from 'axios';
import SearchUser from './SearchUser';
import "../styles/chat.css";

const ChatList = ({ setActiveChat, activeChat, onlineUsers = [] }) => {

    const [chats, setChats] = useState([]);

    const token = localStorage.getItem('token');
    const getUserId = () => {
        try {
            return JSON.parse(atob(token.split(".")[1])).id;
        } catch {
            return null;
        }
    };
    const userId = getUserId();
    const fetchChats = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/conversation', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setChats(response.data.result);
        } catch(error) {
            console.error("Error fetching chats", error);
        }
    }

    useEffect(() => {
        fetchChats();
    }, [])

    console.log("token", token);
    console.log("chatssss", chats);
    return (
        <div className="sidebar">
            <SearchUser setActiveChat={setActiveChat} fetchChats={fetchChats} />
            <h3>Chats</h3>
            <div className="chat-list-items">
                {chats.map((chat) => {
                    const partner = chat.participants?.find(p => p.id !== userId);
                    const isOnline = partner && onlineUsers.includes(partner.id);
                    return (
                        <div
                            key={chat.conversationId}
                            className={`chat-item ${activeChat?.conversationId === chat.conversationId ? "active" : ""}`}
                            onClick={() => setActiveChat(chat)}
                        >
                            {partner && (
                                <div className="avatar-wrapper">
                                    <img
                                        src={partner.profilePicture || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
                                        alt="profile"
                                        className="chat-item-avatar"
                                    />
                                    <span className={`status-dot ${isOnline ? 'online' : 'offline'}`}></span>
                                </div>
                            )}
                            <div className="chat-item-content">
                                <div className="chat-item-header">
                                    <h4>{partner ? partner.username : "Unknown User"}</h4>
                                    {chat.unreadCount > 0 && <span className="unread-badge">{chat.unreadCount}</span>}
                                </div>
                                <p className="chat-item-last-message">
                                    {chat.lastMessage ? chat.lastMessage.content : "No messages yet"}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    )

}

export default ChatList