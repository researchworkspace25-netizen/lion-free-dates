import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:8000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Message: ${data.message}`);
        navigate("/dashboard");
      } else {
        alert(`Error: ${data.detail}`);
      }
    } catch (error) {
      alert("Server error: " + error.message);
      navigate("/dashboard"); // temporary navigation
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <img src="./logo.jpeg" alt="App Logo" className="login-logo" />
        <h1>Login Page</h1>

        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}
