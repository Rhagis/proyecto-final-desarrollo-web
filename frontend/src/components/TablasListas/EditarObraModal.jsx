import { useState } from "react";
import styles from "./TablasListas.module.css";

function EditarObraModal({
  obra,
  tipoContenido,
  listaActual,
  onClose,
  onGuardar,
  onEliminar,
  procesando,
}) {
  //guardo la lista que el usuario selecciona en el modal
  const [nuevaLista, setNuevaLista] = useState(listaActual);

  //obtengo el titulo de la obra segun sea anime o manga
  const tituloObra =
    tipoContenido === "anime" ? obra.animeTitle : obra.mangaTitle;

  //defino listas disponibles segun tipo de contenido
  const opcionesListas =
    tipoContenido === "anime"
      ? [
          { valor: "enProgreso", nombre: "Viendo" },
          { valor: "completado", nombre: "Completadas" },
          { valor: "planToWatch", nombre: "Planeo ver" },
          { valor: "dropped", nombre: "Abandonadas" },
        ]
      : [
          { valor: "enProgreso", nombre: "Viendo" },
          { valor: "completado", nombre: "Completadas" },
          { valor: "planToRead", nombre: "Planeo leer" },
          { valor: "dropped", nombre: "Abandonadas" },
        ];

  //evito que se guarde una seleccion si no hubo cambios
  const manejarGuardar = () => {
    if (nuevaLista !== listaActual) {
      onGuardar(obra, nuevaLista);
    }
  };

  //evito renderizar el modal si no se recibio una obra
  if (!obra) {
    return null;
  }

  return (
    <div className={styles.modalOverlay}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal"
      >
        <h2 className={styles.modalTitle} id="titulo-modal">Editar obra</h2>

        <p className={styles.modalWorkTitle}>{tituloObra}</p>

        {/*selector de la lista de destino*/}
        <div className={styles.modalField}>
          <label className={styles.controlLabel} htmlFor="nuevaLista">Seleccionar lista:</label>

          <select
            id="nuevaLista"
            className={styles.select}
            value={nuevaLista}
            onChange={(e) => setNuevaLista(e.target.value)}
            disabled={procesando}
          >
            {opcionesListas.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.nombre}
              </option>
            ))}
          </select>
        </div>

        {/*botones para cancelar o guardar cambios*/}
        <div className={styles.modalActions}>
          <button 
            type="button" 
            className={styles.modalButton}
            onClick={onClose}
            disabled={procesando}
          >
            Cancelar
          </button>

          <button
            type="button"
            className={`${styles.modalButton} ${styles.primaryButton}`}
            onClick={manejarGuardar}
            disabled={procesando || nuevaLista === listaActual}
          >
            {procesando ? "Guardando..." : "Guardar"}
          </button>
        </div>

        {/*para eliminar obra de la lista*/}
        <div>
          <button 
            type="button" 
            className={`${styles.modalButton} ${styles.dangerButton}`}
            onClick={() => onEliminar(obra)}
            disabled={procesando}
          >
            {procesando ? "Procesando..." : "Eliminar de la lista"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditarObraModal;
