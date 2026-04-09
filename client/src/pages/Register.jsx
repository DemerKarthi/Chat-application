import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/global.css";

function Register() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            // Register the user
            await axios.post("http://localhost:3000/api/auth/register", {
                username,
                password
            });

            // Automatically log in
            const response = await axios.post("http://localhost:3000/api/auth/login", {
                username,
                password
            });

            localStorage.setItem("token", response.data.token);
            navigate("/");
            
        } catch (err) {
            console.log(err);
            setError(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-center">

            <form className="card" onSubmit={handleRegister}>
                <h2>Register</h2>

                <input
                    className="input"
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />

                <input
                    className="input"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                {error && <p className="error" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}

                <button type="submit" disabled={!username || !password || loading} className="button">
                    {loading ? "Registering..." : "Register"}
                </button>

                <p onClick={() => navigate("/login")} className="link">Go to Login</p>
            </form>

        </div>
    );
}

export default Register;