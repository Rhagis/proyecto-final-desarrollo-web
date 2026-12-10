import styles from "./TablasListas.module.css"

function ConfirmarCompletadoModal({
    obra,
    tipoContenido,
    onConfirmar,
    onCancelar,
    procesando
}) {
    //obtengo el titulo de la obra
    const tituloObra = tipoContenido === "anime" ? obra?.animeTitle : obra?.mangaTitle;

    //no muestro el modal
    if (!obra) {
        return null;
    }

    return (
        <div className={styles.modalOverlay}>
            <div
                className={styles.modal}
                role = "dialog"
                aria-modal = "true"
                aria-labelledby="titulo-confirmacion"
            >
                <h2 className={styles.modalTitle} id="titulo-confirmacion">
                    ¿Marcar como completado?
                </h2>

                <p className={styles.modalWorkTitle}>
                    {tituloObra}
                </p>

                {/*botones confirmar-cancelar*/}
                <div className={styles.modalActions}>
                    <button
                        type="button"
                        className={styles.modalButton}
                        onClick={onCancelar}
                        disabled={procesando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className={`${styles.modalButton} ${styles.primaryButton}`}
                        onClick={onConfirmar}
                        disabled={procesando}
                    >
                        {procesando ? "Procesando..." : "Confirmar"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmarCompletadoModal;