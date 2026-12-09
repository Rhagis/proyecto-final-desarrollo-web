import styles from "./TablasListas.module.css";

function CardsAnime({ datos = [], onEditar}) {
    return (
        <div className={styles.cardsGrid}>
            {datos.map((anime, indice) => (
                <article className={styles.card} key={anime.animeid}>
                    {/*imagen*/}
                    <img 
                        src={anime.animeCoverImage} 
                        alt={`Portada de ${anime.animeTitle}`}
                        className={styles.cardCover}
                    />

                    <div className={styles.cardContent}>
                        <p className={styles.cardPosition}>N.º {indice + 1}</p>

                        <h3 className={styles.cardTitle}>
                            <a className={styles.workLink} href={`/anime/${anime.animeid}`}>
                                {anime.animeTitle?.length > 20
                                    ? `${anime.animeTitle.slice(0, 17)}...`
                                    : anime.animeTitle}
                            </a>
                        </h3>

                        <div className={styles.cardMetrics}>
                            <p className={styles.metricLabel}>Episodios</p>
                            <div className={styles.progress}>
                                <button className={styles.progressButton} type="button" aria-label="Reducir episodios vistos">
                                    -
                                </button>
                                <span>
                                    {anime.episodes ?? anime.episodiosVistos ?? 0} /{" "}
                                    {anime.episodiosTotales ?? "?"}
                                </span>
                                <button className={styles.progressButton} type="button" aria-label="Aumentar episodios vistos">
                                    +
                                </button>
                            </div>
                        </div>

                        <div className={styles.cardActions}>
                            <a
                                className={styles.editLink}
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    onEditar(anime);
                                }}
                            >
                                Editar
                            </a>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    )
}

export default CardsAnime;