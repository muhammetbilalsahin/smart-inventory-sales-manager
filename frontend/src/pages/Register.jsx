import { useState } from "react";
import axios from "../api/axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Link } from "react-router-dom";


export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin", // şimdilik admin
  });
    <p>
  Already have an account?{" "}
  <Link to="/login">Login</Link>
</p>


  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {<select
  name="role"
  value={form.role}
  onChange={handleChange}
>
  <option value="admin">Admin</option>
  <option value="staff">Staff</option>
</select>

    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await axios.post("/auth/register", form);

    // kayıt sonrası otomatik login
    login(data);
    navigate("/");
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Register</h2>

      <input
        name="name"
        placeholder="Name"
        value={form.name}
        onChange={handleChange}
        required
      />

      <input
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        required
      />

      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        required
      />

      <button>Register</button>
    </form>
  );
}
