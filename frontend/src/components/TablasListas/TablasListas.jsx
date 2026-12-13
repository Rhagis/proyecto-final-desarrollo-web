import axios from "axios";
import { useState, useEffect } from "react";
import EditarObraModal from "./EditarObraModal";
import TablaAnime from "./TablaAnime";
import TablaManga from "./Tablamanga";
import CardsAnime from "./CardsAnime";
import CardsManga from "./CardsManga";
import styles from "./TablasListas.module.css";
import {
  getAnimeList,
  getMangaList,
  moveAnimeToList,
  removeAnimeFromList,
  moveMangaToList,
  removeMangaFromList,
  updateAnimeProgress,
  updateMangaEpisodes,
  updateMangaVolumes,
} from "../../services/lists.api";
import ConfirmarCompletadoModal from "./ConfirmarCompletadoModal";
import { tieneGeneroBloqueado } from "../../utils/tieneGeneroBloqueado";

const preferenciasLista = {
  tipoContenido: "animanga-lista-tipo-contenido",
  modoVista: "animanga-lista-modo-vista",
};

const obtenerPreferencia = (clave, opciones, valorPredeterminado) => {
  const valorGuardado = localStorage.getItem(clave);
  return opciones.includes(valorGuardado) ? valorGuardado : valorPredeterminado;
};

