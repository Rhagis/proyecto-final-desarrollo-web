import styles from "./TablasListas.module.css";

function TablaManga({ datos = [], onEditar, onCambiarProgreso = () => {} }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>N.º</th>
            <th>Portada</th>
            <th>Título</th>
            <th>Capítulos</th>
            <th>Volúmenes</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {datos.map((manga, indice) => (
            <tr key={manga.mangaid}>
              {/*pos del manga en la lista*/}
              <td className={styles.indexCell}>{indice + 1}</td>

              {/*portada*/}
              <td>
                <img
                  src={manga.mangaCoverImage}
                  alt={`Portada de ${manga.mangaTitle}`}
                  className={styles.cover}
                />
              </td>

              {/*titulo*/}
              <td className={styles.titleCell}>
                <a className={styles.workLink} href={`/manga/${manga.mangaid}`}>
                  {manga.mangaTitle}
                </a>
              </td>

              {/*capitulos*/}
              <td className={styles.progressCell}>
                <div className={styles.progress}>
                  <button
                    className={styles.progressButton}
                    type="button"
                    aria-label="Reducir capítulos leídos"
                    onClick={() => onCambiarProgreso(manga, "episodes", -1)}
                  >
                    -
                  </button>

                  <span>
                    {manga.episodes ?? manga.capitulosLeidos ?? 0} /{" "}
                    {manga.capitulosTotales ?? "?"}
                  </span>

                  <button
                    className={styles.progressButton}
                    type="button"
                    aria-label="Aumentar capítulos leídos"
                    onClick={() => onCambiarProgreso(manga, "episodes", 1)}
                  >
                    +
                  </button>
                </div>
              </td>

              {/*volumenes*/}
              <td className={styles.progressCell}>
                <div className={styles.progress}>
                  <button
                    className={styles.progressButton}
                    type="button"
                    aria-label="Reducir volúmenes leídos"
                    onClick={() => onCambiarProgreso(manga, "volumes", -1)}
                  >
                    -
                  </button>

                  <span>
                    {manga.volumes ?? manga.volumenesLeidos ?? 0} /{" "}
                    {manga.volumenesTotales ?? "?"}
                  </span>

                  <button
                    className={styles.progressButton}
                    type="button"
                    aria-label="Aumentar volúmenes leídos"
                    onClick={() => onCambiarProgreso(manga, "volumes", 1)}
                  >
                    +
                  </button>
                </div>
              </td>

              {/*editar*/}
              <td className={styles.actionCell}>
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TablaManga;
