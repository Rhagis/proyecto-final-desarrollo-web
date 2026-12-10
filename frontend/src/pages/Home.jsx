import { useState, useEffect } from "react";
import CarruselImagenes from "../components/layout/CarruselImagenes";
import MiniCard from "../components/layout/MiniCard";
import { Link } from "react-router-dom";
import styles from "./Home.module.css";
/*
import { getCurrentSeason, getTopRatedAnime } from "../services/anime.api";
import { getMangasEnPublicacion, getMangasMejorPuntuados } from "../services/manga.api";*/
import {getHomeCatalog} from "../services/home.api";

import axios from "axios";

function Home() {

  //estados para almacenar los animes de cada categoria
  const [animestemporada, setAnimesTemporada] = useState([]);
  const [animesMejorPuntuados, setAnimesMejorPuntuados] = useState([]);
  //para guardar mangas en publicacion
  const [mangasEnPublicacion, setMangasEnPublicacion] = useState([]);
  //para guardar los mangas mejor puntuados
  const [mangasMejorPuntuados, setMangasMejorPuntuados] = useState([]);
  const [listaAnimes, setListaAnimes] = useState([]);
  const [banner, setBanner] = useState([]);

  /*useEffect(() => {
    //obtengo los animes de temporada
    const prueba = async () => {
          try {
           const response = await axios.get(
        "http://localhost:3000/anime",
        {
            params: {
                page: 1,
                perPage: 10,
                sort: "SCORE_DESC"
            }
        }
      );
      setListaAnimes(response.data.data.Page.media);
      console.log(response.data.data.Page.media);
      } catch (error) {
        console.error("Error al cargar los animes:", error);
      }
    };

    const cargarAnimes = async () => {
      try {
        const datos = await getCurrentSeason();
        setAnimesTemporada(datos);
      } catch (error) {
        console.error("Error al cargar los animes:", error);
      }
    };

    const cargarAnimesMejorPuntuados = async () => {
      try {
        const datos = await getTopRatedAnime();
        setAnimesMejorPuntuados(datos);
      } catch (error) {
        console.error("Error al cargar los animes mejor puntuados:", error);
      }
    };

    //obtengo los mangas en publicacion
    const cargarMangas = async () => {
      try {
        const datos = await getMangasEnPublicacion();
        setMangasEnPublicacion(datos)
      } catch (error) {
        console.error("Error al cargar los mangas:", error);
      } 
    };

    //obtengo los mangas mejor puntuados
    const cargarMangasMejorPuntuados = async () => {
      try {
        const datos = await getMangasMejorPuntuados();
        setMangasMejorPuntuados(datos);
      } catch (error) {
        console.error("Error al cargar los mangas mejor puntuados:", error);
      }
    };

    cargarAnimes();
    cargarAnimesMejorPuntuados();
    cargarMangas();
    cargarMangasMejorPuntuados();
    prueba();
  }, []);
*/useEffect(() => {
    let active = true;

    const cargarHome = async () => {
        try {
            const datos = await getHomeCatalog();

            if (active) {
                setAnimesTemporada(datos.animeSeason);
                setAnimesMejorPuntuados(datos.animeTopRated);
                setMangasEnPublicacion(datos.mangaReleasing);
                setMangasMejorPuntuados(datos.mangaTopRated);
                setBanner(datos.banner);
            }
        } catch (error) {
            console.error("Error al cargar Home:", error);
        }
    };

    cargarHome();

    return () => {
        active = false;
    };
}, []);

  return (
    <div>

      <main className={styles.main}>

        <CarruselImagenes animes={banner} />

        {/*primera fila, temporada actual*/}
        <div className={styles.linea}>
          <p className={styles.titulo}>Temporada actual de Anime</p>
          <Link className={styles.verTodo} to="/anime/temporada-actual">
            Ver todo
          </Link>
        </div>
        <MiniCard animes={animestemporada} />

        {/*segunda fila, animes mejor puntuados*/}
        <div className={styles.linea}>
          <p className={styles.titulo}>Animes mejor puntuados</p>
          <Link className={styles.verTodo} to="/anime/categoria/mejor-puntuados">
            Ver todo
          </Link>
        </div>
        <MiniCard animes={animesMejorPuntuados} />

        {/*tercera fila, mangas en publicacion*/}
        <div className={styles.linea}>
          <p className={styles.titulo}>Mangas actualmete en publicación</p>
          <Link className={styles.verTodo} to="/manga/categoria/en-publicacion">
            Ver todo
          </Link>
        </div>
        <MiniCard
          animes={mangasEnPublicacion}
          tipoContenido="manga"
        />

        {/*cuarta fila, mangas mejor puntuados*/}
        <div className={styles.linea}>
          <p className={styles.titulo}>Mangas mejor puntuados</p>
          <Link className={styles.verTodo} to="/manga/categoria/mejor-puntuados">
            Ver todo
          </Link>
        </div>
        <MiniCard
          animes={mangasMejorPuntuados}
          tipoContenido="manga"
        />

      </main>
    </div>
  );
}



export default Home;