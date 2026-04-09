import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/global.css";
import "../styles/chat.css";

const Profile = () => {
    const [user, setUser] = useState({ username: "", phone: "", profilePicture: "" });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const navigate = useNavigate();
    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get("http://localhost:3000/api/users/me", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUser({
                    username: response.data.user.username || "",
                    phone: response.data.user.phone || "",
                    profilePicture: response.data.user.profilePicture || ""
                });
            } catch (err) {
                console.error("Failed to load profile", err);
                setError("Failed to load profile data.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [token]);

    const handleSave = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await axios.put("http://localhost:3000/api/users/update", 
                {
                    username: user.username,
                    phone: user.phone,
                    profilePicture: user.profilePicture
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setUser(response.data.user);
            setSuccess("Profile updated successfully!");
        } catch (err) {
            console.error("Failed to save profile", err);
            setError(err.response?.data?.message || "Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="container-center">
                <p>Loading Profile...</p>
            </div>
        );
    }

    return (
        <div className="container-center profile-container-page">
            <div className="card profile-card">
                <div className="profile-header">
                    <button className="back-btn" onClick={() => navigate("/")}>&larr; Back to Chat</button>
                    <h2>My Profile</h2>
                </div>

                <form onSubmit={handleSave} className="profile-form">
                    <div className="profile-avatar-wrapper">
                        <img 
                            src={user.profilePicture || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                            alt="Profile Avatar" 
                            className="profile-avatar-preview" 
                        />
                    </div>

                    <label className="profile-label">Username</label>
                    <input 
                        type="text" 
                        value={user.username} 
                        onChange={(e) => setUser({ ...user, username: e.target.value })} 
                        className="input profile-input"
                        required
                    />

                    <label className="profile-label">Profile Picture URL</label>
                    <input 
                        type="text" 
                        value={user.profilePicture} 
                        onChange={(e) => setUser({ ...user, profilePicture: e.target.value })} 
                        className="input profile-input"
                        placeholder="https://example.com/avatar.png"
                    />

                    <label className="profile-label">Phone Number (Optional)</label>
                    <input 
                        type="text" 
                        value={user.phone} 
                        onChange={(e) => setUser({ ...user, phone: e.target.value })} 
                        className="input profile-input"
                        placeholder="+1 234 567 890"
                    />

                    {error && <p className="error" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
                    {success && <p className="success" style={{ color: '#22c55e', marginTop: '10px' }}>{success}</p>}

                    <button type="submit" disabled={saving || !user.username} className="button profile-save-btn">
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Profile;
