"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import styles from "../app/contratos/styles-contratos.module.css";
import BuscadorContratos from "./buscadorContratos.jsx";
import LoadingLista from "./loadingLista.jsx";
import {
  NotificacionVisualizar,
  NotificacionEditar,
  NotificacionEliminar,
} from "./notificaciones/notificaciones-amarillas.jsx";
import {
  VisualizarContrato,
  EditarContrato,
  EliminarContrato,
} from "./RUD/visualizar-editar-eliminar.jsx";
import { ListadoSeguros } from "./listadoSeguros.jsx";

const MAX_TIPO_CONTRATO_SERVICIO = 3;

const CAMPOS_BUSQUEDA = [
  "razon_social",
  "categoria_empresa",
  "fecha_inicio",
  "fecha_fin",
];

const COLUMNAS = [
  { campo: "razon_social", titulo: "Servicio Contratado" },
  { campo: "tipo_contrato", titulo: "Tipo de Servicio Contratado" },
  { campo: "fecha_inicio", titulo: "Fecha de Inicio" },
  { campo: "fecha_fin", titulo: "Fecha de Fin" },
];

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

const ListadoContratos = ({
  redireccionarNuevoContrato,
  buttonText,
  contenedorTabla,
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
}) => {
  const [elementoSeleccionado, setElementoSeleccionado] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filaHover, setFilaHover] = useState(null);
  const [empresaHover, setEmpresaHover] = useState("");
  const [listadoDeServicios, setListadoDeServicios] = useState(true);
  const [listadoDeSeguros, setListadoDeSeguros] = useState(false);

  const [visualizarLocal, setVisualizarLocal] = useState(false);
  const [editarLocal, setEditarLocal] = useState([]);
  const [eliminarLocal, setEliminarLocal] = useState([]);
  const [weaActivaLocal, setWeaActivaLocal] = useState(false);
  const [weaActivaEditarLocal, setWeaActivaEditarLocal] = useState(false);
  const [weaActivaEliminarLocal, setWeaActivaEliminarLocal] = useState(false);

  const timerEliminarRef = useRef(null);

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

  useEffect(() => {
    return () => {
      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
    };
  }, []);

  const elementosFiltrados = useMemo(() => {
    const termino = (textFiltrado ?? "").toLowerCase();

    return (datosIniciales ?? [])
      .filter(
        (elemento) =>
          Number(elemento.id_tipo_contrato) <= MAX_TIPO_CONTRATO_SERVICIO &&
          CAMPOS_BUSQUEDA.some((campo) =>
            String(elemento[campo] ?? "")
              .toLowerCase()
              .includes(termino),
          ),
      )
      .reverse();
  }, [datosIniciales, textFiltrado]);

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

  const alternarModal = useCallback(() => {
    setModalAbierto(false);
    activarVisualizar(false);
    activarEditar([]);
    setElementoSeleccionado([]);
    salirHover();
  }, [activarVisualizar, activarEditar, salirHover]);

  const obtenerContrato = async (id) => {
    const localMatch = (datosIniciales ?? []).filter(
      (c) =>
        Number(c.id_tipo_contrato) <= MAX_TIPO_CONTRATO_SERVICIO &&
        Number(c.id_contrato) === Number(id),
    );

    try {
      const { data } = await axios.get(`/API/ctss_contratos/${id}`);
      const lista = Array.isArray(data) ? data : data ? [data] : [];
      const filtrados = lista.filter(
        (c) =>
          Number(c.id_tipo_contrato) <= MAX_TIPO_CONTRATO_SERVICIO &&
          Number(c.id_contrato) === Number(id),
      );
      return filtrados.length > 0 ? filtrados : localMatch;
    } catch {
      return localMatch;
    }
  };

  const verContrato = async (id) => {
    salirHover();
    const [contrato] = await obtenerContrato(id);
    if (!contrato) return;

    setElementoSeleccionado([contrato]);
    activarVisualizar(true);
    activarEditar([]);
    activarEliminar([]);
    setModalAbierto(true);
  };

  const editarContrato = async (id) => {
    salirHover();
    const contrato = await obtenerContrato(id);
    if (contrato.length === 0) return;

    activarEditar(contrato);
    setElementoSeleccionado([]);
    activarVisualizar(false);
    activarEliminar([]);
    setModalAbierto(true);
  };

  const eliminarContrato = async (id) => {
    salirHover();
    const contrato = await obtenerContrato(id);
    try {
      await axios.delete(`/API/ctss_contratos/${id}`);
    } catch (error) {
      console.error("Error al eliminar en API:", error);
    }

    activarEliminar(contrato);
    activarVisualizar(false);
    activarEditar([]);
    setElementoSeleccionado([]);
    setModalAbierto(false);

    if (timerEliminarRef.current) {
      clearTimeout(timerEliminarRef.current);
    }
    timerEliminarRef.current = setTimeout(() => {
      activarEliminar([]);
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

  const entrarAccion = (indice, tipo) => {
    if (isLoading || modalAbierto) return;
    const fila = elementosFiltrados[indice];
    if (!fila) return;

    setEmpresaHover(fila.razon_social ?? "");
    if (tipo === "editar") {
      setWeaActivaEditarLocal(true);
      setWeaActivaLocal(false);
      setWeaActivaEliminarLocal(false);
      setWeaActivaEditar?.(true);
      setWeaActiva?.(false);
      setWeaActivaEliminar?.(false);
    } else {
      setWeaActivaEliminarLocal(true);
      setWeaActivaLocal(false);
      setWeaActivaEditarLocal(false);
      setWeaActivaEliminar?.(true);
      setWeaActiva?.(false);
      setWeaActivaEditar?.(false);
    }
  };

  const mostrarServicios = () => {
    salirHover();
    setListadoDeServicios(true);
    setListadoDeSeguros(false);
  };

  const mostrarSeguros = () => {
    salirHover();
    setListadoDeServicios(false);
    setListadoDeSeguros(true);
  };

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
      Sin Registro de Contratos en Servicios...
    </p>
  );

  const estadoVisualizar = visualizar ?? visualizarLocal;
  const estadoEditar = editar?.length ? editar : editarLocal;
  const estadoEliminar = eliminar?.length ? eliminar : eliminarLocal;
  const activaVisualizar = Boolean(weaActiva || weaActivaLocal);
  const activaEditar = Boolean(weaActivaEditar || weaActivaEditarLocal);
  const activaEliminar = Boolean(weaActivaEliminar || weaActivaEliminarLocal);

  return (
    <>
      <VisualizarContrato
        visualizar={estadoVisualizar}
        elementoSeleccionado={elementoSeleccionado}
        especialActivo={modalAbierto}
        handleClick={alternarModal}
      />
      <EditarContrato
        editar={estadoEditar}
        loadingData={loadingData}
        handleClick={alternarModal}
        especialActivo={modalAbierto}
      />
      <EliminarContrato
        eliminar={estadoEliminar}
        especialActivo={modalAbierto || estadoEliminar.length > 0}
      />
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

      <section className={styles.contenedorGeneral}>
        <section className={styles.contenedorGeneralDos}>
          <section className={styles.contenedorInformacion}>
            <section className={styles.contenedorTitulo}>
              <h1 className={styles.tituloContratos}>
                Nuevo Contrato [Servicios y Seguros]
              </h1>
              <button
                type="button"
                className={styles.boton}
                onClick={redireccionarNuevoContrato}
                style={{ maxWidth: "min(100%, 18rem)", minHeight: "3.25rem" }}
              >
                {buttonText}
              </button>
            </section>

            {listadoDeServicios ? (
              <>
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
                      Actualizar Lista de Servicios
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
                        maxWidth: "100%",
                      }}
                    >
                      <button
                        type="button"
                        className={`${styles.boton} ${
                          listadoDeServicios ? styles.botonPestanaActiva : ""
                        }`}
                        style={estiloBotonPestana()}
                        onClick={mostrarServicios}
                      >
                        Servicios
                      </button>
                      <button
                        type="button"
                        className={`${styles.boton} ${
                          listadoDeSeguros ? styles.botonPestanaActiva : ""
                        }`}
                        style={estiloBotonPestana()}
                        onClick={mostrarSeguros}
                      >
                        Seguros
                      </button>
                    </section>
                  )}

                  <BuscadorContratos textosFiltrados={setTextosFiltrados} />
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
                          <th className={styles.th} colSpan="2">
                            Registros Encontrados: {elementosFiltrados.length}
                          </th>
                        )}
                      </tr>
                    </thead>

                    <tbody className={`${styles.tbody} ${styles.cuerpoTabla}`}>
                      {hayFilas
                        ? elementosFiltrados.map((contrato, indice) => (
                            <tr
                              className={styles.tr}
                              key={contrato.id_contrato}
                              style={{ cursor: "pointer" }}
                              onClick={() => verContrato(contrato.id_contrato)}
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
                                  {contrato[campo]}
                                </td>
                              ))}

                              {mostrarAcciones && (
                                <>
                                  <td
                                    className={`${styles.td} ${styles.borderNoneTd}`}
                                    style={estiloCeldaAccion("#fde105")}
                                    onMouseEnter={() =>
                                      entrarAccion(indice, "editar")
                                    }
                                    onMouseLeave={salirHover}
                                  >
                                    <button
                                      type="button"
                                      style={estiloBotonAccion(
                                        "#fde105",
                                        "black",
                                      )}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        editarContrato(contrato.id_contrato);
                                      }}
                                    >
                                      Editar Contrato
                                    </button>
                                  </td>
                                  <td
                                    className={`${styles.td} ${styles.borderNoneTd}`}
                                    style={estiloCeldaAccion("#ff0000")}
                                    onMouseEnter={() =>
                                      entrarAccion(indice, "eliminar")
                                    }
                                    onMouseLeave={salirHover}
                                  >
                                    <button
                                      type="button"
                                      style={estiloBotonAccion(
                                        "#ff0000",
                                        "#000000",
                                      )}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        eliminarContrato(contrato.id_contrato);
                                      }}
                                    >
                                      Eliminar Contrato
                                    </button>
                                  </td>
                                </>
                              )}
                            </tr>
                          ))
                        : !isLoading && (
                            <tr>
                              <td
                                colSpan={
                                  COLUMNAS.length + (mostrarAcciones ? 2 : 0)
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
              </>
            ) : (
              <ListadoSeguros
                setVisualizar={setVisualizar}
                setEditar={setEditar}
                setWeaActiva={setWeaActiva}
                setWeaActivaEditar={setWeaActivaEditar}
                setWeaActivaEliminar={setWeaActivaEliminar}
                visualizar={visualizar}
                editar={editar}
                setEliminar={setEliminar}
                setTextosFiltrados={setTextosFiltrados}
                textFiltrado={textFiltrado}
                especialActivo={especialActivo}
                datosIniciales={datosIniciales}
                isLoading={isLoading}
                botones={botones}
                eliminar={eliminar}
                buttonText={buttonText}
                listadoDeServicios={listadoDeServicios}
                listadoDeSeguros={listadoDeSeguros}
                listadoServiciosBoton={mostrarServicios}
                listadoSegurosBoton={mostrarSeguros}
                setListadoDeServicios={setListadoDeServicios}
                contenedorTabla={contenedorTabla}
                setListadoDeSeguros={setListadoDeSeguros}
                loadingData={loadingData}
              />
            )}
          </section>
        </section>
      </section>
    </>
  );
};

export default ListadoContratos;
