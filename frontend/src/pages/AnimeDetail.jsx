import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getAnimeList, moveAnimeToList } from "../services/lists.api";
import styles from "./AnimeDetail.module.css";
import { limpiarHTML } from "../utils/limpiarHTML";
import { tieneGeneroBloqueado } from "../utils/tieneGeneroBloqueado";

const opcionesEstado = [
  { valor: "enProgreso", nombre: "Viendo", campo: "animeEnProgreso" },
  { valor: "completado", nombre: "Completa", campo: "animeCompletado" },
  { valor: "planToWatch", nombre: "Para ver", campo: "animePlanToWatch" },
  { valor: "pausada", nombre: "Pausada", campo: "animePausada" },
  { valor: "dropped", nombre: "Abandonada", campo: "animeDropped" },
];

function AnimeDetail({ isLoggedIn }) {
  const { id } = useParams();
  const [anime, setAnime] = useState(null);
  const [error, setError] = useState("");
  const [estadoLista, setEstadoLista] = useState("enProgreso");
  const [episodiosVistos, setEpisodiosVistos] = useState("0");
  const [animeEnLista, setAnimeEnLista] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorLista, setErrorLista] = useState("");
  const [mensajeLista, setMensajeLista] = useState("");

  const episodiosTotales =
    Number.isInteger(anime?.episodes) && anime.episodes > 0
      ? anime.episodes
      : null;

  useEffect(() => {
    let active = true;
    const animeId = Number(id);

    setAnime(null);
    setError("");

    if (!Number.isInteger(animeId) || animeId <= 0) {
      setError("El identificador de la serie no es válido.");
      return () => {
        active = false;
      };
    }

    const cargarAnime = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/anime/${animeId}`,
        );
        const animeEncontrado = response.data?.data?.Media;

        if (tieneGeneroBloqueado(animeEncontrado?.genres)) {
          if (active) setError("Este anime no está disponible.");
          return;
        }

        if (!animeEncontrado) {
          throw new Error("No se encontró la información de esta serie.");
        }

        if (active) setAnime(animeEncontrado);
      } catch (error) {
        console.error("Error al obtener el detalle del anime:", error);
        if (active) {
          setError("No se pudo cargar la información de esta serie.");
        }
      }
    };

    cargarAnime();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    const animeId = Number(id);

    setEstadoLista("enProgreso");
    setEpisodiosVistos("0");
    setAnimeEnLista(false);
    setErrorLista("");
    setMensajeLista("");

    if (!isLoggedIn || !Number.isInteger(animeId) || animeId <= 0) {
      return () => {
        active = false;
      };
    }

    const cargarEstadoLista = async () => {
      try {
        const lista = await getAnimeList();
        const animeGuardado = opcionesEstado
          .flatMap(({ valor, campo }) =>
            (Array.isArray(lista?.[campo]) ? lista[campo] : []).map(
              (entrada) => ({
                ...entrada,
                estado: valor,
              }),
            ),
          )
          .find((entrada) => Number(entrada.animeid) === animeId);

        if (active && animeGuardado) {
          setAnimeEnLista(true);
          setEstadoLista(animeGuardado.estado);
          setEpisodiosVistos(
            String(
              animeGuardado.episodes ?? animeGuardado.episodiosVistos ?? 0,
            ),
          );
        }
      } catch (error) {
        if (active && error.message !== "Lista de usuario no encontrada.") {
          console.error("Error al obtener las listas de anime:", error);
          setErrorLista(
            "No se pudo comprobar si la serie ya está en tus listas.",
          );
        }
      }
    };

    cargarEstadoLista();

    return () => {
      active = false;
    };
  }, [id, isLoggedIn]);

  const guardarEnLista = async (event) => {
    event.preventDefault();
    setErrorLista("");
    setMensajeLista("");

    const episodios = Number(episodiosVistos);
    if (
      episodiosVistos.trim() === "" ||
      !Number.isInteger(episodios) ||
      episodios < 0 ||
      (episodiosTotales !== null && episodios > episodiosTotales)
    ) {
      setErrorLista("Ingresa un número de episodios válido.");
      return;
    }

    setGuardando(true);
    try {
      await moveAnimeToList(
        {
          animeid: anime.id,
          animeTitle:
            anime.title?.romaji ?? anime.title?.english ?? "Serie sin título",
          animeCoverImage: anime.coverImage?.large ?? "",
          episodiosVistos: episodios,
          episodiosTotales,
        },
        estadoLista,
      );
      setAnimeEnLista(true);
      setMensajeLista("Serie guardada correctamente.");
    } catch (error) {
      console.error("Error al guardar la serie en la lista:", error);
      setErrorLista(error.message || "No se pudo guardar la serie.");
    } finally {
      setGuardando(false);
    }
  };

  if (error) {
    return (
      <section className={styles.detalle}>
        <p role="alert">{error}</p>
        <Link to="/anime">Volver a anime</Link>
      </section>
    );
  }

  if (!anime) {
    return <p className={styles.estado}>Cargando serie...</p>;
  }

  return (
    <article className={styles.detalle}>
      <Link className={`${styles.volver} ${styles.serieVolver}`} to="/">
        Volver a home
      </Link>
      <div className={styles.contenido}>
        <div className={styles.columnaLateral}>
          <img
            className={styles.portada}
            src={anime.coverImage?.large}
            alt={`Portada de ${anime.title?.romaji ?? "la serie"}`}
          />
          {isLoggedIn && (
            <form
              className={`${styles.formularioLista} ${styles.serieFormularioLista}`}
              onSubmit={guardarEnLista}
            >
              <label htmlFor="estadoLista">Estado:</label>
              <select
                id="estadoLista"
                value={estadoLista}
                onChange={(event) => setEstadoLista(event.target.value)}
              >
                {opcionesEstado.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="episodiosVistos">Episodios:</label>
              <div className={styles.controlEpisodios}>
                <input
                  id="episodiosVistos"
                  type="number"
                  min="0"
                  max={episodiosTotales ?? undefined}
                  step="1"
                  value={episodiosVistos}
                  onChange={(event) => setEpisodiosVistos(event.target.value)}
                />
                <span>/ {episodiosTotales ?? "?"}</span>
                <button
                  type="button"
                  aria-label="Sumar un episodio visto"
                  disabled={
                    episodiosTotales !== null &&
                    Number(episodiosVistos) >= episodiosTotales
                  }
                  onClick={() =>
                    setEpisodiosVistos(String(Number(episodiosVistos) + 1))
                  }
                >
                  +
                </button>
              </div>

              <button type="submit" disabled={guardando}>
                {guardando
                  ? "Guardando..."
                  : animeEnLista
                    ? "Actualizar"
                    : "Guardar"}
              </button>
              {errorLista && <p role="alert">{errorLista}</p>}
              {mensajeLista && <p role="status">{mensajeLista}</p>}
            </form>
          )}
        </div>

        <div className={`${styles.informacion} ${styles.serieInformacion}`}>
          <h1>{anime.title?.romaji ?? "Serie sin título"}</h1>
          {anime.title?.english && <p>{anime.title.english}</p>}
          <p>
            <strong>Estado:</strong> {anime.status ?? "No disponible"}
          </p>
          <p>
            <strong>Episodios:</strong> {anime.episodes ?? "No disponible"}
          </p>
          <p>
            <strong>Puntuación:</strong> {anime.averageScore ?? "No disponible"}
          </p>
          {anime.genres?.length > 0 && (
            <p>
              <strong>Géneros:</strong> {anime.genres.join(", ")}
            </p>
          )}
          {anime.description && (
            <p className={styles.descripcion}>
              {limpiarHTML(anime.description)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default AnimeDetail;