function TablasListas({
  titulo,
  cargando = false,
  error = null,
  listaActual,
}) {
  //guardo el tipo de contenido elegido
  const [tipoContenido, setTipoContenido] = useState(() =>
    obtenerPreferencia(
      preferenciasLista.tipoContenido,
      ["anime", "manga"],
      "anime",
    ),
  );
  //guardo el formato de vista
  const [modoVista, setModoVista] = useState(() =>
    obtenerPreferencia(
      preferenciasLista.modoVista,
      ["tabla", "cards"],
      "tabla",
    ),
  );
  //guardo el texto del buscador
  const [busqueda, setBusqueda] = useState("");
  //guarda la forma de ordenar la lista
  const [ordenamiento, setOrdenamiento] = useState("titulo-asc");
  //guardo la que quiero editar
  const [obraSeleccionada, setObraSeleccionada] = useState(null);
  //controlo si el modal esta abiuerto o cerrado
  const [modalAbierto, setModalAbierto] = useState(false);
  //controlo si se esta realizando una operacion
  const [procesando, setProcesando] = useState(false);
  //guardo errores de operaciones
  const [errorOperacion, setErrorOperacion] = useState("");
  //guardo los errores al cargar las listas desde el back
  const [errorCarga, setErrorCarga] = useState("");
  //guardo una copia local de las series para actaulizar la lista
  const [datosLocales, setDatosLocales] = useState([]);
  //controlo la carga de las listas desde el backend
  const [cargandoLista, setCargandoLista] = useState(false);
  //guarda la serie que alcanzo el progreso maximo y espera confirmacion
  const [obraPendienteCompletar, setObraPendienteCompletar] = useState(null);


  //actualizo el progreso de una serie en el estado local
  const manejarCambioProgreso = async (obra, campo, cambio) => {
    //vemos si estamos con anime o manga
    const campoId = tipoContenido === "anime" ? "animeid" : "mangaid";

    //buscamos el campo q contiene el total, si esta disponible
    const campoTotal = {
      episodes:
        tipoContenido === "anime" ? "episodiosTotales" : "capitulosTotales",
      volumes: "volumenesTotales",
    }[campo];

    //guardo el progreso por alguna falla
    const progresoAnterior = Number(obra[campo]) || 0;

    //calculo el nuevo progreso
    let nuevoProgreso = Math.max(0, progresoAnterior + cambio);

    //obtengo el total solo si esta disponible
    const valorTotal = obra[campoTotal];
    const total = valorTotal == null ? null : Number(valorTotal);

    //si conozco un total valido, evito que el progreso lo supere
    if (Number.isFinite(total) && total > 0) {
      nuevoProgreso = Math.min(nuevoProgreso, total);
    }

    //si el valor no cambia, no actualizo el servidor
    if (nuevoProgreso === progresoAnterior) {
      return;
    }

    //actualizo el progreso en pantalla
    setDatosLocales((datosAnteriores) =>
      datosAnteriores.map((obraActual) =>
        obraActual[campoId] === obra[campoId]
          ? {...obraActual, [campo]: nuevoProgreso }
          : obraActual
      )
    );

    //guardo el progreso en el servidor
    try {
      setErrorOperacion("");

      //envio el progreso al endpoind que corresponde
      if (tipoContenido === "anime") {
        await updateAnimeProgress(obra, nuevoProgreso);
      } else if (campo === "episodes") {
        await updateMangaEpisodes(obra, nuevoProgreso);
      } else if (campo === "volumes") {
        await updateMangaVolumes(obra, nuevoProgreso);
      }
    } catch (error) {
      //si falla la peticion, restauro el progreso anterior
      setDatosLocales((datosAnteriores) =>
        datosAnteriores.map((obraActual) =>
          obraActual[campoId] === obra[campoId]
            ? { ...obraActual, [campo]: progresoAnterior }
            : obraActual
        )
      );

      //informo el error
      setErrorOperacion(
        error.message || "No se pudo actualizar el progreso."
      );

      return
    }

    //verifico si la serie alcanzo el total
    const animeCompletado =
      tipoContenido === "anime" &&
      campo === "episodes" &&
      total !== null &&
      Number.isFinite(total) &&
      total > 0 &&
      nuevoProgreso >= total;

    const mangaCompletado =
      tipoContenido === "manga" &&
      campo === "volumes" &&
      total !== null &&
      Number.isFinite(total) &&
      total > 0 &&
      nuevoProgreso >= total;

    //si no se completo o estoy en la lista completado, termino
    if (
      (!animeCompletado && !mangaCompletado) ||
      listaActualContenido === "completado"
    ) {
      return;
    }

    //preparo los datos de la serie que se movera a completado
    let obraParaCompletar;

    if (animeCompletado) {
      //conservo el progreso final
      obraParaCompletar = {
        ...obra,
        episodes: nuevoProgreso,
      };
    } else {
      //si conozco el total de cap, actualizao tambien ese progreso
      const capitulosTotales = obra.capitulosTotales;

      const capitulosFinales =
        capitulosTotales != null &&
        Number.isFinite(Number(capitulosTotales)) &&
        Number(capitulosTotales) > 0
          ? Number(capitulosTotales)
          :Number(obra.episodes ?? obra.capitulosLeidos ?? 0);
      
      //conservo los capitulos y volumenes finales
      obraParaCompletar = {
        ...obra,
        episodes: capitulosFinales,
        volumes: nuevoProgreso,
      };
    }

    //guardo la obra para mostar el modal de confirmacion
    setObraPendienteCompletar({
      obra: obraParaCompletar,
      tipoContenido,
    });
  };

  //confirmo el movimiento de la serie a la lista de completado
  const manejarConfirmarCompletado = async () => {
    //verifico que existe una serie pendiente
    if (!obraPendienteCompletar) return;

    try {
      setProcesando(true);
      setErrorOperacion("");

      const { obra, tipoContenido } = obraPendienteCompletar;

      //muevo la serie a la lista correspondiente
      if (tipoContenido === "anime") {
        await moveAnimeToList(obra, "completado");
      } else {
        await moveMangaToList(obra, "completado");
      }

      //busco el campo que tiene el id de la serie
      const campoId = tipoContenido === "anime" ? "animeid" : "mangaid";

      //quito la serie de la lista
      setDatosLocales((obrasActuales) =>
        obrasActuales.filter(
          (obraActual) => obraActual[campoId] !== obra[campoId]
        )
      );

      //cierro el modal
      setObraPendienteCompletar(null);
    } catch (error) {
      setErrorOperacion(
        `No se pudo mover la obra a Completado: ${error.message}`
      );
    } finally {
      setProcesando(false);
    }
  };

  //cancelo el movimiento y mantenggo el progreso
  const manejarCancelarCompletado = () => {
    setObraPendienteCompletar(null);
  }

  //obtengo la lista correspondiente al tipo de contenido
  const listaActualContenido =
    typeof listaActual === "object"
      ? listaActual[tipoContenido]
      : listaActual;


  //cargo la lista al cambiar el tipo de contenido o la liste elegida
  useEffect(() => {
    //evito actualizar los estados con respuestas de solicitudes anteriores
    let cancelado = false;

    const cargarLista = async () => {
      try {
        setCargandoLista(true);
        setErrorCarga("");

        //consulto el backend segun el tipo de contenido
        const respuesta =
          tipoContenido === "anime"
            ? await getAnimeList()
            : await getMangaList();
        
        //obtengo el nombre del array que necesito
        const listas = {
          anime: {
            completado: "animeCompletado",
            enProgreso: "animeEnProgreso",
            planToWatch: "animePlanToWatch",
            dropped: "animeDropped",
          },
          manga: {
            completado: "mangaCompletado",
            enProgreso: "mangaEnProgreso",
            planToRead: "mangaPlanToRead",
            dropped: "mangaDropped",
          },
        };

        const nombreLista = listas[tipoContenido]?.[listaActualContenido];

        //gusrdo las obras encontradas o un array vacio
        //if (!cancelado) {
        //  setDatosLocales(respuesta?.[nombreLista] ?? []);
        //}

        //obtengo las series guardadas en las listas seleccionadas
        const obras = respuesta?.[nombreLista] ?? [];

        //consulto los detalles de cada serie para recuperar los totales
        const obrasConTotales = (await Promise.all(
          obras.map(async (obra) => {
            try {
              //consulto el detalle segun el tipo de contenido
              const url =
                tipoContenido === "anime"
                  ? `http://localhost:3000/anime/${obra.animeid}`
                  : `http://localhost:3000/mangas/${obra.mangaid}`;
              
              const response = await axios.get(url);

              //extraigo los datos de AniList
              const detalle = response.data?.data?.Media;

              //si no se encuentra el detalle
              if (!detalle) return obra;
              if (tieneGeneroBloqueado(detalle.genres)) return null;

              //agrego los totales sin modificar los datos originales
              if (tipoContenido === "anime") {
                return {
                  ...obra,
                  episodiosTotales: detalle.episodes ?? null,
                };
              }

              return {
                ...obra,
                capitulosTotales: detalle.chapters ?? null,
                volumenesTotales: detalle.volumes ?? null,
              };
            } catch (error) {
              //si falla la consulta de una serie, conservo esa serie
              console.error("No se pudieron recuperar los totales:", error);
              return obra;
            }
          })
        )).filter(Boolean);

        //solo actualizo si la consulta sigue vigente
        if (!cancelado) {
          setDatosLocales(obrasConTotales);
        }

      } catch (error) {
        if (!cancelado) {
          setErrorCarga(error.message);
          setDatosLocales([]);
        }
      } finally {
        if (!cancelado) {
          setCargandoLista(false);
        }
      }
    };

    cargarLista();

    //cancelo la actualizacion si cambia el tipo o la lista
    return () => {
      cancelado = true;
    };
  }, [tipoContenido, listaActualContenido]);

  //abro el modal y guardo la obra que quiero editar
  const abrirModalEditar = (obra) => {
    setObraSeleccionada(obra);
    setModalAbierto(true);
  };

  //cierro el modal y limpio la obra seleccionada
  const cerrarModalEditar = () => {
    setModalAbierto(false);
    setObraSeleccionada(null);
  };

  //cambio serie de lista
  const manejarGuardar = async (obra, nuevaLista) => {
    //para evitar ejecutar una operacion con otra en curso
    if (procesando) return;

    setProcesando(true);
    setErrorOperacion("");

    try {
      //elijo la funcion segun tipo de contenido
      if (tipoContenido === "anime") {
        await moveAnimeToList(obra, nuevaLista);
      } else {
        await moveMangaToList(obra, nuevaLista);
      }

      //quito la serie de la lista que estamos viendo
      setDatosLocales((obrasActuales) =>
        obrasActuales.filter((item) =>
          tipoContenido === "anime"
            ? item.animeid !== obra.animeid
            : item.mangaid !== obra.mangaid
        )
      );

      cerrarModalEditar();
    } catch (error) {
      setErrorOperacion(error.message)
    } finally {
      setProcesando(false);
    }
  };

  //elimino serie de la lista
  const manejarEliminar = async (obra) => {
    if (procesando) return;

    //pido confirmacion antes de eliminar
    const confirmar = window.confirm(
      `¿Estas seguro que quieres eliminar "${tipoContenido === "anime" ? obra.animeTitle : obra.mangaTitle}" de tu lista?`
    );

    if (!confirmar) return;

    setProcesando(true);
    setErrorOperacion("");

    try {
      if (tipoContenido === "anime") {
        await removeAnimeFromList(obra, listaActualContenido);
      } else {
        await removeMangaFromList(obra, listaActualContenido);
      }

      //quito la serie eliminada de la vista
      setDatosLocales((obrasActuales) =>
        obrasActuales.filter((item) =>
          tipoContenido === "anime"
            ? item.animeid !== obra.animeid
            : item.mangaid !== obra.mangaid
        )
      );

      cerrarModalEditar();
    } catch (error) {
      setErrorOperacion(error.message);
    } finally {
      setProcesando(false);
    }
  };

  //filtro las cosas segun tipo contenido y texto buscado
  const datosFiltrados = datosLocales.filter((obra) => {
    //elijo el campo que tiene el titulo
    const tituloObra =
      tipoContenido === "anime" ? obra.animeTitle : obra.mangaTitle;

    //comparo el titulo con el texto ingresado
    return tituloObra?.toLowerCase().includes(busqueda.toLowerCase());
  });

  //odeno sin modificar el array original
  const datosOrdenados = [...datosFiltrados].sort((a, b) => {
    //obtengo el titulo segun el tipo de contenido elegido
    const tituloA = tipoContenido === "anime" ? a.animeTitle : a.mangaTitle;

    const tituloB = tipoContenido === "anime" ? b.animeTitle : b.mangaTitle;

    //comparo titulos ignorando mayus y minus
    const comparacion = (tituloA || "").localeCompare(tituloB || "", "es", {
      sensitivity: "base",
    });

    //invierte el resultado cuando es Z-A
    return ordenamiento === "titulo-desc" ? -comparacion : comparacion;
  });

  //aca es cuando obtenermos los datos del servidor
  if (cargando || cargandoLista) {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>{titulo}</h1>
        <p className={styles.status}>Cargando listas...</p>
      </section>
    );
  }
  //por si ocurre un error al obtener datos
  if (error || errorCarga) {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>{titulo}</h1>
        <p className={styles.error} role="alert">{error || errorCarga}</p>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{titulo}</h1>
      </header>
      {errorOperacion && <p className={styles.error} role="alert">{errorOperacion}</p>}

      <div className={styles.toolbar}>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Contenido</span>
          <div className={styles.segmentGroup} role="group" aria-label="Tipo de contenido">
            <button
              type="button"
              className={`${styles.segmentButton} ${tipoContenido === "anime" ? styles.selected : ""}`}
              aria-pressed={tipoContenido === "anime"}
              onClick={() => {
                setTipoContenido("anime");
                localStorage.setItem(
                  preferenciasLista.tipoContenido,
                  "anime",
                );
              }}
            >
              Anime
            </button>

            <button
              type="button"
              className={`${styles.segmentButton} ${tipoContenido === "manga" ? styles.selected : ""}`}
              aria-pressed={tipoContenido === "manga"}
              onClick={() => {
                setTipoContenido("manga");
                localStorage.setItem(
                  preferenciasLista.tipoContenido,
                  "manga",
                );
              }}
            >
              Manga
            </button>
          </div>
        </div>

        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Vista</span>
          <div className={styles.segmentGroup} role="group" aria-label="Formato de vista">
            <button
              type="button"
              className={`${styles.segmentButton} ${modoVista === "tabla" ? styles.selected : ""}`}
              aria-pressed={modoVista === "tabla"}
              onClick={() => {
                setModoVista("tabla");
                localStorage.setItem(preferenciasLista.modoVista, "tabla");
              }}
            >
              Tabla
            </button>

            <button
              type="button"
              className={`${styles.segmentButton} ${modoVista === "cards" ? styles.selected : ""}`}
              aria-pressed={modoVista === "cards"}
              onClick={() => {
                setModoVista("cards");
                localStorage.setItem(preferenciasLista.modoVista, "cards");
              }}
            >
              Cards
            </button>
          </div>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.controlLabel} htmlFor="buscarObra">Buscar</label>
          <input
            id="buscarObra"
            type="text"
            placeholder={`Buscar ${tipoContenido === "anime" ? "anime" : "manga"}...`}
            className={styles.input}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.controlLabel} htmlFor="ordenamiento">Ordenar por</label>
          <select
            id="ordenamiento"
            className={styles.select}
            value={ordenamiento}
            onChange={(e) => setOrdenamiento(e.target.value)}
          >
            <option value="titulo-asc">Título (A-Z)</option>
            <option value="titulo-desc">Título (Z-A)</option>
          </select>
        </div>
      </div>

      <section className={styles.listSection}>
        <div className={styles.listHeader}>
          <h2 className={styles.listTitle}>{tipoContenido === "anime" ? "Animes" : "Mangas"}</h2>
          <p className={styles.count}>Elementos encontrados: {datosOrdenados.length}</p>
        </div>

        {/*vemos en formato tabla*/}
        {modoVista === "tabla" && tipoContenido === "anime" && (
          <TablaAnime
            datos={datosOrdenados}
            onEditar={abrirModalEditar}
            onCambiarProgreso={manejarCambioProgreso}
          />
        )}

        {modoVista === "tabla" && tipoContenido === "manga" && (
          <TablaManga
            datos={datosOrdenados}
            onEditar={abrirModalEditar}
            onCambiarProgreso={manejarCambioProgreso} 
          />
        )}

        {/*vemos en formato cards*/}
        {modoVista === "cards" && tipoContenido === "anime" && (
          <CardsAnime 
            datos={datosOrdenados}
            onEditar={abrirModalEditar}
            onCambiarProgreso={manejarCambioProgreso}
          />
        )}

        {modoVista === "cards" && tipoContenido === "manga" && (
          <CardsManga 
            datos={datosOrdenados}
            onEditar={abrirModalEditar}
            onCambiarProgreso={manejarCambioProgreso}
          />
        )}

        {/*Mensaje cuando no hay elementos*/}
        {datosFiltrados.length === 0 && (
          <p className={styles.emptyState}>
            {busqueda
              ? "No se encontraron obras que coincidan con la búsqueda."
              : `Todavía no hay ${tipoContenido === "anime" ? "animes" : "mangas"} en la lista.`}
          </p>
        )}
      </section>

      {/*muestra el modal*/}
      {modalAbierto && obraSeleccionada && (
        <EditarObraModal
          key={`${tipoContenido}-${obraSeleccionada.animeid ?? obraSeleccionada.mangaid}`}
          obra={obraSeleccionada}
          tipoContenido={tipoContenido}
          listaActual={listaActualContenido}
          onClose={cerrarModalEditar}
          onGuardar={manejarGuardar}
          onEliminar={manejarEliminar}
          procesando={procesando}
        />

        
      )}
      <ConfirmarCompletadoModal 
        obra={obraPendienteCompletar?.obra}
        tipoContenido={obraPendienteCompletar?.tipoContenido}
        onConfirmar={manejarConfirmarCompletado}
        onCancelar={manejarCancelarCompletado}
        procesando={procesando}
      />
    </section>
  );
}

export default TablasListas;
