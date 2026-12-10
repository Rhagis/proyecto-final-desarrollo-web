import { useEffect, useState } from "react";
import MiniCard from "../components/layout/MiniCard";
import styles from "./Home.module.css";
import { Link } from "react-router-dom";
import { mangaCategories } from "../catalogCategories";
import { getMangaCatalog } from "../services/manga.api";

function BrowseManga() {
  //almaceno los mangas separados por seccion
  const [mangaPorSeccion, setMangaPorSeccion] = useState({});

  /*useEffect(() => {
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
    
    mangaCategories.forEach((category) => {
      cargarSeccion(category.slug, category.title, async () => {
        const page = await getMangaPage({
          page: 1,
          perPage: 5,
          sort: category.sort,
          status: category.status,
          genre: category.genre,
        });
        return page.items;
      });
    });

    return () => {
      active = false;
    };
  }, []);*/


  useEffect(() => {
    let active = true;

    const cargarCatalogo = async () => {
        try {
            const catalogo = await getMangaCatalog();

            if (active) {
                setMangaPorSeccion(catalogo);
            }
        } catch (error) {
            console.error("Error al cargar el catálogo de mangas:", error);
        }
    };

    cargarCatalogo();

    return () => {
        active = false;
    };
}, []);
  //esto contiene las 2 primeras secciones y con map(), incorpora todos los generos
  const secciones = mangaCategories.map(({ slug, title }) => ({
    key: slug,
    title,
    to: `/manga/categoria/${slug}`,
  }));

  return (
    <main className={styles.main}>
      {secciones.map(({ key, title, to }) => (
        <section key={key}>
          <div className={styles.linea}>
            <p className={styles.titulo}>{title}</p>
            <Link className={styles.verTodo} to={to}>
              Ver todo
            </Link>
          </div>
          <MiniCard animes={mangaPorSeccion[key] ?? []} tipoContenido="manga" />
        </section>
      ))}
    </main>
  );
}

export default BrowseManga;