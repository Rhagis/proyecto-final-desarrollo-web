import styles from "./CarruselImagenes.module.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "./Modal";
import AgregarAnimeModal from "./AgregarAnimeModal";
/*import axios from "axios";*/

function CarruselImagenes({ animes = [], isLoggedIn = false }) {
  /*const [animes, setAnimes] = useState([]);*/
  const [indiceActual, setIndiceActual] = useState(0);
  const [mostrarModalLista, setMostrarModalLista] = useState(false);
  /*const [animeConBanner, setAnimeConBanner] = useState([]);*/

  const animeActual = animes[indiceActual];

  const siguienteAnime = () => {
    console.log("Índice actual:", indiceActual);
    console.log("Cantidad de animes:", animes.length);
    if (animes.length === 0) return;

    setIndiceActual((actual) => (actual + 1) % animes.length);
  };

  const anteriorAnime = () => {
    console.log("Índice actual:", indiceActual);
    console.log("Cantidad de animes:", animes.length);
    if (animes.length === 0) return;
    setIndiceActual((actual) => (actual - 1 + animes.length) % animes.length);
  };

  //esto es para que cambien automaticamente las imagenes del carrusel
  useEffect(() => {
    if (animes.length === 0 || mostrarModalLista) return;

    const intervalo = setInterval(() => {
        setIndiceActual((actual) => (actual + 1) % animes.length);
    }, 5000);

    return () => clearInterval(intervalo);
  }, [animes, mostrarModalLista]);

  return (
    <section className={styles.carrusel}>
      <div
        className={styles.carrusel_slide}
        style={{ backgroundImage: animeActual?.bannerImage ? `url(${animeActual?.bannerImage})` : `url(${animeActual?.coverImage?.large})` }}
      >
        <div className={styles.carrusel_contenido}>
          <div className={styles.carrusel_encabezado}>
          
          <h3 className={styles.carrusel_nombre}>
            {animeActual?.title?.romaji}
          </h3>

          <p className={styles.carrusel_subtitulo}>
            Temporada: {animeActual?.season} {animeActual?.seasonYear}
          </p>
          <p className={styles.carrusel_subtitulo}>
            {animeActual?.genres?.join(", ")}
          </p>
          
          </div>
          <div className={styles.carrusel_acciones}>
            {animeActual && (
              <Link
                className="btn btn-primary"
                to={`/anime/${animeActual.id}`}
              >
                Ver ahora
              </Link>
            )}
            {isLoggedIn && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setMostrarModalLista(true)}
                disabled={!animeActual}
              >
                Agregar a lista
              </button>
            )}
          </div>
        </div>
        <button className={styles.carrusel_anterior} onClick={anteriorAnime}>
          ←
        </button>
        <button className={styles.carrusel_siguiete} onClick={siguienteAnime}>
          →
        </button>
      </div>

      <Modal
        isOpen={mostrarModalLista}
        onClose={() => setMostrarModalLista(false)}
        themeAware
      >
        <AgregarAnimeModal
          anime={animeActual}
          onClose={() => setMostrarModalLista(false)}
        />
      </Modal>
    </section>
  );
}

export default CarruselImagenes;
