import { useState, useEffect } from "react";
import axios from "axios";
import "../styles/chat.css";

const SearchUser = ({ setActiveChat, fetchChats }) => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [token] = useState(localStorage.getItem('token'));

    useEffect(() => {
        const fetchUsers = async () => {
            if (!query.trim()) {
                setResults([]);
                return;
            }
            
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:3000/api/users/search?q=${query}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setResults(response.data.result);
            } catch (error) {
                console.error("Error searching users:", error);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(fetchUsers, 500);
        return () => clearTimeout(timeoutId);
    }, [query, token]);

    const handleStartConversation = async (userId) => {
        try {
            const response = await axios.post("http://localhost:3000/api/conversation/start", {
                userId
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.convo) {
                const newChat = response.data.convo;
                
                // Instantly open the chat
                if (setActiveChat) setActiveChat(newChat);

                // Assuming fetchChats will refresh sidebar in the background smoothly
                if(fetchChats) fetchChats();
                
                // Clear search
                setQuery("");
                setResults([]);
            }
        } catch (error) {
            console.error("Error starting conversation:", error);
        }
    };

    return (
        <div className="search-user-container">
            <div className="search-input-wrapper">
                <input 
                    type="text" 
                    placeholder="Search by username or phone..." 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="search-input"
                />
            </div>
            
            {loading && <div className="search-loading">Searching...</div>}
            
            {results.length > 0 && (
                <div className="search-results-dropdown">
                    {results.map((user) => (
                        <div 
                            key={user.id} 
                            className="search-result-item"
                            onClick={() => handleStartConversation(user.id)}
                        >
                            <img 
                                src={user.profilePicture || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                                alt="profile" 
                                className="search-result-pic" 
                            />
                            <div className="search-result-info">
                                <h4>{user.username}</h4>
                                {user.phone && <span>{user.phone}</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchUser;
