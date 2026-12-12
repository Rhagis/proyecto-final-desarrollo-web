import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import MiniCard from "../components/layout/MiniCard";
import { getAnimePage } from "../services/anime.api";
import { getMangaPage } from "../services/manga.api";
import styles from "./Search.module.css";

function Search() {
  //obtengo los parametros de busqueda
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "todo";
  const genre = searchParams.get("genre") || "";

  //aca guardo los resultados y controlo la busqueda
  const [animes, setAnimes] = useState([]);
  const [mangas, setMangas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  //estados para los controles del buscador
  const [textoBusqueda, setTextoBusqueda] = useState(search);
  const [tipoContenido, setTipoContenido] = useState(category);

  //estado para el filtro de genero
  const [generoSeleccionado, setGeneroSeleccionado] = useState(genre);

  //pagina actual
  const [paginaAnime, setPaginaAnime] = useState(1);
  const [paginaManga, setPaginaManga] = useState(1);

  //indica si hay mas paginas disponibles
  const [hayMasAnime, setHayMasAnime] = useState(false);
  const [hayMasManga, setHayMasManga] = useState(false);

  //sincronizo los controles cuando llegamos desde el navbar
  useEffect(() => {
    setTextoBusqueda(search);
    setTipoContenido(category);
    setGeneroSeleccionado(genre);
  }, [search, category, genre]);

  useEffect(() => {
    //para ignorar respuestas sde busquedas anteriores
    let cancelado = false;

    //no busco si no hay un termino de busqueda
    if (!search.trim() && category === "todo" && !genre) {
      setAnimes([]);
      setMangas([]);
      setHayMasAnime(false);
      setHayMasManga(false);
      return;
    }

    const buscarContenido = async () => {
      setLoading(true);
      setError("");

      try {
        //busco en la categoria elegida
        if (category === "anime") {
          const resultado = await getAnimePage({
            search: search.trim() || undefined,
            genre: genre || null,
            page: paginaAnime,
            perPage: 25,
          });

          if (cancelado) return;

          setAnimes(resultado.items);
          setMangas([]);
          setHayMasAnime(resultado.hasNextPage);
          setHayMasManga(false);
        } else if (category === "manga") {
          const resultado = await getMangaPage({
            search: search.trim() || undefined,
            genre: genre || null,
            page: paginaManga,
            perPage: 25,
          });

          if (cancelado) return;

          setMangas(resultado.items);
          setAnimes([]);
          setHayMasManga(resultado.hasNextPage);
          setHayMasAnime(false);
        } else {
          const [resultadoAnime, resultadoManga] = await Promise.all([
            getAnimePage({
              search: search.trim() || undefined,
              genre: genre || null,
              page: paginaAnime,
              perPage: 25,
            }),
            getMangaPage({
              search: search.trim() || undefined,
              genre: genre || null,
              page: paginaManga,
              perPage: 25,
            }),
          ]);

          if (cancelado) return;

          setAnimes(resultadoAnime.items);
          setMangas(resultadoManga.items);
          setHayMasAnime(resultadoAnime.hasNextPage);
          setHayMasManga(resultadoManga.hasNextPage);
        }
      } catch (error) {
        if (!cancelado) {
          console.error("Error al buscar la serie:", error);
          setError("Ocurrio un error la realizar la busqueda.");
        }
      } finally {
        if (!cancelado) {
          setLoading(false);
        }
      }
    };
    buscarContenido();

    return () => {
      cancelado = true;
    };
  }, [search, category, genre, paginaAnime, paginaManga]);

  //para reiniciar las paginas al cambiar busqueda o categoria
  useEffect(() => {
    setPaginaAnime(1);
    setPaginaManga(1);
  }, [search, category, genre]);

  //ejecuto la busqueda cuando se envia el formulario
  const manejarBusqueda = (event) => {
    event.preventDefault();

    const termino = textoBusqueda.trim();

    //evita busquedas sin texto ni filtros
    if (!termino && tipoContenido === "todo" && !generoSeleccionado) {
      return;
    }

    setPaginaAnime(1);
    setPaginaManga(1);

    setSearchParams((params) => {
      //guarda el texto solamente si existe
      if (termino) {
        params.set("search", termino);
      } else {
        params.delete("search");
      }

      params.set("category", tipoContenido);

      //guarda el genero seleccionado
      if (generoSeleccionado) {
        params.set("genre", generoSeleccionado);
      } else {
        params.delete("genre");
      }

      return params;
    });
  };

  return (
    <main className={styles.main}>
      <header className={styles.encabezado}>
        <h1 className={styles.titulo}>Resultados de búsqueda</h1>

        <p className={styles.busqueda}>
          Resultados para: <strong>{search}</strong>
        </p>
      </header>

      {/*formulario de busqueda*/}
      <form className={styles.formularioBusqueda} onSubmit={manejarBusqueda}>
        {/*campo de texto*/}
        <div className={styles.campoFormulario}>
          <label htmlFor="terminoBusqueda">Nombre de la obra</label>

          <input
            id="terminoBusqueda"
            type="search"
            placeholder="Buscar anime o manga..."
            value={textoBusqueda}
            onChange={(event) => setTextoBusqueda(event.target.value)}
          />
        </div>

        {/*selector de tipo de contenido*/}
        <div className={styles.campoFormulario}>
          <label htmlFor="tipoContenido">Tipo de contenido</label>

          <select
            id="tipoContenido"
            value={tipoContenido}
            onChange={(event) => setTipoContenido(event.target.value)}
          >
            <option value="todo">Todo</option>
            <option value="anime">Anime</option>
            <option value="manga">Manga</option>
          </select>
        </div>

        {/*selector de genero*/}
        <div className={styles.campoFormulario}>
          <label htmlFor="genero">Género</label>

          <select
            id="genero"
            value={generoSeleccionado}
            onChange={(event) => setGeneroSeleccionado(event.target.value)}
          >
            <option value="">Todos los géneros</option>
            <option value="Action">Acción</option>
            <option value="Adventure">Aventura</option>
            <option value="Comedy">Comedia</option>
            <option value="Drama">Drama</option>
            <option value="Fantasy">Fantasía</option>
            <option value="Horror">Terror</option>
            <option value="Mahou Shoujo">Chicas mágicas</option>
            <option value="Mecha">Mecha</option>
            <option value="Music">Música</option>
            <option value="Mystery">Misterio</option>
            <option value="Psychological">Psicológico</option>
            <option value="Romance">Romance</option>
            <option value="Sci-Fi">Ciencia ficción</option>
            <option value="Slice of Life">Recuentos de la vida</option>
            <option value="Sports">Deportes</option>
            <option value="Supernatural">Sobrenatural</option>
            <option value="Thriller">Suspenso</option>
          </select>
        </div>

        {/*boton para ejecutar la busqueda*/}
        <button
          type="submit"
          className={styles.botonBuscar}
          disabled={!textoBusqueda.trim() && tipoContenido === "todo" && !generoSeleccionado}
        >
          Buscar
        </button>
      </form>

      {loading && <p className={styles.mensaje}>Buscando...</p>}

      {error && <p className={styles.error}>{error}</p>}

      {!loading && !error && (
        <>
          {animes.length > 0 && (
            <section className={styles.seccion}>
              <h2 className={styles.subtitulo}>Animes</h2>

              <MiniCard animes={animes} tipoContenido="anime" limit={25} />

              {/*controles de paginacion de anime*/}
              <div className={styles.paginacion}>
                <button
                  onClick={() => setPaginaAnime((pagina) => pagina - 1)}
                  disabled={paginaAnime === 1 || loading}
                >
                  Anterior
                </button>

                <span>Página {paginaAnime}</span>

                <button
                  onClick={() => setPaginaAnime((pagina) => pagina + 1)}
                  disabled={!hayMasAnime || loading}
                >
                  Siguiente
                </button>
              </div>
            </section>
          )}

          {mangas.length > 0 && (
            <section className={styles.seccion}>
              <h2 className={styles.subtitulo}>Mangas</h2>
              <MiniCard animes={mangas} tipoContenido="manga" limit={25} />

              {/*controles de paginacion de manga*/}
              <div className={styles.paginacion}>
                <button
                  onClick={() => setPaginaManga((pagina) => pagina - 1)}
                  disabled={paginaManga === 1 || loading}
                >
                  Anterior
                </button>

                <span>Página {paginaManga}</span>

                <button
                  onClick={() => setPaginaManga((pagina) => pagina + 1)}
                  disabled={!hayMasManga || loading}
                >
                  Siguiente
                </button>
              </div>
            </section>
          )}

          {animes.length === 0 && mangas.length === 0 && (
            <p className={styles.mensaje}>No se encontraron resultados.</p>
          )}
        </>
      )}
    </main>
  );
}

export default Search;
