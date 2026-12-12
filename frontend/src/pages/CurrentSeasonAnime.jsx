import { useEffect, useState } from "react";
import MiniCard from "../components/layout/MiniCard";
import styles from "./Home.module.css";
import { getAllCurrentSeasonAnime } from "../services/anime.api";

function CurrentSeasonAnime() {
  const [animes, setAnimes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const cargarAnimes = async () => {
      try {
        const resultado = await getAllCurrentSeasonAnime();
        if (active) setAnimes(resultado);
      } catch (error) {
        console.error(
          "Error al cargar los animes de la temporada actual:",
          error,
        );
        if (active)
          setError("No se pudieron cargar los animes de la temporada actual.");
      } finally {
        if (active) setCargando(false);
      }
    };

    cargarAnimes();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className={styles.main}>
      <div className={styles.linea}>
        <h1 className={styles.titulo}>Temporada actual de Anime</h1>
      </div>
      {cargando && <p role="status">Cargando animes...</p>}
      {error && <p role="alert">{error}</p>}
      {!cargando && !error && animes.length === 0 && (
        <p>No hay animes disponibles para la temporada actual.</p>
      )}
      {!cargando && !error && animes.length > 0 && (
        <MiniCard animes={animes} limit={animes.length} />
      )}
    </main>
  );
}

export default CurrentSeasonAnime;
