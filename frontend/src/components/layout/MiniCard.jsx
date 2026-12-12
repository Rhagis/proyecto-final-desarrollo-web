import { Link } from "react-router-dom";
import styles from "./MiniCard.module.css";

//recibo los animes desde el componente que los usa
function MiniCard({ animes = [], tipoContenido = "anime", limit = 5 }) {

    //si no hay datos
    if (animes.length === 0) return null;

    //defino la ruta segun en tipo de contenido
    const ruta = tipoContenido === "manga" ? "/manga" : "/anime"

    return (
        <section className={styles.minicard}>

            {/*genero la card por cada anime recibido*/}
            {animes.slice(0, limit).map((anime) => (
                <Link
                    className={styles.minicard_slide}
                    key={anime.id}
                    to={`${ruta}/${anime.id}`}
                    aria-label={`Ver detalles de ${anime.title?.romaji ?? tipoContenido}`}
                    style={{
                        backgroundImage: `url(${anime.coverImage?.large})`
                    }}
                >
                    <div className={styles.minicard_contenido}>
                        <div className={styles.minicard_encabezado}>
                            <h3 className={styles.minicard_nombre}>
                                {anime.title?.romaji}
                            </h3>

                            <p className={styles.minicard_valoracion}>
                                ⭐{anime.averageScore}
                            </p>
                        </div>
                    </div>
                </Link>
            ))}
        </section>
    );
}

export default MiniCard;