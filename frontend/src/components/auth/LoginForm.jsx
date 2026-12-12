import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, login } from "../../services/auth.api";
import styles from "./LoginForm.module.css";

function LoginForm({ compact = false, onSuccess, notice = "" }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username.trim() || !form.password) {
      setError("Todos los campos son obligatorios");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await login(form.username.trim(), form.password);
      const currentUser = await getCurrentUser();

      if (onSuccess) {
        await onSuccess(currentUser);
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      setError(error.message || "No se pudo iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={compact ? styles.compactPage : styles.page}>
      <form onSubmit={handleSubmit} className={compact ? styles.compactForm : styles.form}>
        <h2 className={styles.title}>Iniciar sesión</h2>

        {notice && <p className={styles.success} role="status">{notice}</p>}
        {error && <p className={styles.error}>{error}</p>}

        <input
          type="text"
          name="username"
          placeholder="Nombre de usuario"
          autoComplete="username"
          required
          value={form.username}
          onChange={handleChange}
          className={styles.input}
        />

        <input
          type="password"
          name="password"
          placeholder="Contraseña"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={handleChange}
          className={styles.input}
        />

        <button type="submit" className={styles.button} disabled={submitting}>
          {submitting ? "Ingresando..." : "Iniciar sesión"}
        </button>
      </form>
    </div>
  );
}

export default LoginForm;