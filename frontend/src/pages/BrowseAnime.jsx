import { useEffect, useState } from "react";
import MiniCard from "../components/layout/MiniCard";
import styles from "./Home.module.css";
import { Link } from "react-router-dom";
import { animeCategories } from "../catalogCategories";
import { getAnimeCatalog } from "../services/anime.api";

function BrowseAnime() {
  const [animePorSeccion, setAnimePorSeccion] = useState({});

  /*useEffect(() => {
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
    animeCategories.forEach((category) => {
      cargarSeccion(category.slug, category.title, async () => {
        const page = await getAnimePage({
          page: 1,
          perPage: 5,
          sort: category.sort,
          genre: category.genre,
        });
        return page.items;
      });
    });

    return () => {
      active = false;
    };
  }, []);*/

  const secciones = [
    {
      key: "season",
      title: "Temporada actual de anime",
      to: "/anime/temporada-actual",
    },
    ...animeCategories.map(({ slug, title }) => ({
      key: slug,
      title,
      to: `/anime/categoria/${slug}`,
    })),
  ];

  useEffect(() => {
    let active = true;

    const cargarCatalogo = async () => {
        try {
            const catalogo = await getAnimeCatalog();

            if (active) {
                setAnimePorSeccion(catalogo);
            }
        } catch (error) {
            console.error("Error al cargar el catálogo:", error);
        }
    };

    cargarCatalogo();

    return () => {
        active = false;
    };
}, []);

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
          <MiniCard animes={animePorSeccion[key] ?? []} />
        </section>
      ))}
    </main>
  );
}

export default BrowseAnime;