import styles from "./TablasListas.module.css";

function CardsManga({ datos = [], onEditar}) {
    return (
        <div className={styles.cardsGrid}>
            {datos.map((manga, indice) => (
                <article className={styles.card} key={manga.mangaid}>
                    {/*portada*/}
                    <img 
                        src={manga.mangaCoverImage}
                        alt={`Portada de ${manga.mangaTitle}`}
                        className={styles.cardCover}
                    />

                    <div className={styles.cardContent}>
                        <p className={styles.cardPosition}>N.º {indice + 1}</p>

                        <h3 className={styles.cardTitle}>
                            <a className={styles.workLink} href={`/manga/${manga.mangaid}`}>
                                {manga.mangaTitle?.length > 20
                                    ? `${manga.mangaTitle.slice(0, 17)}...`
                                    : manga.mangaTitle}
                            </a>
                        </h3>

                        <div className={styles.cardMetrics}>
                            <p className={styles.metricLabel}>Capítulos leídos</p>
                            <div className={styles.progress}>
                                <button className={styles.progressButton} type="button" aria-label="Reducir capítulos leídos">
                                    -
                                </button>
                                <span>
                                    {manga.episodes ?? manga.capitulosLeidos ?? 0} / {manga.capitulosTotales ?? "?"}
                                </span>
                                <button className={styles.progressButton} type="button" aria-label="Aumentar capítulos leídos">
                                    +
                                </button>
                            </div>
                        </div>

                        <div className={styles.cardMetrics}>
                            <p className={styles.metricLabel}>Volúmenes leídos</p>
                            <div className={styles.progress}>
                                <button className={styles.progressButton} type="button" aria-label="Reducir volúmenes leídos">
                                    -
                                </button>
                                <span>
                                    {manga.volumes ?? manga.volumenesLeidos ?? 0} / {manga.volumenesTotales ?? "?"}
                                </span>
                                <button className={styles.progressButton} type="button" aria-label="Aumentar volúmenes leídos">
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
                                    onEditar(manga);
                                }}
                            >
                                Editar
                            </a>
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}

export default CardsManga;