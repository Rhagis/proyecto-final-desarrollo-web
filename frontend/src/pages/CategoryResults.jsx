import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import MiniCard from "../components/layout/MiniCard";
import { animeCategories, mangaCategories } from "../catalogCategories";
import { getAnimePage } from "../services/anime.api";
import { getMangaPage } from "../services/manga.api";
import styles from "./CategoryResults.module.css";

const cardsPorPagina = 25;

function CategoryResults({ tipoContenido }) {
  const { categoria: slugCategoria } = useParams();
  const [pagina, setPagina] = useState(1);
  const [animes, setAnimes] = useState([]);
  const [haySiguientePagina, setHaySiguientePagina] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const categorias =
    tipoContenido === "anime" ? animeCategories : mangaCategories;
  const categoria = categorias.find(({ slug }) => slug === slugCategoria);

  useEffect(() => {
    setPagina(1);
  }, [tipoContenido, slugCategoria]);

  useEffect(() => {
    let active = true;

    if (!categoria) {
      setAnimes([]);
      setHaySiguientePagina(false);
      setError("No se encontró esta categoría.");
      setCargando(false);
      return () => {
        active = false;
      };
    }

    setCargando(true);
    setError("");
    setAnimes([]);
    setHaySiguientePagina(false);

    const cargarPagina = async () => {
      try {
        const filtros = {
          page: pagina,
          perPage: cardsPorPagina,
          sort: categoria.sort,
          genre: categoria.genre,
          status: categoria.status,
        };
        const resultado =
          tipoContenido === "anime"
            ? await getAnimePage(filtros)
            : await getMangaPage(filtros);

        if (active) {
          setAnimes(resultado.items);
          setHaySiguientePagina(resultado.hasNextPage);
        }
      } catch (error) {
        console.error(
          `Error al cargar la categoría "${slugCategoria}":`,
          error,
        );
        if (active) {
          setError("No se pudo cargar esta categoría.");
        }
      } finally {
        if (active) setCargando(false);
      }
    };

    cargarPagina();

    return () => {
      active = false;
    };
  }, [categoria, pagina, slugCategoria, tipoContenido]);

  const rutaCatalogo = `/${tipoContenido}`;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link className={styles.backLink} to={rutaCatalogo}>
            Volver a {tipoContenido === "anime" ? "Anime" : "Manga"}
          </Link>
          <h1 className={styles.title}>
            {categoria?.title ?? "Categoría no encontrada"}
          </h1>
        </div>
      </header>

      {cargando && (
        <p className={styles.status} role="status">
          Cargando cards...
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {!cargando && !error && animes.length === 0 && (
        <p className={styles.status}>
          No hay obras disponibles en esta categoría.
        </p>
      )}
      {!cargando && !error && animes.length > 0 && (
        <MiniCard
          animes={animes}
          tipoContenido={tipoContenido}
          limit={cardsPorPagina}
        />
      )}

      {categoria && (
        <nav
          className={styles.pagination}
          aria-label="Paginación de categorías"
        >
          <button
            className={styles.pageButton}
            type="button"
            disabled={pagina === 1 || cargando}
            onClick={() => setPagina((actual) => Math.max(1, actual - 1))}
          >
            ← Anteriores
          </button>
          <span className={styles.pageNumber}>Página {pagina}</span>
          <button
            className={styles.pageButton}
            type="button"
            disabled={!haySiguientePagina || cargando}
            onClick={() => setPagina((actual) => actual + 1)}
          >
            Siguientes →
          </button>
        </nav>
      )}
    </main>
  );
}

export default CategoryResults;
