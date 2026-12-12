import { useState } from "react";
import { moveAnimeToList } from "../../services/lists.api";
import styles from "./AgregarAnimeModal.module.css";

const opcionesListas = [
  { valor: "enProgreso", nombre: "Viendo" },
  { valor: "completado", nombre: "Completadas" },
  { valor: "planToWatch", nombre: "Planeo ver" },
  { valor: "dropped", nombre: "Abandonadas" },
];

function AgregarAnimeModal({ anime, onClose }) {
  const [lista, setLista] = useState("enProgreso");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const guardarAnime = async (event) => {
    event.preventDefault();
    setError("");
    setMensaje("");
    setGuardando(true);

    try {
      await moveAnimeToList(
        {
          animeid: anime.id,
          animeTitle:
            anime.title?.romaji ??
            anime.title?.english ??
            "Serie sin título",
          animeCoverImage: anime.coverImage?.large ?? "",
        },
        lista
      );
      setMensaje("Serie agregada correctamente.");
    } catch (saveError) {
      console.error("Error al agregar la serie a la lista:", saveError);
      setError(saveError.message || "No se pudo agregar la serie.");
    } finally {
      setGuardando(false);
    }
  };

  if (!anime) return null;

  return (
    <form className={styles.form} onSubmit={guardarAnime}>
      <h2 className={styles.title}>Agregar a una lista</h2>
      <p className={styles.animeTitle}>
        {anime.title?.romaji ?? anime.title?.english ?? "Serie sin título"}
      </p>

      <label className={styles.label} htmlFor="listaAnime">
        Lista
      </label>
      <select
        id="listaAnime"
        className={styles.select}
        value={lista}
        onChange={(event) => setLista(event.target.value)}
        disabled={guardando}
      >
        {opcionesListas.map((opcion) => (
          <option key={opcion.valor} value={opcion.valor}>
            {opcion.nombre}
          </option>
        ))}
      </select>

      {error && <p className={styles.error} role="alert">{error}</p>}
      {mensaje && <p className={styles.success} role="status">{mensaje}</p>}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.cancelButton}
          onClick={onClose}
          disabled={guardando}
        >
          Cerrar
        </button>
        <button
          type="submit"
          className={styles.saveButton}
          disabled={guardando}
        >
          {guardando ? "Guardando..." : "Agregar"}
        </button>
      </div>
    </form>
  );
}

export default AgregarAnimeModal;
