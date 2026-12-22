"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import styles from "../../app/contratos/styles-contratos.module.css";
import BuscadorDemandasServicios from "./BuscadorDemandasServicios.jsx";
import BuscadorDemandasSeguros from "./BuscadorDemandasSeguros.jsx";
import LoadingLista from "../loadingLista.jsx";
import {
  NotificacionVisualizar,
  NotificacionEditar,
  NotificacionEliminar,
} from "../notificaciones/notificaciones-amarillas.jsx";

const CAMPOS_BUSQUEDA = [
  "razon_social",
  "tipo_contrato",
  "motivo_demanda",
  "estado_demanda",
  "fecha_emision",
  "fecha_registro",
];

const COLUMNAS = [
  { campo: "razon_social", titulo: "Entidad / Contrato" },
  { campo: "tipo_contrato", titulo: "Tipo" },
  { campo: "motivo_demanda", titulo: "Motivo de Demanda" },
  { campo: "estado_demanda", titulo: "Estado" },
  { campo: "fecha_emision", titulo: "Fecha de Emisión" },
];

const esDemandaServicioValida = (elemento) => {
  const tipo = Number(elemento?.id_tipo_contrato);
  return Number.isFinite(tipo) && tipo >= 1 && tipo <= 3;
};

const esDemandaSeguroValida = (elemento) => {
  const tipo = Number(elemento?.id_tipo_contrato);
  return Number.isFinite(tipo) && tipo >= 4 && tipo <= 6;
};

const obtenerValorColumna = (demanda, campo) => {
  if (campo === "fecha_emision") {
    return demanda?.fecha_emision ?? demanda?.fecha_registro ?? "—";
  }
  const valor = demanda?.[campo];
  return valor === null || valor === undefined || valor === "" ? "—" : valor;
};

