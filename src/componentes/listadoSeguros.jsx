"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import styles from "../app/contratos/styles-contratos.module.css";
import BuscadorContratosSeguros from "./buscadorContratosSeguros.jsx";
import LoadingLista from "./loadingLista.jsx";
import {
  NotificacionVisualizar,
  NotificacionEditar,
  NotificacionEliminar,
} from "./notificaciones/notificaciones-amarillas-dos.jsx";
import {
  VisualizarContrato,
  EditarContrato,
  EliminarContrato,
} from "./RUD/visualizar-editar-eliminar-dos.jsx";

const normalizarTexto = (valor) => (valor ?? "").toString().toLowerCase();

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

const ListadoSeguros = ({
  contenedorTabla,
  setListadoDeServicios,
  setListadoDeSeguros,
  listadoDeServicios,
  listadoDeSeguros,
  loadingData,
  datosIniciales = [],
  isLoading,
  botones,
  setTextosFiltrados,
  textFiltrado = "",
}) => {
  const [segurosLocales, setSegurosLocales] = useState(
    Array.isArray(datosIniciales) ? datosIniciales : [],
  );
  const [visualizar, setVisualizar] = useState(false);
  const [editar, setEditar] = useState([]);
  const [eliminar, setEliminar] = useState([]);
  const [especialActivo, setEspecialActivo] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  const [weaActiva, setWeaActiva] = useState(false);
  const [weaActivaEditar, setWeaActivaEditar] = useState(false);
  const [weaActivaEliminar, setWeaActivaEliminar] = useState(false);

  const [elementosFiltradosAceptados, setElementosFiltrados] = useState([]);
  const [elementoSeleccionado, setElementoSeleccionado] = useState([]);
  const [hoverTdIndex, setHoverTdIndex] = useState(null);
  const [nombreHover, setNombreHover] = useState("");

  const timerEliminarRef = useRef(null);

  useEffect(() => {
    setSegurosLocales(Array.isArray(datosIniciales) ? datosIniciales : []);
  }, [datosIniciales]);

  const punteroSinHover = useCallback(() => {
    setHoverTdIndex(null);
    setNombreHover("");
    setWeaActiva(false);
    setWeaActivaEditar(false);
    setWeaActivaEliminar(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
    };
  }, []);

  useEffect(() => {
    punteroSinHover();
  }, [isLoading, elementosFiltradosAceptados, punteroSinHover]);

  const textosFiltrados = useCallback(
    (cosas) => {
      if (typeof setTextosFiltrados === "function") {
        setTextosFiltrados(cosas);
      }
    },
    [setTextosFiltrados],
  );

  const filtrarElementos = useCallback(() => {
    const listaBase = Array.isArray(segurosLocales) ? segurosLocales : [];
    const termino = normalizarTexto(textFiltrado).trim();

    const filtrados = listaBase.filter((elemento) => {
      if (Number(elemento?.id_tipo_contrato) <= 3) {
        return false;
      }
      if (!termino) {
        return true;
      }
      return (
        normalizarTexto(elemento?.razon_social).includes(termino) ||
        normalizarTexto(elemento?.categoria_empresa).includes(termino) ||
        normalizarTexto(elemento?.fecha_inicio).includes(termino) ||
        normalizarTexto(elemento?.fecha_fin).includes(termino)
      );
    });

    setElementosFiltrados(filtrados.slice().reverse());
  }, [segurosLocales, textFiltrado]);

  useEffect(() => {
    filtrarElementos();
  }, [filtrarElementos]);

  const handleClick = useCallback(() => {
    setModalAbierto(false);
    setVisualizar(false);
    setEditar([]);
    setElementoSeleccionado([]);
    punteroSinHover();
  }, [punteroSinHover]);

  const obtenerSeguroRespaldo = useCallback(
    (id) => {
      const lista = Array.isArray(segurosLocales) ? segurosLocales : [];
      return lista.filter(
        (elemento) =>
          Number(elemento?.id_tipo_contrato) > 3 &&
          Number(elemento?.id_contrato) === Number(id),
      );
    },
    [segurosLocales],
  );

  const handleClickId = async (id, alteracion) => {
    punteroSinHover();
    const respaldoLocal = obtenerSeguroRespaldo(id);
    let contratoFiltrado = respaldoLocal;

    try {
      const respuesta = await axios.get(`/API/ctss_contratos/${id}`);
      const listaRespuesta = Array.isArray(respuesta.data)
        ? respuesta.data
        : respuesta.data
          ? [respuesta.data]
          : [];

      const remotos = listaRespuesta.filter(
        (elemento) =>
          Number(elemento?.id_tipo_contrato) > 3 &&
          Number(elemento?.id_contrato) === Number(id),
      );

      if (remotos.length > 0) {
        contratoFiltrado = remotos;
      }
    } catch (error) {
      console.error(
        "Error al obtener la información del elemento, usando respaldo local:",
        error,
      );
    }

    if (alteracion === "editarcontrato") {
      setEditar(contratoFiltrado);
      setElementoSeleccionado([]);
      setVisualizar(false);
      setEliminar([]);
      setEspecialActivo(false);
      setModalAbierto(true);
    } else if (alteracion === "eliminarcontrato") {
      try {
        await axios.delete(`/API/ctss_contratos/${id}`);
      } catch (error) {
        console.error("Error al eliminar el elemento en API:", error);
      }

      setSegurosLocales((prev) =>
        (prev ?? []).filter(
          (elemento) => Number(elemento?.id_contrato) !== Number(id),
        ),
      );
      setElementosFiltrados((prev) =>
        (prev ?? []).filter(
          (elemento) => Number(elemento?.id_contrato) !== Number(id),
        ),
      );

      setEliminar(contratoFiltrado);
      setEspecialActivo(true);
      setVisualizar(false);
      setEditar([]);
      setElementoSeleccionado([]);
      setModalAbierto(false);

      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
      timerEliminarRef.current = setTimeout(() => {
        setEspecialActivo(false);
        setEliminar([]);
      }, 3000);

      if (typeof loadingData === "function") {
        loadingData();
      }
    } else {
      setElementoSeleccionado(contratoFiltrado);
      setVisualizar(true);
      setEditar([]);
      setEliminar([]);
      setEspecialActivo(false);
      setModalAbierto(true);
    }
  };

  const handleTdMouseEnter = (filaIndex, alteracion, razonSocial) => {
    if (isLoading || modalAbierto) return;
    const fila = elementosFiltradosAceptados[filaIndex];
    if (!fila) return;

    setHoverTdIndex(filaIndex);
    setNombreHover(razonSocial ?? fila.razon_social ?? "");

    if (alteracion === "editarcontrato") {
      setWeaActivaEditar(true);
      setWeaActiva(false);
      setWeaActivaEliminar(false);
    } else if (alteracion === "eliminarcontrato") {
      setWeaActivaEliminar(true);
      setWeaActiva(false);
      setWeaActivaEditar(false);
    } else {
      setWeaActiva(true);
      setWeaActivaEditar(false);
      setWeaActivaEliminar(false);
    }
  };

  useEffect(() => {
    const teclaPresionadaArriba = (event) => {
      if (event.key !== "Enter" || modalAbierto) return;
      const etiqueta = event.target?.tagName;
      if (etiqueta === "BUTTON" || etiqueta === "TEXTAREA") return;
      if (typeof loadingData === "function") {
        loadingData();
      }
    };

    document.body.addEventListener("keyup", teclaPresionadaArriba);
    return () => {
      document.body.removeEventListener("keyup", teclaPresionadaArriba);
    };
  }, [loadingData, modalAbierto]);

  const listadoServiciosBoton = () => {
    punteroSinHover();
    if (typeof loadingData === "function") {
      loadingData();
    }
    setListadoDeSeguros?.(false);
    setListadoDeServicios?.(true);
  };

  const listadoSegurosBoton = () => {
    punteroSinHover();
    setListadoDeServicios?.(false);
    setListadoDeSeguros?.(true);
  };

  const esTablaGeneral = Boolean(
    contenedorTabla?.classList?.contains(styles.contenedorTablaGeneral),
  );

  const columnasCount = !esTablaGeneral ? 6 : 4;

  return (
    <>
      <VisualizarContrato
        visualizar={visualizar}
        elementoSeleccionado={elementoSeleccionado}
        especialActivo={modalAbierto}
        handleClick={handleClick}
      />
      <EditarContrato
        editar={editar}
        loadingData={loadingData}
        handleClick={handleClick}
        especialActivo={modalAbierto}
      />
      <EliminarContrato eliminar={eliminar} especialActivo={especialActivo} />
      <NotificacionVisualizar
        weaActiva={weaActiva}
        index={nombreHover}
        especialActivo={especialActivo}
      />
      <NotificacionEditar
        weaActivaEditar={weaActivaEditar}
        index={nombreHover}
        especialActivo={especialActivo}
      />
      <NotificacionEliminar
        weaActivaEliminar={weaActivaEliminar}
        index={nombreHover}
        especialActivo={especialActivo || eliminar.length > 0}
      />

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
            Actualizar Lista de Seguros
          </button>
        </section>

        {!esTablaGeneral && botones && (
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
                listadoDeServicios ? styles.botonPestanaActiva : ""
              }`}
              style={estiloBotonPestana()}
              onClick={listadoServiciosBoton}
            >
              Servicios
            </button>
            <button
              type="button"
              className={`${styles.boton} ${
                listadoDeSeguros ? styles.botonPestanaActiva : ""
              }`}
              style={estiloBotonPestana()}
              onClick={listadoSegurosBoton}
            >
              Seguros
            </button>
          </section>
        )}

        <BuscadorContratosSeguros textosFiltrados={textosFiltrados} />
      </section>

      {esTablaGeneral && (
        <p
          style={{
            margin: "0.5rem 0 0 0",
            padding: 0,
            maxWidth: "100%",
            minWidth: 0,
            overflowWrap: "anywhere",
          }}
        >
          Registros Encontrados: {elementosFiltradosAceptados.length}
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
                elementosFiltradosAceptados.length > 0
                  ? { backgroundColor: "#fde105" }
                  : undefined
              }
            >
              <th className={styles.th}>Seguro Contratado</th>
              <th className={styles.th}>Tipo de Seguro Contratado</th>
              <th className={styles.th}>Fecha de Inicio</th>
              <th className={styles.th}>Fecha de Fin</th>
              {!esTablaGeneral && (
                <th className={styles.th} colSpan="2">
                  Registros Encontrados: {elementosFiltradosAceptados.length}
                </th>
              )}
            </tr>
          </thead>

          <tbody className={`${styles.tbody} ${styles.cuerpoTabla}`}>
            {elementosFiltradosAceptados.length > 0
              ? elementosFiltradosAceptados.map((contrato, indice) => (
                  <tr
                    className={styles.tr}
                    key={contrato.id_contrato}
                    style={{ cursor: "pointer" }}
                    onClick={() =>
                      handleClickId(contrato.id_contrato, "vercontrato")
                    }
                  >
                    <td
                      className={`${styles.td} ${styles.borderNoneTd}`}
                      onMouseEnter={() =>
                        handleTdMouseEnter(
                          indice,
                          "vercontrato",
                          contrato.razon_social,
                        )
                      }
                      onMouseLeave={punteroSinHover}
                      style={{
                        ...estiloCelda,
                        backgroundColor:
                          hoverTdIndex === indice ? "#eeeeee45" : "transparent",
                      }}
                    >
                      {contrato.razon_social}
                    </td>
                    <td
                      className={`${styles.td} ${styles.borderNoneTd}`}
                      onMouseEnter={() =>
                        handleTdMouseEnter(
                          indice,
                          "vercontrato",
                          contrato.razon_social,
                        )
                      }
                      onMouseLeave={punteroSinHover}
                      style={{
                        ...estiloCelda,
                        backgroundColor:
                          hoverTdIndex === indice ? "#eeeeee45" : "transparent",
                      }}
                    >
                      {contrato.categoria_empresa}
                    </td>
                    <td
                      className={`${styles.td} ${styles.borderNoneTd}`}
                      onMouseEnter={() =>
                        handleTdMouseEnter(
                          indice,
                          "vercontrato",
                          contrato.razon_social,
                        )
                      }
                      onMouseLeave={punteroSinHover}
                      style={{
                        ...estiloCelda,
                        backgroundColor:
                          hoverTdIndex === indice ? "#eeeeee45" : "transparent",
                      }}
                    >
                      {contrato.fecha_inicio}
                    </td>
                    <td
                      className={`${styles.td} ${styles.borderNoneTd}`}
                      onMouseEnter={() =>
                        handleTdMouseEnter(
                          indice,
                          "vercontrato",
                          contrato.razon_social,
                        )
                      }
                      onMouseLeave={punteroSinHover}
                      style={{
                        ...estiloCelda,
                        backgroundColor:
                          hoverTdIndex === indice ? "#eeeeee45" : "transparent",
                      }}
                    >
                      {contrato.fecha_fin}
                    </td>

                    {!esTablaGeneral && (
                      <>
                        <td
                          className={`${styles.td} ${styles.borderNoneTd}`}
                          style={estiloCeldaAccion("#fde105")}
                          onMouseEnter={() =>
                            handleTdMouseEnter(
                              indice,
                              "editarcontrato",
                              contrato.razon_social,
                            )
                          }
                          onMouseLeave={punteroSinHover}
                        >
                          <button
                            type="button"
                            style={estiloBotonAccion("#fde105", "black")}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleClickId(
                                contrato.id_contrato,
                                "editarcontrato",
                              );
                            }}
                          >
                            Editar Seguro
                          </button>
                        </td>
                        <td
                          className={`${styles.td} ${styles.borderNoneTd}`}
                          style={estiloCeldaAccion("#ff0000")}
                          onMouseEnter={() =>
                            handleTdMouseEnter(
                              indice,
                              "eliminarcontrato",
                              contrato.razon_social,
                            )
                          }
                          onMouseLeave={punteroSinHover}
                        >
                          <button
                            type="button"
                            style={estiloBotonAccion("#ff0000", "#000000")}
                            onClick={(event) => {
                              event.stopPropagation();
                              handleClickId(
                                contrato.id_contrato,
                                "eliminarcontrato",
                              );
                            }}
                          >
                            Eliminar Seguro
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              : !isLoading && (
                  <tr>
                    <td
                      colSpan={columnasCount}
                      style={{
                        textAlign: "center",
                        minHeight: "10rem",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {textFiltrado ? (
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
                          Sin Registro de Contratos en Seguros...
                        </p>
                      )}
                    </td>
                  </tr>
                )}
          </tbody>
        </table>
      </section>
    </>
  );
};

export default ListadoSeguros;
