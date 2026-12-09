import { useEffect, useState } from "react";
import MiniCard from "../components/layout/MiniCard";
import styles from "./Home.module.css";
import {
  getAnimeByGenre,
  getCurrentSeason,
  getTopRatedAnime,
} from "../services/anime.api";

const genres = [
  { genre: "Fantasy", title: "Animes de Fantasia" },
  { genre: "Action", title: "Animes de Acción" },
  { genre: "Comedy", title: "Animes de Comedia" },
  { genre: "Sci-Fi", title: "Animes de Sci-Fi" },
  { genre: "Drama", title: "Animes de Drama" },
  { genre: "Adventure", title: "Animes de Aventura" },
  { genre: "Mystery", title: "Animes de Misterio" },
  { genre: "Sports", title: "Animes de Deportes" },
  { genre: "Romance", title: "Animes de Romance" },
  { genre: "Slice of Life", title: "Animes de Slice of Life" },
];

function BrowseAnime() {
  const [animePorSeccion, setAnimePorSeccion] = useState({});

  useEffect(() => {
    let active = true;

    const cargarSeccion = async (key, title, obtenerAnime) => {
      try {
        const animes = await obtenerAnime();
        if (active) {
          setAnimePorSeccion((actual) => ({ ...actual, [key]: animes }));
        }
      } catch (error) {
        console.error(`Error al cargar "${title}":`, error);
      }
    };

    cargarSeccion("season", "Temporada actual de anime", getCurrentSeason);
    cargarSeccion("topRated", "Animes mejor puntuados", getTopRatedAnime);
    genres.forEach(({ genre, title }) => {
      cargarSeccion(genre, title, () => getAnimeByGenre(genre));
    });

    return () => {
      active = false;
    };
  }, []);

  const secciones = [
    { key: "season", title: "Temporada actual de anime" },
    { key: "topRated", title: "Animes mejor puntuados" },
    ...genres.map(({ genre, title }) => ({ key: genre, title })),
  ];

  return (
    <main className={styles.main}>
      {secciones.map(({ key, title }) => (
        <section key={key}>
          <div className={styles.linea}>
            <p className={styles.titulo}>{title}</p>
          </div>
          <MiniCard animes={animePorSeccion[key] ?? []} />
        </section>
      ))}
    </main>
  );
}

export default BrowseAnime;