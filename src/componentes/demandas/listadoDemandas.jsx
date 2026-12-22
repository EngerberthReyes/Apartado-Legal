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
    return demanda?.fecha_emision ?? demanda?.fecha_registro ?? "";
  }
  return demanda?.[campo] ?? "";
};

const estiloCelda = {
  boxSizing: "border-box",
  maxWidth: "12rem",
  minWidth: 0,
  overflowWrap: "anywhere",
  wordBreak: "break-word",
};

const estiloBotonPestana = () => ({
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
});

const estiloBotonAccion = (color, texto) => ({
  boxSizing: "border-box",
  backgroundColor: color,
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  minHeight: "3.25rem",
  margin: 0,
  padding: "0.7rem 0.9rem",
  color: texto,
  fontWeight: 700,
  border: "none",
  borderRadius: "0.45rem",
  cursor: "pointer",
  overflowWrap: "anywhere",
});

const estiloCeldaAccion = (color) => ({
  boxSizing: "border-box",
  backgroundColor: color,
  padding: "0.35rem",
  borderBottom: "none",
  minWidth: 0,
});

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

  const [visualizarLocal, setVisualizarLocal] = useState(false);
  const [editarLocal, setEditarLocal] = useState([]);
  const [eliminarLocal, setEliminarLocal] = useState([]);
  const [weaActivaLocal, setWeaActivaLocal] = useState(false);
  const [weaActivaEditarLocal, setWeaActivaEditarLocal] = useState(false);
  const [weaActivaEliminarLocal, setWeaActivaEliminarLocal] = useState(false);

  const timerEliminarRef = useRef(null);
  const vistaActivaPreviaRef = useRef(vistaActiva);
  const seleccionManualRef = useRef(false);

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
    contenedorTabla?.classList.contains(styles.contenedorTablaGeneral),
  );
  const mostrarAcciones = !esVistaGeneral;

  const activarVisualizar = useCallback(
    (valor) => {
      setVisualizarLocal(Boolean(valor));
      setVisualizar?.(Boolean(valor));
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
      if (esSeguros) {
        return esDemandaSeguroValida(elemento);
      }
      if (esServicios) {
        return esDemandaServicioValida(elemento);
      }
      return (
        esDemandaServicioValida(elemento) || esDemandaSeguroValida(elemento)
      );
    };

    return (datosIniciales ?? [])
      .filter((elemento) => {
        if (!coincideTipo(elemento)) {
          return false;
        }

        if (!termino) {
          return true;
        }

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

  const loadingDataRef = useRef(loadingData);
  useEffect(() => {
    loadingDataRef.current = loadingData;
  });

  useEffect(() => {
    const teclaPresionada = (event) => {
      if (event.key !== "Enter" || modalAbierto) return;
      const etiqueta = event.target?.tagName;
      if (etiqueta === "BUTTON" || etiqueta === "TEXTAREA") return;
      loadingDataRef.current?.();
    };

    document.body.addEventListener("keyup", teclaPresionada);
    return () => document.body.removeEventListener("keyup", teclaPresionada);
  }, [modalAbierto]);

  const cerrarModal = useCallback(() => {
    setModalAbierto(false);
    setDemandaSeleccionada(null);
    activarVisualizar(false);
    activarEditar([]);
    salirHover();
  }, [activarVisualizar, activarEditar, salirHover]);

  const obtenerDemanda = async (id) => {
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
  };

  const verDemanda = async (id) => {
    salirHover();
    const demanda = await obtenerDemanda(id);
    if (!demanda) return;
    setDemandaSeleccionada(demanda);
    activarVisualizar(true);
    activarEditar([]);
    activarEliminar([]);
    setModalAbierto(true);
  };

  const eliminarDemanda = async (id) => {
    salirHover();
    const demanda = await obtenerDemanda(id);
    try {
      await axios.delete(`/API/ctss_demandas/${id}`);
    } catch (error) {
      console.error("Error al eliminar demanda en API:", error);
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

    loadingData?.();
  };

  const entrarFila = (indice) => {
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
  };

  const entrarAccion = (indice) => {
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
  };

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

  const mensajeVacio = textFiltrado ? (
    <p
      style={{
        margin: 0,
        padding: "1rem",
        fontSize: "clamp(1.1rem, 2vw, 1.75rem)",
        overflowWrap: "anywhere",
      }}
    >
      Sin Resultados Para: &quot;
      {textFiltrado.length > 16
        ? `${textFiltrado.substring(0, 16)}...`
        : textFiltrado}
      &quot;
    </p>
  ) : (
    <p
      style={{
        margin: 0,
        padding: "1rem",
        fontSize: "clamp(1.1rem, 2vw, 1.75rem)",
        overflowWrap: "anywhere",
      }}
    >
      {textoSinRegistros}
    </p>
  );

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
        <section
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 500,
            backgroundColor: "rgba(0, 0, 0, 0.65)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "1rem",
          }}
          onClick={cerrarModal}
        >
          <section
            style={{
              backgroundColor: "#ffffff",
              color: "#000000",
              padding: "1.5rem",
              borderRadius: "0.5rem",
              maxWidth: "32rem",
              width: "100%",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginTop: 0 }}>
              {mostrarEditarModal ? "Editar" : "Detalle de"} Demanda #
              {demandaSeleccionada.id_demanda} —{" "}
              {demandaSeleccionada.razon_social}
            </h2>
            <p>
              <strong>Tipo:</strong> {demandaSeleccionada.tipo_contrato}
            </p>
            <p>
              <strong>Motivo:</strong> {demandaSeleccionada.motivo_demanda}
            </p>
            <p>
              <strong>Estado:</strong> {demandaSeleccionada.estado_demanda}
            </p>
            <p>
              <strong>Fecha de emisión:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "fecha_emision")}
            </p>
            <button
              type="button"
              style={estiloBotonAccion("#fde105", "#000000")}
              onClick={cerrarModal}
            >
              Cerrar
            </button>
          </section>
        </section>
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
              <section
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
                    minWidth: 0,
                    maxWidth: "100%",
                    overflowWrap: "anywhere",
                  }}
                >
                  Recargue la Lista Presionando Enter.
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
                  onClick={loadingData}
                >
                  Actualizar Lista de Demandas
                </button>
              </section>

              {mostrarAcciones && botones && (
                <section
                  style={{
                    boxSizing: "border-box",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.75rem 1rem",
                    minWidth: 0,
                    width: "20%",
                    maxWidth: "100%",
                  }}
                >
                  <button
                    type="button"
                    className={`${styles.boton} ${
                      esServicios ? styles.botonPestanaActiva : ""
                    }`}
                    style={estiloBotonPestana()}
                    onClick={() => alternarPestana("servicios")}
                  >
                    Servicios
                  </button>
                  <button
                    type="button"
                    className={`${styles.boton} ${
                      esSeguros ? styles.botonPestanaActiva : ""
                    }`}
                    style={estiloBotonPestana()}
                    onClick={() => alternarPestana("seguros")}
                  >
                    Seguros
                  </button>
                </section>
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
                  maxWidth: "100%",
                  minWidth: 0,
                  overflowWrap: "anywhere",
                }}
              >
                Registros Encontrados: {elementosFiltrados.length}
              </p>
            )}

            <section
              style={{
                boxSizing: "border-box",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                maxWidth: "100%",
                minWidth: 0,
              }}
            >
              {isLoading && (
                <section
                  style={{
                    boxSizing: "border-box",
                    position: "absolute",
                    inset: "0px",
                    zIndex: "20",
                    display: "flex",
                    justifyContent: "center",
                    width: "100%",
                    minWidth: "0px",
                    backgroundColor: "rgba(0, 0, 0, 0.78)",
                  }}
                >
                  <LoadingLista />
                </section>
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
                    ? elementosFiltrados.map((demanda, indice) => (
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
                                ...estiloCelda,
                                backgroundColor:
                                  filaHover === indice
                                    ? "#eeeeee45"
                                    : "transparent",
                              }}
                            >
                              {obtenerValorColumna(demanda, campo)}
                            </td>
                          ))}

                          {mostrarAcciones && (
                            <td
                              className={`${styles.td} ${styles.borderNoneTd}`}
                              style={estiloCeldaAccion("#ff0000")}
                              onMouseEnter={() => entrarAccion(indice)}
                              onMouseLeave={salirHover}
                            >
                              <button
                                type="button"
                                style={estiloBotonAccion("#ff0000", "#000000")}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  eliminarDemanda(demanda.id_demanda);
                                }}
                              >
                                Eliminar Demanda
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    : !isLoading && (
                        <tr>
                          <td
                            colSpan={
                              COLUMNAS.length + (mostrarAcciones ? 1 : 0)
                            }
                            style={{
                              textAlign: "center",
                              minHeight: "10rem",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {mensajeVacio}
                          </td>
                        </tr>
                      )}
                </tbody>
              </table>
            </section>
          </section>
        </section>
      </section>
    </>
  );
};

export default ListadoDemandas;