const ESTILOS = {
  celda: {
    boxSizing: "border-box",
    maxWidth: "14rem",
    minWidth: "7rem",
    overflowWrap: "anywhere",
    wordBreak: "break-word",
    verticalAlign: "middle",
    padding: "0.75rem 0.85rem",
    transition: "background-color 0.15s ease",
  },
  pestana: (activa) => ({
    boxSizing: "border-box",
    flex: "1 1 7.5rem",
    minWidth: 0,
    maxWidth: "100%",
    minHeight: "2.85rem",
    padding: "0.6rem 0.9rem",
    fontSize: "clamp(0.92rem, 1.15vw, 1.05rem)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    outline: activa ? "2px solid #000000" : "none",
    outlineOffset: activa ? "1px" : "0px",
  }),
  botonAccion: ({ bg, color, disabled = false }) => ({
    boxSizing: "border-box",
    backgroundColor: bg,
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    minHeight: "2.85rem",
    margin: 0,
    padding: "0.6rem 0.85rem",
    color,
    fontWeight: 700,
    fontSize: "0.9rem",
    border: "none",
    borderRadius: "0.45rem",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.65 : 1,
    overflowWrap: "anywhere",
    transition: "opacity 0.15s ease, transform 0.1s ease",
  }),
  celdaAccion: {
    boxSizing: "border-box",
    backgroundColor: "transparent",
    padding: "0.45rem",
    borderBottom: "none",
    minWidth: "8.5rem",
    verticalAlign: "middle",
  },
  overlayModal: {
    position: "fixed",
    inset: 0,
    zIndex: 500,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    backdropFilter: "blur(2px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "1rem",
  },
  cajaModal: {
    backgroundColor: "#ffffff",
    color: "#111111",
    padding: "1.5rem",
    borderRadius: "0.65rem",
    maxWidth: "34rem",
    width: "100%",
    boxShadow: "0 20px 45px rgba(0, 0, 0, 0.35)",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  filaDetalle: {
    margin: 0,
    lineHeight: 1.45,
    overflowWrap: "anywhere",
  },
};

const ListadoDemandas = ({
  redireccionarNuevoContrato,
  buttonText = "Ampliar Sección",
  contenedorTabla,
  setListadoDeServicios,
  setListadoDeSeguros,
  loadingData,
  datosIniciales,
  isLoading,
  especialActivo,
  botones,
  eliminar,
  setTextosFiltrados,
  setEliminar,
  setVisualizar,
  setEditar,
  setWeaActiva,
  setWeaActivaEditar,
  setWeaActivaEliminar,
  visualizar,
  editar,
  textFiltrado = "",
  weaActiva,
  weaActivaEditar,
  weaActivaEliminar,
  vistaActiva,
  onCambiarVista,
}) => {
  const [demandaSeleccionada, setDemandaSeleccionada] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filaHover, setFilaHover] = useState(null);
  const [empresaHover, setEmpresaHover] = useState("");
  const [filtroTipo, setFiltroTipo] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);

  const [visualizarLocal, setVisualizarLocal] = useState(false);
  const [editarLocal, setEditarLocal] = useState([]);
  const [eliminarLocal, setEliminarLocal] = useState([]);
  const [weaActivaLocal, setWeaActivaLocal] = useState(false);
  const [weaActivaEditarLocal, setWeaActivaEditarLocal] = useState(false);
  const [weaActivaEliminarLocal, setWeaActivaEliminarLocal] = useState(false);

  const timerEliminarRef = useRef(null);
  const vistaActivaPreviaRef = useRef(vistaActiva);
  const seleccionManualRef = useRef(false);
  const loadingDataRef = useRef(loadingData);

  useEffect(() => {
    loadingDataRef.current = loadingData;
  }, [loadingData]);

  useEffect(() => {
    const cambioEnProp = vistaActivaPreviaRef.current !== vistaActiva;
    vistaActivaPreviaRef.current = vistaActiva;

    if (!cambioEnProp) return;

    if (seleccionManualRef.current) {
      seleccionManualRef.current = false;
      return;
    }

    if (vistaActiva === "servicios" || vistaActiva === "seguros") {
      setFiltroTipo(vistaActiva);
    } else if (vistaActiva === null || vistaActiva === "") {
      setFiltroTipo(null);
    }
  }, [vistaActiva]);

  const esServicios = filtroTipo === "servicios";
  const esSeguros = filtroTipo === "seguros";
  const esGeneral = !esServicios && !esSeguros;

  const esVistaGeneral = Boolean(
    contenedorTabla?.classList?.contains(styles.contenedorTablaGeneral),
  );
  const mostrarAcciones = !esVistaGeneral;

  const activarVisualizar = useCallback(
    (valor) => {
      const estado = Boolean(valor);
      setVisualizarLocal(estado);
      setVisualizar?.(estado);
    },
    [setVisualizar],
  );

  const activarEditar = useCallback(
    (lista) => {
      setEditarLocal(lista);
      setEditar?.(lista);
    },
    [setEditar],
  );

  const activarEliminar = useCallback(
    (lista) => {
      setEliminarLocal(lista);
      setEliminar?.(lista);
    },
    [setEliminar],
  );

  const salirHover = useCallback(() => {
    setFilaHover(null);
    setEmpresaHover("");
    setWeaActivaLocal(false);
    setWeaActivaEditarLocal(false);
    setWeaActivaEliminarLocal(false);
    setWeaActiva?.(false);
    setWeaActivaEditar?.(false);
    setWeaActivaEliminar?.(false);
  }, [setWeaActiva, setWeaActivaEditar, setWeaActivaEliminar]);

  const alternarPestana = useCallback(
    (objetivo) => {
      seleccionManualRef.current = true;
      salirHover();
      setTextosFiltrados?.("");

      const siguiente = filtroTipo === objetivo ? null : objetivo;
      setFiltroTipo(siguiente);

      if (siguiente === "servicios") {
        setListadoDeSeguros?.(false);
        setListadoDeServicios?.(true);
      } else if (siguiente === "seguros") {
        setListadoDeServicios?.(false);
        setListadoDeSeguros?.(true);
      } else {
        setListadoDeServicios?.(false);
        setListadoDeSeguros?.(false);
      }

      onCambiarVista?.(siguiente);
    },
    [
      filtroTipo,
      salirHover,
      setTextosFiltrados,
      setListadoDeSeguros,
      setListadoDeServicios,
      onCambiarVista,
    ],
  );

  useEffect(() => {
    return () => {
      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
    };
  }, []);

  const elementosFiltrados = useMemo(() => {
    const termino = (textFiltrado ?? "").trim().toLowerCase();

    const coincideTipo = (elemento) => {
      if (esSeguros) return esDemandaSeguroValida(elemento);
      if (esServicios) return esDemandaServicioValida(elemento);
      return (
        esDemandaServicioValida(elemento) || esDemandaSeguroValida(elemento)
      );
    };

    return (datosIniciales ?? [])
      .filter((elemento) => {
        if (!coincideTipo(elemento)) return false;
        if (!termino) return true;

        return CAMPOS_BUSQUEDA.some((campo) =>
          String(obtenerValorColumna(elemento, campo))
            .toLowerCase()
            .includes(termino),
        );
      })
      .reverse();
  }, [datosIniciales, textFiltrado, esServicios, esSeguros]);

  const hayFilas = elementosFiltrados.length > 0;

  useEffect(() => {
    salirHover();
  }, [isLoading, elementosFiltrados, salirHover]);

  const cerrarModal = useCallback(() => {
    setModalAbierto(false);
    setDemandaSeleccionada(null);
    activarVisualizar(false);
    activarEditar([]);
    salirHover();
  }, [activarVisualizar, activarEditar, salirHover]);

  useEffect(() => {
    const manejarTeclado = (event) => {
      if (event.key === "Escape" && modalAbierto) {
        cerrarModal();
        return;
      }

      if (event.key !== "Enter" || modalAbierto) return;
      const etiqueta = event.target?.tagName;
      if (
        etiqueta === "BUTTON" ||
        etiqueta === "TEXTAREA" ||
        etiqueta === "INPUT" ||
        etiqueta === "SELECT"
      ) {
        return;
      }
      loadingDataRef.current?.();
    };

    document.addEventListener("keyup", manejarTeclado);
    return () => document.removeEventListener("keyup", manejarTeclado);
  }, [modalAbierto, cerrarModal]);

  const obtenerDemanda = useCallback(
    async (id) => {
      const localMatch = (datosIniciales ?? []).find(
        (item) => Number(item.id_demanda) === Number(id),
      );

      try {
        const { data } = await axios.get(`/API/ctss_demandas/${id}`);
        if (Array.isArray(data)) {
          return data[0] ?? localMatch ?? null;
        }
        return data ?? localMatch ?? null;
      } catch {
        return localMatch ?? null;
      }
    },
    [datosIniciales],
  );

  const verDemanda = useCallback(
    async (id) => {
      salirHover();
      const demanda = await obtenerDemanda(id);
      if (!demanda) return;
      setDemandaSeleccionada(demanda);
      activarVisualizar(true);
      activarEditar([]);
      activarEliminar([]);
      setModalAbierto(true);
    },
    [
      salirHover,
      obtenerDemanda,
      activarVisualizar,
      activarEditar,
      activarEliminar,
    ],
  );

  const eliminarDemanda = useCallback(
    async (id) => {
      if (eliminandoId !== null) return;
      setEliminandoId(id);
      salirHover();

      const demanda = await obtenerDemanda(id);
      try {
        await axios.delete(`/API/ctss_demandas/${id}`);
      } catch (error) {
        console.error("Error al eliminar demanda en API:", error);
      } finally {
        setEliminandoId(null);
      }

      activarEliminar(demanda ? [demanda] : [{ id_demanda: id }]);
      activarVisualizar(false);
      activarEditar([]);
      setDemandaSeleccionada(null);
      setModalAbierto(false);

      setWeaActivaEliminarLocal(true);
      setWeaActivaLocal(false);
      setWeaActivaEditarLocal(false);
      setWeaActivaEliminar?.(true);
      setWeaActiva?.(false);
      setWeaActivaEditar?.(false);

      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
      timerEliminarRef.current = setTimeout(() => {
        activarEliminar([]);
        setWeaActivaEliminarLocal(false);
        setWeaActivaEliminar?.(false);
      }, 3000);

      loadingDataRef.current?.();
    },
    [
      eliminandoId,
      salirHover,
      obtenerDemanda,
      activarEliminar,
      activarVisualizar,
      activarEditar,
      setWeaActivaEliminar,
      setWeaActiva,
      setWeaActivaEditar,
    ],
  );

  const entrarFila = useCallback(
    (indice) => {
      if (isLoading || modalAbierto) return;
      const fila = elementosFiltrados[indice];
      if (!fila) return;

      setFilaHover(indice);
      setEmpresaHover(fila.razon_social ?? "");
      setWeaActivaLocal(true);
      setWeaActivaEditarLocal(false);
      setWeaActivaEliminarLocal(false);
      setWeaActiva?.(true);
      setWeaActivaEditar?.(false);
      setWeaActivaEliminar?.(false);
    },
    [
      isLoading,
      modalAbierto,
      elementosFiltrados,
      setWeaActiva,
      setWeaActivaEditar,
      setWeaActivaEliminar,
    ],
  );

  const entrarAccion = useCallback(
    (indice) => {
      if (isLoading || modalAbierto) return;
      const fila = elementosFiltrados[indice];
      if (!fila) return;

      setEmpresaHover(fila.razon_social ?? "");
      setWeaActivaEliminarLocal(true);
      setWeaActivaLocal(false);
      setWeaActivaEditarLocal(false);
      setWeaActivaEliminar?.(true);
      setWeaActiva?.(false);
      setWeaActivaEditar?.(false);
    },
    [
      isLoading,
      modalAbierto,
      elementosFiltrados,
      setWeaActivaEliminar,
      setWeaActiva,
      setWeaActivaEditar,
    ],
  );

  const tituloPrincipal = esGeneral
    ? "Demandas [General: Servicios y Seguros]"
    : esSeguros
      ? "Demandas de Seguros"
      : "Demandas de Servicios";

  const textoSinRegistros = esGeneral
    ? "Sin Registro de Demandas..."
    : esSeguros
      ? "Sin Registro de Demandas en Seguros..."
      : "Sin Registro de Demandas en Servicios...";

  const textoFiltroRecortado =
    textFiltrado.length > 24
      ? `${textFiltrado.substring(0, 24)}...`
      : textFiltrado;

  const activaVisualizar = Boolean(weaActiva || weaActivaLocal);
  const activaEditar = Boolean(weaActivaEditar || weaActivaEditarLocal);
  const activaEliminar = Boolean(
    weaActivaEliminar ||
    weaActivaEliminarLocal ||
    eliminarLocal.length > 0 ||
    eliminar?.length > 0,
  );
  const mostrarVisualizarModal = Boolean(
    modalAbierto && (visualizar ?? visualizarLocal) && demandaSeleccionada,
  );
  const mostrarEditarModal = Boolean(
    modalAbierto &&
    (editar?.length || editarLocal.length) &&
    demandaSeleccionada,
  );

  return (
    <>
      <NotificacionVisualizar
        weaActiva={activaVisualizar}
        index={empresaHover}
        especialActivo={especialActivo}
      />
      <NotificacionEditar
        weaActivaEditar={activaEditar}
        index={empresaHover}
        especialActivo={especialActivo}
      />
      <NotificacionEliminar
        weaActivaEliminar={activaEliminar}
        index={empresaHover}
        especialActivo={especialActivo}
      />

      {(mostrarVisualizarModal || mostrarEditarModal) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-demanda"
          style={ESTILOS.overlayModal}
          onClick={cerrarModal}
        >
          <div style={ESTILOS.cajaModal} onClick={(e) => e.stopPropagation()}>
            <h2
              id="titulo-modal-demanda"
              style={{ margin: 0, fontSize: "1.25rem" }}
            >
              {mostrarEditarModal ? "Editar" : "Detalle de"} Demanda #
              {demandaSeleccionada.id_demanda} —{" "}
              {demandaSeleccionada.razon_social}
            </h2>
            <p style={ESTILOS.filaDetalle}>
              <strong>Tipo:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "tipo_contrato")}
            </p>
            <p style={ESTILOS.filaDetalle}>
              <strong>Motivo:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "motivo_demanda")}
            </p>
            <p style={ESTILOS.filaDetalle}>
              <strong>Estado:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "estado_demanda")}
            </p>
            <p style={ESTILOS.filaDetalle}>
              <strong>Fecha de emisión:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "fecha_emision")}
            </p>
            <button
              type="button"
              style={ESTILOS.botonAccion({ bg: "#fde105", color: "#000000" })}
              onClick={cerrarModal}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      <section className={styles.contenedorGeneral}>
        <section className={styles.contenedorGeneralDos}>
          <section className={styles.contenedorInformacion}>
            <section className={styles.contenedorTitulo}>
              <h1 className={styles.tituloContratos}>{tituloPrincipal}</h1>
              {redireccionarNuevoContrato && (
                <button
                  type="button"
                  className={styles.boton}
                  onClick={() => {
                    salirHover();
                    redireccionarNuevoContrato();
                  }}
                  style={{
                    maxWidth: "min(100%, 18rem)",
                    minHeight: "3.25rem",
                  }}
                >
                  {buttonText}
                </button>
              )}
            </section>

            <section className={styles.contenedorActualizador}>
              <div
                style={{
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.55rem",
                  minWidth: 0,
                  maxWidth: "100%",
                }}
              >
                <p
                  style={{
                    margin: 0,
                    padding: 0,
                    fontSize: "0.92rem",
                    opacity: 0.9,
                    minWidth: 0,
                    maxWidth: "100%",
                    overflowWrap: "anywhere",
                  }}
                >
                  Recargue la lista presionando Enter.
                </p>
                <button
                  type="button"
                  className={styles.boton}
                  style={{
                    width: "100%",
                    maxWidth: "min(100%, 17.5rem)",
                    minHeight: "2.85rem",
                    fontSize: "clamp(0.92rem, 1.15vw, 1.05rem)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onClick={() => loadingDataRef.current?.()}
                >
                  Actualizar Lista de Demandas
                </button>
              </div>

              {mostrarAcciones && botones && (
                <div
                  role="tablist"
                  aria-label="Filtrar demandas por categoría"
                  style={{
                    boxSizing: "border-box",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.75rem 1rem",
                    minWidth: 0,
                    flex: "1 1 14rem",
                    maxWidth: "100%",
                  }}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={esServicios}
                    className={`${styles.boton} ${
                      esServicios ? styles.botonPestanaActiva : ""
                    }`}
                    style={ESTILOS.pestana(esServicios)}
                    onClick={() => alternarPestana("servicios")}
                  >
                    Servicios
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={esSeguros}
                    className={`${styles.boton} ${
                      esSeguros ? styles.botonPestanaActiva : ""
                    }`}
                    style={ESTILOS.pestana(esSeguros)}
                    onClick={() => alternarPestana("seguros")}
                  >
                    Seguros
                  </button>
                </div>
              )}

              {esSeguros ? (
                <BuscadorDemandasSeguros textosFiltrados={setTextosFiltrados} />
              ) : (
                <BuscadorDemandasServicios
                  textosFiltrados={setTextosFiltrados}
                />
              )}
            </section>

            {esVistaGeneral && (
              <p
                style={{
                  margin: "0.5rem 0 0 0",
                  padding: 0,
                  fontWeight: 600,
                  maxWidth: "100%",
                  minWidth: 0,
                  overflowWrap: "anywhere",
                }}
              >
                Registros Encontrados: {elementosFiltrados.length}
              </p>
            )}

            <div
              style={{
                boxSizing: "border-box",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
                overflowX: "auto",
                borderRadius: "0.5rem",
              }}
            >
              {isLoading && (
                <div
                  style={{
                    boxSizing: "border-box",
                    position: "absolute",
                    inset: 0,
                    zIndex: 20,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    width: "100%",
                    backgroundColor: "rgba(0, 0, 0, 0.78)",
                  }}
                >
                  <LoadingLista />
                </div>
              )}

              <table className={`tabla ${styles.tabla}`}>
                <thead className={styles.thead}>
                  <tr
                    className={styles.tr}
                    style={
                      hayFilas ? { backgroundColor: "#fde105" } : undefined
                    }
                  >
                    {COLUMNAS.map(({ campo, titulo }) => (
                      <th key={campo} className={styles.th}>
                        {titulo}
                      </th>
                    ))}
                    {mostrarAcciones && (
                      <th className={styles.th} colSpan="1">
                        Registros Encontrados: {elementosFiltrados.length}
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody className={`${styles.tbody} ${styles.cuerpoTabla}`}>
                  {hayFilas
                    ? elementosFiltrados.map((demanda, indice) => {
                        const estaEliminando =
                          Number(eliminandoId) === Number(demanda.id_demanda);

                        return (
                          <tr
                            className={styles.tr}
                            key={demanda.id_demanda}
                            style={{ cursor: "pointer" }}
                            onClick={() => verDemanda(demanda.id_demanda)}
                          >
                            {COLUMNAS.map(({ campo }) => (
                              <td
                                key={campo}
                                className={`${styles.td} ${styles.borderNoneTd}`}
                                onMouseEnter={() => entrarFila(indice)}
                                onMouseLeave={salirHover}
                                style={{
                                  ...ESTILOS.celda,
                                  backgroundColor:
                                    filaHover === indice
                                      ? "rgba(253, 225, 5, 0.16)"
                                      : "transparent",
                                }}
                              >
                                {obtenerValorColumna(demanda, campo)}
                              </td>
                            ))}

                            {mostrarAcciones && (
                              <td
                                className={`${styles.td} ${styles.borderNoneTd}`}
                                style={ESTILOS.celdaAccion}
                                onMouseEnter={() => entrarAccion(indice)}
                                onMouseLeave={salirHover}
                              >
                                <button
                                  type="button"
                                  disabled={estaEliminando}
                                  style={ESTILOS.botonAccion({
                                    bg: "#d92d20",
                                    color: "#ffffff",
                                    disabled: estaEliminando,
                                  })}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    eliminarDemanda(demanda.id_demanda);
                                  }}
                                >
                                  {estaEliminando
                                    ? "Eliminando..."
                                    : "Eliminar Demanda"}
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    : !isLoading && (
                        <tr>
                          <td
                            colSpan={
                              COLUMNAS.length + (mostrarAcciones ? 1 : 0)
                            }
                            style={{
                              textAlign: "center",
                              minHeight: "10rem",
                              padding: "1.5rem 1rem",
                              fontSize: "clamp(1.05rem, 1.8vw, 1.5rem)",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {textFiltrado
                              ? `Sin Resultados Para: "${textoFiltroRecortado}"`
                              : textoSinRegistros}
                          </td>
                        </tr>
                      )}
                </tbody>
              </table>
            </div>
          </section>
        </section>
      </section>
    </>
  );
};

export default ListadoDemandas;
