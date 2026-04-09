import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/global.css";

const Login = () => {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const response = await axios.post("http://localhost:3000/api/auth/login", {
                username,
                password
            });

            localStorage.setItem("token", response.data.token);

            navigate("/");
        } catch (error) {
            console.log(error);
            setError(error.response?.data?.message || "Invalid username or password");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container-center">
            <div className="card">
                <form onSubmit={handleLogin}>
                    <h2>Login</h2>
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="input"
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="input"
                    />

                    {error && <p className="error" style={{ color: 'red', marginTop: '10px' }}>{error}</p>}

                    <button type="submit" disabled={!username || !password || loading} className="button">
                        {loading ? "Logging in..." : "Login"}
                    </button>

                    <p onClick={() => navigate("/register")} className="link">Go to Register</p>
                </form>
            </div>
        </div>
    )
}

export default Login