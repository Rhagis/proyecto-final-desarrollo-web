import { useEffect, useState } from "react";
import MiniCard from "../components/layout/MiniCard";
import styles from "./Home.module.css";
import {
  getMangaByGenre,
  getMangasEnPublicacion,
  getMangasMejorPuntuados,
} from "../services/manga.api";

//array de objetos con los generos que quiero mostrar, basicamente uso los 
//como en aniList,  y los vinculo como apareceran en la pagina en español
const genres = [
  { genre: "Fantasy", title: "Mangas de Fantasía" },
  { genre: "Action", title: "Mangas de Acción" },
  { genre: "Comedy", title: "Mangas de Comedia" },
  { genre: "Sci-Fi", title: "Mangas de Sci-Fi" },
  { genre: "Drama", title: "Mangas de Drama" },
  { genre: "Adventure", title: "Mangas de Aventura" },
  { genre: "Mystery", title: "Mangas de Misterio" },
  { genre: "Sports", title: "Mangas de Deportes" },
  { genre: "Romance", title: "Mangas de Romance" },
  { genre: "Slice of Life", title: "Mangas de Slice of Life" },
];

function BrowseManga() {
  //almaceno los mangas separados por seccion
  const [mangaPorSeccion, setMangaPorSeccion] = useState({});

  useEffect(() => {
    let active = true;
    
    //funcion encargada de obtener los mangas y guardarlos en el estado
    const cargarSeccion = async (key, title, obtenerManga) => {
      try {
        const mangas = await obtenerManga();
        if (active) {
          setMangaPorSeccion((actual) => ({ ...actual, [key]: mangas }));
        }
      } catch (error) {
        console.error(`Error al cargar "${title}":`, error);
      }
    };
    
    cargarSeccion(
      "publishing",
      "Mangas actualmente en publicación",
      getMangasEnPublicacion
    );
    cargarSeccion(
      "topRated",
      "Mangas mejor puntuados",
      getMangasMejorPuntuados
    );
    genres.forEach(({ genre, title }) => {
      cargarSeccion(genre, title, () => getMangaByGenre(genre));
    });

    return () => {
      active = false;
    };
  }, []);

  //esto contiene las 2 primeras secciones y con map(), incorpora todos los generos
  const secciones = [
    { key: "publishing", title: "Mangas actualmente en publicación" },
    { key: "topRated", title: "Mangas mejor puntuados" },
    ...genres.map(({ genre, title }) => ({ key: genre, title })),
  ];

  return (
    <main className={styles.main}>
      {secciones.map(({ key, title }) => (
        <section key={key}>
          <div className={styles.linea}>
            <p className={styles.titulo}>{title}</p>
          </div>
          <MiniCard animes={mangaPorSeccion[key] ?? []} tipoContenido="manga" />
        </section>
      ))}
    </main>
  );
}

export default BrowseManga;