import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMangaList, moveMangaToList } from "../services/lists.api";
import styles from "./AnimeDetail.module.css";
import { limpiarHTML } from "../utils/limpiarHTML";
import { tieneGeneroBloqueado } from "../utils/tieneGeneroBloqueado";

const opcionesEstado = [
  { valor: "enProgreso", nombre: "Leyendo", campo: "mangaEnProgreso" },
  { valor: "completado", nombre: "Completo", campo: "mangaCompletado" },
  { valor: "planToRead", nombre: "Para leer", campo: "mangaPlanToRead" },
  { valor: "dropped", nombre: "Abandonado", campo: "mangaDropped" },
];

function MangaDetail() {
  const { id } = useParams();
  const [manga, setManga] = useState(null);
  const [error, setError] = useState("");
  const [estadoLista, setEstadoLista] = useState("enProgreso");
  const [capitulosLeidos, setCapitulosLeidos] = useState("0");
  const [volumenesLeidos, setVolumenesLeidos] = useState("0");
  const [mangaEnLista, setMangaEnLista] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorLista, setErrorLista] = useState("");
  const [mensajeLista, setMensajeLista] = useState("");

  const capitulosTotales =
    Number.isInteger(manga?.chapters) && manga.chapters > 0
      ? manga.chapters
      : null;
  const volumenesTotales =
    Number.isInteger(manga?.volumes) && manga.volumes > 0
      ? manga.volumes
      : null;

  useEffect(() => {
    let active = true;
    const mangaId = Number(id);

    setManga(null);
    setError("");

    if (!Number.isInteger(mangaId) || mangaId <= 0) {
      setError("El identificador del manga no es válido.");
      return () => {
        active = false;
      };
    }

    const cargarManga = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/mangas/${mangaId}`,
        );
        const mangaEncontrado = response.data?.data?.Media;

        if (tieneGeneroBloqueado(mangaEncontrado?.genres)) {
          if (active) setError("Este manga no está disponible.");
          return;
        }

        if (!mangaEncontrado) {
          throw new Error("No se encontró la información de este manga.");
        }

        if (active) setManga(mangaEncontrado);
      } catch (error) {
        console.error("Error al obtener el detalle del manga:", error);
        if (active) {
          setError("No se pudo cargar la información de este manga.");
        }
      }
    };

    cargarManga();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    const mangaId = Number(id);

    setEstadoLista("enProgreso");
    setCapitulosLeidos("0");
    setVolumenesLeidos("0");
    setMangaEnLista(false);
    setErrorLista("");
    setMensajeLista("");

    if (!Number.isInteger(mangaId) || mangaId <= 0) {
      return () => {
        active = false;
      };
    }

    const cargarEstadoLista = async () => {
      try {
        const lista = await getMangaList();
        const mangaGuardado = opcionesEstado
          .flatMap(({ valor, campo }) =>
            (Array.isArray(lista?.[campo]) ? lista[campo] : []).map(
              (entrada) => ({
                ...entrada,
                estado: valor,
              }),
            ),
          )
          .find((entrada) => Number(entrada.mangaid) === mangaId);

        if (active && mangaGuardado) {
          setMangaEnLista(true);
          setEstadoLista(mangaGuardado.estado);
          setCapitulosLeidos(String(mangaGuardado.episodes ?? 0));
          setVolumenesLeidos(String(mangaGuardado.volumes ?? 0));
        }
      } catch (error) {
        if (active) {
          console.error("Error al obtener las listas de manga:", error);
          setErrorLista(
            "No se pudo comprobar si el manga ya está en tus listas.",
          );
        }
      }
    };

    cargarEstadoLista();

    return () => {
      active = false;
    };
  }, [id]);

  const guardarEnLista = async (event) => {
    event.preventDefault();
    setErrorLista("");
    setMensajeLista("");

    const capitulos = Number(capitulosLeidos);
    const volumenes = Number(volumenesLeidos);
    if (
      capitulosLeidos.trim() === "" ||
      !Number.isInteger(capitulos) ||
      capitulos < 0 ||
      (capitulosTotales !== null && capitulos > capitulosTotales) ||
      volumenesLeidos.trim() === "" ||
      !Number.isInteger(volumenes) ||
      volumenes < 0 ||
      (volumenesTotales !== null && volumenes > volumenesTotales)
    ) {
      setErrorLista("Ingresa una cantidad válida de capítulos y volúmenes.");
      return;
    }

    setGuardando(true);
    try {
      await moveMangaToList(
        {
          mangaid: manga.id,
          mangaTitle:
            manga.title?.romaji ?? manga.title?.english ?? "Manga sin título",
          mangaCoverImage: manga.coverImage?.large ?? "",
          episodes: capitulos,
          volumes: volumenes,
        },
        estadoLista,
      );
      setMangaEnLista(true);
      setMensajeLista("Manga guardado correctamente.");
    } catch (error) {
      console.error("Error al guardar el manga en la lista:", error);
      setErrorLista(error.message || "No se pudo guardar el manga.");
    } finally {
      setGuardando(false);
    }
  };

  if (error) {
    return (
      <section className={styles.detalle}>
        <p role="alert">{error}</p>
        <Link to="/manga">Volver a manga</Link>
      </section>
    );
  }

  if (!manga) {
    return <p className={styles.estado}>Cargando manga...</p>;
  }

  return (
    <article className={styles.detalle}>
      <Link className={styles.volver} to="/manga">
        Volver a manga
      </Link>
      <div className={styles.contenido}>
        <div className={styles.columnaLateral}>
          <img
            className={styles.portada}
            src={manga.coverImage?.large}
            alt={`Portada de ${manga.title?.romaji ?? "el manga"}`}
          />
          <form className={styles.formularioLista} onSubmit={guardarEnLista}>
            <label htmlFor="estadoListaManga">Estado:</label>
            <select
              id="estadoListaManga"
              value={estadoLista}
              onChange={(event) => setEstadoLista(event.target.value)}
            >
              {opcionesEstado.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.nombre}
                </option>
              ))}
            </select>

            <label htmlFor="capitulosLeidos">Capítulos:</label>
            <div className={styles.controlEpisodios}>
              <input
                id="capitulosLeidos"
                type="number"
                min="0"
                max={capitulosTotales ?? undefined}
                step="1"
                value={capitulosLeidos}
                onChange={(event) => setCapitulosLeidos(event.target.value)}
              />
              <span>/ {capitulosTotales ?? "?"}</span>
              <button
                type="button"
                aria-label="Sumar un capítulo leído"
                disabled={
                  capitulosTotales !== null &&
                  Number(capitulosLeidos) >= capitulosTotales
                }
                onClick={() =>
                  setCapitulosLeidos(String(Number(capitulosLeidos) + 1))
                }
              >
                +
              </button>
            </div>

            <label htmlFor="volumenesLeidos">Volúmenes:</label>
            <div className={styles.controlEpisodios}>
              <input
                id="volumenesLeidos"
                type="number"
                min="0"
                max={volumenesTotales ?? undefined}
                step="1"
                value={volumenesLeidos}
                onChange={(event) => setVolumenesLeidos(event.target.value)}
              />
              <span>/ {volumenesTotales ?? "?"}</span>
              <button
                type="button"
                aria-label="Sumar un volumen leído"
                disabled={
                  volumenesTotales !== null &&
                  Number(volumenesLeidos) >= volumenesTotales
                }
                onClick={() =>
                  setVolumenesLeidos(String(Number(volumenesLeidos) + 1))
                }
              >
                +
              </button>
            </div>

            <button type="submit" disabled={guardando}>
              {guardando
                ? "Guardando..."
                : mangaEnLista
                  ? "Actualizar"
                  : "Guardar"}
            </button>
            {errorLista && <p role="alert">{errorLista}</p>}
            {mensajeLista && <p role="status">{mensajeLista}</p>}
          </form>
        </div>

        <div className={styles.informacion}>
          <h1>{manga.title?.romaji ?? "Manga sin título"}</h1>
          {manga.title?.english && <p>{manga.title.english}</p>}
          <p>
            <strong>Estado:</strong> {manga.status ?? "No disponible"}
          </p>
          <p>
            <strong>Capítulos:</strong> {manga.chapters ?? "No disponible"}
          </p>
          <p>
            <strong>Volúmenes:</strong> {manga.volumes ?? "No disponible"}
          </p>
          <p>
            <strong>Puntuación:</strong> {manga.averageScore ?? "No disponible"}
          </p>
          {manga.genres?.length > 0 && (
            <p>
              <strong>Géneros:</strong> {manga.genres.join(", ")}
            </p>
          )}
          {manga.description && (
            <p className={styles.descripcion}>
              {limpiarHTML(manga.description)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default MangaDetail;
