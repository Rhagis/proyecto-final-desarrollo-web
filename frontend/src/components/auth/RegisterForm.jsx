import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../../services/auth.api";
import styles from "./RegisterForm.module.css";

function RegisterForm({ compact = false, onSuccess }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    password: "",
    confirmPassword: "",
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

    if (
      !form.nombre.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError("Todos los campos son obligatorios");
      return;
    }

    if (form.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await register(
        form.nombre.trim(),
        form.email.trim().toLowerCase(),
        form.password
      );

      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/login", {
          replace: true,
          state: {
            notice: "Cuenta creada. Inicia sesión con tu nombre de usuario.",
          },
        });
      }
    } catch (error) {
      setError(error.message || "No se pudo completar el registro.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={compact ? styles.compactPage : styles.page}>
      <form onSubmit={handleSubmit} className={compact ? styles.compactForm : styles.form}>
        <h2 className={styles.title}>Registro</h2>

        {error && <p className={styles.error}>{error}</p>}

        <input
          type="text"
          name="nombre"
          placeholder="Nombre de usuario"
          autoComplete="username"
          required
          value={form.nombre}
          onChange={handleChange}
          className={styles.input}
        />

        <input
          type="email"
          name="email"
          placeholder="Correo electrónico"
          autoComplete="email"
          required
          value={form.email}
          onChange={handleChange}
          className={styles.input}
        />

        <input
          type="password"
          name="password"
          placeholder="Contraseña"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={handleChange}
          className={styles.input}
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirmar contraseña"
          autoComplete="new-password"
          required
          value={form.confirmPassword}
          onChange={handleChange}
          className={styles.input}
        />

        <button type="submit" className={styles.button} disabled={submitting}>
          {submitting ? "Registrando..." : "Registrarse"}
        </button>
      </form>
    </div>
  );
}

export default RegisterForm;