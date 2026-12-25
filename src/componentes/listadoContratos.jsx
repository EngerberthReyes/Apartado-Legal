"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { socket } from "@/libreria/socket.js";
import BuscadorContratos from "./buscadorContratos.jsx";
import BuscadorContratosSeguros from "./buscadorContratosSeguros.jsx";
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

const MIN_TIPO_CONTRATO = 1;
const MAX_TIPO_CONTRATO_SERVICIO = 3;
const MAX_TIPO_CONTRATO = 6;

const CAMPOS_BUSQUEDA = [
  "razon_social",
  "categoria_empresa",
  "id_tipo_contrato",
  "fecha_inicio",
  "fecha_fin",
];

const COLUMNAS = [
  { campo: "razon_social", titulo: "Contrato / Razón Social" },
  { campo: "categoria_empresa", titulo: "Categoría" },
  { campo: "id_tipo_contrato", titulo: "Servicio / Seguro" },
  { campo: "fecha_inicio", titulo: "Fecha de Inicio" },
  { campo: "fecha_fin", titulo: "Fecha de Fin" },
];

const parsearIdTipoContrato = (valor) => {
  if (valor === undefined || valor === null || String(valor).trim() === "") {
    return null;
  }
  const num = Number(valor);
  if (
    !Number.isInteger(num) ||
    num < MIN_TIPO_CONTRATO ||
    num > MAX_TIPO_CONTRATO
  ) {
    return null;
  }
  return num;
};

const esTipoServicio = (idTipoContrato) => {
  const id = parsearIdTipoContrato(idTipoContrato);
  return id !== null && id <= MAX_TIPO_CONTRATO_SERVICIO;
};

const esTipoSeguro = (idTipoContrato) => {
  const id = parsearIdTipoContrato(idTipoContrato);
  return id !== null && id > MAX_TIPO_CONTRATO_SERVICIO;
};

const normalizarContratoConId = (contrato, fallbackContrato = null) => {
  if (!contrato && !fallbackContrato) return null;
  const base = { ...(fallbackContrato ?? {}), ...(contrato ?? {}) };
  const idResuelto =
    parsearIdTipoContrato(contrato?.id_tipo_contrato) ??
    parsearIdTipoContrato(fallbackContrato?.id_tipo_contrato) ??
    parsearIdTipoContrato(base.id_tipo_contrato);

  return {
    ...base,
    id_tipo_contrato: idResuelto,
  };
};

const obtenerClasificacionContrato = (contrato) => {
  if (!contrato || typeof contrato !== "object") return "—";
  const idTipo = parsearIdTipoContrato(contrato.id_tipo_contrato);
  if (idTipo === null) return "—";
  return idTipo <= MAX_TIPO_CONTRATO_SERVICIO ? "Servicio" : "Seguro";
};

const formatearCelda = (campo, valor, contrato) => {
  if (campo === "id_tipo_contrato") {
    return obtenerClasificacionContrato(contrato);
  }
  if (valor == null || valor === "") return "—";
  if (campo === "fecha_inicio" || campo === "fecha_fin") {
    return String(valor).split("T")[0];
  }
  return String(valor);
};

const ui = {
  wrapper: {
    width: "100%",
    maxWidth: "1200px",
    margin: "1.5rem auto",
    padding: "0 1rem",
    boxSizing: "border-box",
    color: "#f8fafc",
    fontFamily: "inherit",
  },
  topBar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    marginBottom: "1rem",
  },
  title: {
    margin: 0,
    fontSize: "1.5rem",
    fontWeight: 700,
    lineHeight: 1.2,
  },
  subMeta: {
    margin: "0.25rem 0 0",
    fontSize: "0.875rem",
    color: "#94a3b8",
  },
  btnNuevo: {
    padding: "0.65rem 1.15rem",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "0.9rem",
    cursor: "pointer",
  },
  controlsBar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    marginBottom: "1rem",
  },
  leftControls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  pillBtn: (activa) => ({
    padding: "0.48rem 0.9rem",
    borderRadius: "7px",
    border: activa ? "1px solid #3b82f6" : "1px solid #334155",
    backgroundColor: activa ? "#1d4ed8" : "#0f172a",
    color: activa ? "#ffffff" : "#cbd5e1",
    fontWeight: 600,
    fontSize: "0.85rem",
    cursor: "pointer",
  }),
  btnRefresh: {
    padding: "0.48rem 0.85rem",
    borderRadius: "7px",
    border: "1px solid #334155",
    backgroundColor: "#1e293b",
    color: "#e2e8f0",
    fontWeight: 500,
    fontSize: "0.85rem",
    cursor: "pointer",
  },
  searchBox: {
    flex: "1 1 240px",
    maxWidth: "340px",
  },
  tableContainer: {
    position: "relative",
    width: "100%",
    borderRadius: "10px",
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    overflow: "hidden",
  },
  loadingBox: {
    position: "absolute",
    inset: 0,
    zIndex: 20,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.75)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    tableLayout: "fixed",
  },
  th: {
    padding: "0.75rem 0.9rem",
    textAlign: "left",
    fontSize: "0.78rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    color: "#94a3b8",
    backgroundColor: "#0f172a",
    borderBottom: "1px solid #1f2937",
  },
  thActions: {
    padding: "0.75rem 0.9rem",
    textAlign: "right",
    fontSize: "0.78rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    color: "#94a3b8",
    backgroundColor: "#0f172a",
    borderBottom: "1px solid #1f2937",
    width: "180px",
  },
  tr: (hovered) => ({
    backgroundColor: hovered ? "#1e293b" : "transparent",
    borderBottom: "1px solid #1f2937",
    cursor: "pointer",
  }),
  td: {
    padding: "0.75rem 0.9rem",
    fontSize: "0.9rem",
    color: "#e2e8f0",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    verticalAlign: "middle",
  },
  tdActions: {
    padding: "0.55rem 0.9rem",
    textAlign: "right",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
  },
  actionsGroup: {
    display: "inline-flex",
    gap: "0.4rem",
  },
  btnEdit: {
    padding: "0.38rem 0.65rem",
    borderRadius: "6px",
    border: "1px solid #d97706",
    backgroundColor: "#fbbf24",
    color: "#111827",
    fontWeight: 700,
    fontSize: "0.78rem",
    cursor: "pointer",
  },
  btnDelete: {
    padding: "0.38rem 0.65rem",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#dc2626",
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "0.78rem",
    cursor: "pointer",
  },
  emptyTd: {
    padding: "2.25rem 1rem",
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "0.95rem",
  },
  avisoBloqueo: {
    position: "fixed",
    left: "1rem",
    bottom: "5rem",
    zIndex: 1000,
    maxWidth: "420px",
    width: "calc(100% - 2.5rem)",
    padding: "1rem 1.15rem",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)",
    border: "1px solid #f59e0b88",
    boxShadow: "0 18px 40px rgba(0, 0, 0, 0.55)",
    color: "#f8fafc",
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
  },
  avisoHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  avisoBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    fontSize: "0.76rem",
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: "#fbbf24",
  },
  avisoTitulo: {
    margin: 0,
    fontSize: "0.98rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  avisoTexto: {
    margin: 0,
    fontSize: "0.86rem",
    lineHeight: 1.5,
    color: "#cbd5e1",
  },
  avisoCerrarBtn: {
    padding: "0.25rem 0.6rem",
    borderRadius: "6px",
    border: "1px solid #475569",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    fontSize: "0.75rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  floatingBanner: {
    position: "fixed",
    bottom: "1.25rem",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 999,
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.85rem 1.25rem",
    borderRadius: "10px",
    backgroundColor: "#7f1d1d",
    border: "1px solid #ef4444",
    color: "#fef2f2",
    boxShadow: "0 12px 30px rgba(0, 0, 0, 0.55)",
    fontSize: "0.9rem",
    fontWeight: 600,
    maxWidth: "calc(100% - 2rem)",
  },
  floatingCloseBtn: {
    padding: "0.25rem 0.55rem",
    borderRadius: "6px",
    border: "1px solid rgba(254, 242, 242, 0.35)",
    backgroundColor: "rgba(0, 0, 0, 0.25)",
    color: "#fef2f2",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
  },
};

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
  errorBaseDatos = false,
}) => {
  const [elementoSeleccionado, setElementoSeleccionado] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filaHover, setFilaHover] = useState(null);
  const [empresaHover, setEmpresaHover] = useState("");
  const [listadoDeServicios, setListadoDeServicios] = useState(false);
  const [listadoDeSeguros, setListadoDeSeguros] = useState(false);
  const [sinBaseDatosLocal, setSinBaseDatosLocal] = useState(false);
  const [ocultadoPorUsuario, setOcultadoPorUsuario] = useState(false);
  const [avisoEliminacion, setAvisoEliminacion] = useState(null);

  const [contratosLocales, setContratosLocales] = useState(
    datosIniciales ?? [],
  );
  const [visualizarLocal, setVisualizarLocal] = useState(false);
  const [editarLocal, setEditarLocal] = useState([]);
  const [eliminarLocal, setEliminarLocal] = useState([]);
  const [weaActivaLocal, setWeaActivaLocal] = useState(false);
  const [weaActivaEditarLocal, setWeaActivaEditarLocal] = useState(false);
  const [weaActivaEliminarLocal, setWeaActivaEliminarLocal] = useState(false);

  const timerEliminarRef = useRef(null);
  const timerAvisoRef = useRef(null);

  const mostrarAvisoEliminacion = useCallback((titulo, detalle) => {
    setAvisoEliminacion({ titulo, detalle });
    if (timerAvisoRef.current) {
      clearTimeout(timerAvisoRef.current);
    }
    timerAvisoRef.current = setTimeout(() => {
      setAvisoEliminacion(null);
    }, 6000);
  }, []);

  useEffect(() => {
    setContratosLocales(datosIniciales ?? []);
    if (Array.isArray(datosIniciales) && datosIniciales.length > 0) {
      setSinBaseDatosLocal(false);
      setOcultadoPorUsuario(false);
    }
  }, [datosIniciales]);

  useEffect(() => {
    if (errorBaseDatos) {
      setSinBaseDatosLocal(true);
      setOcultadoPorUsuario(false);
    }
  }, [errorBaseDatos]);

  const mostrarCartelSinBD =
    !ocultadoPorUsuario && Boolean(errorBaseDatos || sinBaseDatosLocal);

  const esListadoGeneral = !listadoDeServicios && !listadoDeSeguros;
  const mostrarAcciones = Boolean(botones) && !Boolean(contenedorTabla);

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
      if (timerAvisoRef.current) {
        clearTimeout(timerAvisoRef.current);
      }
    };
  }, []);

  const coincideFiltroPestana = useCallback(
    (idTipoContrato) => {
      if (listadoDeServicios) {
        return esTipoServicio(idTipoContrato);
      }
      if (listadoDeSeguros) {
        return esTipoSeguro(idTipoContrato);
      }
      return true;
    },
    [listadoDeServicios, listadoDeSeguros],
  );

  const elementosFiltrados = useMemo(() => {
    const termino = (textFiltrado ?? "").trim().toLowerCase();

    return (contratosLocales ?? []).filter(
      (elemento) =>
        elemento &&
        typeof elemento === "object" &&
        coincideFiltroPestana(elemento.id_tipo_contrato) &&
        (!termino ||
          CAMPOS_BUSQUEDA.some((campo) => {
            const valorCampo =
              campo === "id_tipo_contrato"
                ? `${obtenerClasificacionContrato(elemento)} ${elemento[campo] ?? ""}`
                : elemento[campo];
            return String(valorCampo ?? "")
              .toLowerCase()
              .includes(termino);
          })),
    );
  }, [contratosLocales, textFiltrado, coincideFiltroPestana]);

  const hayFilas = elementosFiltrados.length > 0;

  useEffect(() => {
    salirHover();
  }, [isLoading, elementosFiltrados, salirHover]);

  const loadingDataRef = useRef(loadingData);
  useEffect(() => {
    loadingDataRef.current = loadingData;
  });

  useEffect(() => {
    const manejarActualizacion = () => {
      loadingDataRef.current?.();
    };

    socket.on("actualizar-contratos", manejarActualizacion);

    return () => {
      socket.off("actualizar-contratos", manejarActualizacion);
    };
  }, []);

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

  const obtenerContrato = async (id, contratoReferencia = null) => {
    const fallback =
      contratoReferencia ??
      (contratosLocales ?? []).find(
        (c) => Number(c.id_contrato) === Number(id),
      ) ??
      null;

    try {
      const { data } = await axios.get(`/API/ctss_contratos/${id}`);
      setSinBaseDatosLocal(false);
      setOcultadoPorUsuario(false);
      const rawItem = Array.isArray(data) ? data[0] : data;
      const normalizado = normalizarContratoConId(rawItem, fallback);
      return normalizado
        ? [normalizado]
        : fallback
          ? [normalizarContratoConId(fallback)]
          : [];
    } catch {
      setSinBaseDatosLocal(true);
      setOcultadoPorUsuario(false);
      return fallback ? [normalizarContratoConId(fallback)] : [];
    }
  };

  const verContrato = async (id, contratoFila = null) => {
    salirHover();
    const [contrato] = await obtenerContrato(id, contratoFila);
    if (!contrato) return;

    setElementoSeleccionado([contrato]);
    activarVisualizar(true);
    activarEditar([]);
    activarEliminar([]);
    setModalAbierto(true);
  };

  const editarContrato = async (id, contratoFila = null) => {
    salirHover();
    const contrato = await obtenerContrato(id, contratoFila);
    if (contrato.length === 0) return;

    activarEditar(contrato);
    setElementoSeleccionado([]);
    activarVisualizar(false);
    activarEliminar([]);
    setModalAbierto(true);
  };

  const eliminarContrato = async (id, contratoFila = null) => {
    const [contrato] = await obtenerContrato(id, contratoFila);
    const nombreEmpresa = contrato?.razon_social
      ? ` de ${contrato.razon_social}`
      : "";

    try {
      await axios.delete(`/API/ctss_contratos/${id}`);
      setSinBaseDatosLocal(false);
      setOcultadoPorUsuario(false);

      setContratosLocales((prev) =>
        (prev ?? []).filter((c) => Number(c.id_contrato) !== Number(id)),
      );

      loadingData?.();
      socket.emit("cambio-en-contratos");
      socket.emit("actualizar-contratos");
    } catch (error) {
      if (error?.response?.status === 409) {
        mostrarAvisoEliminacion(
          `Contrato${nombreEmpresa} protegido`,
          error?.response?.data?.error ||
            "Este contrato tiene demandas o incidentes asociados y no puede eliminarse mientras existan registros vinculados.",
        );
        return;
      }
      mostrarAvisoEliminacion(
        "No se pudo eliminar el contrato",
        error?.response?.data?.error ||
          "Ocurrió un inconveniente al intentar eliminar el contrato. Inténtalo de nuevo.",
      );
    }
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

  const mostrarGeneral = () => {
    salirHover();
    setListadoDeServicios(false);
    setListadoDeSeguros(false);
  };

  const alternarServicios = () => {
    salirHover();
    setListadoDeSeguros(false);
    setListadoDeServicios((prev) => !prev);
  };

  const alternarSeguros = () => {
    salirHover();
    setListadoDeServicios(false);
    setListadoDeSeguros((prev) => !prev);
  };

  const tituloLista = esListadoGeneral
    ? "Contratos · General"
    : listadoDeServicios
      ? "Contratos · Servicios"
      : "Contratos · Seguros";

  const textoSinRegistros = listadoDeServicios
    ? "No hay contratos de servicios registrados."
    : listadoDeSeguros
      ? "No hay contratos de seguros registrados."
      : "No hay contratos registrados.";

  const mensajeVacio = textFiltrado ? (
    <>
      <p>
        Sin resultados para{" "}
        <strong>
          {textFiltrado.length > 24
            ? `${textFiltrado.substring(0, 24)}...`
            : textFiltrado}
        </strong>
      </p>
    </>
  ) : (
    textoSinRegistros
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
        loadingData={() => {
          socket.emit("cambio-en-contratos");
          loadingData?.();
        }}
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

      {avisoEliminacion && (
        <aside role="alert" aria-live="assertive" style={ui.avisoBloqueo}>
          <div style={ui.avisoHeader}>
            <span style={ui.avisoBadge}>Aviso de integridad</span>
            <button
              type="button"
              style={ui.avisoCerrarBtn}
              onClick={() => setAvisoEliminacion(null)}
            >
              Cerrar
            </button>
          </div>
          <h3 style={ui.avisoTitulo}>{avisoEliminacion.titulo}</h3>
          <p style={ui.avisoTexto}>{avisoEliminacion.detalle}</p>
        </aside>
      )}

      <section style={ui.wrapper}>
        <section style={ui.topBar}>
          <section>
            <h1 style={ui.title}>{tituloLista}</h1>
            <p style={ui.subMeta}>
              {elementosFiltrados.length.toString().padStart(2, "0")}{" "}
              {elementosFiltrados.length === 1
                ? "registro encontrado"
                : "registros encontrados"}{" "}
              · Pulsa Enter para actualizar
            </p>
          </section>

          {buttonText && (
            <button
              type="button"
              style={ui.btnNuevo}
              onClick={redireccionarNuevoContrato}
            >
              {buttonText}
            </button>
          )}
        </section>

        <section style={ui.controlsBar}>
          <section style={ui.leftControls}>
            {mostrarAcciones && (
              <>
                <button
                  type="button"
                  style={ui.pillBtn(esListadoGeneral)}
                  onClick={mostrarGeneral}
                >
                  General
                </button>
                <button
                  type="button"
                  style={ui.pillBtn(listadoDeServicios)}
                  onClick={alternarServicios}
                >
                  Servicios
                </button>
                <button
                  type="button"
                  style={ui.pillBtn(listadoDeSeguros)}
                  onClick={alternarSeguros}
                >
                  Seguros
                </button>
              </>
            )}

            <button
              type="button"
              style={ui.btnRefresh}
              onClick={() => loadingData?.()}
              disabled={isLoading}
            >
              Actualizar
            </button>
          </section>

          <section style={ui.searchBox}>
            {listadoDeSeguros ? (
              <BuscadorContratosSeguros
                textFiltrado={textFiltrado}
                setTextosFiltrados={setTextosFiltrados}
              />
            ) : (
              <BuscadorContratos
                textFiltrado={textFiltrado}
                setTextosFiltrados={setTextosFiltrados}
                modo={listadoDeServicios ? "servicios" : "general"}
              />
            )}
          </section>
        </section>

        <section style={ui.tableContainer}>
          {isLoading && (
            <section style={ui.loadingBox}>
              <LoadingLista />
            </section>
          )}

          <table style={ui.table}>
            <thead>
              <tr>
                {COLUMNAS.map(({ campo, titulo }) => (
                  <th key={campo} style={ui.th}>
                    {titulo}
                  </th>
                ))}
                {mostrarAcciones && <th style={ui.thActions}>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {hayFilas
                ? elementosFiltrados.map((contrato, indice) => {
                    const estaHovered = filaHover === indice;
                    return (
                      <tr
                        key={contrato.id_contrato ?? indice}
                        style={ui.tr(estaHovered)}
                        onClick={() =>
                          verContrato(contrato.id_contrato, contrato)
                        }
                        onMouseEnter={() => entrarFila(indice)}
                        onMouseLeave={salirHover}
                      >
                        {COLUMNAS.map(({ campo }) => (
                          <td key={campo} style={ui.td}>
                            {formatearCelda(campo, contrato[campo], contrato)}
                          </td>
                        ))}
                        {mostrarAcciones && (
                          <td
                            style={ui.tdActions}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <section style={ui.actionsGroup}>
                              <button
                                type="button"
                                style={ui.btnEdit}
                                onMouseEnter={() =>
                                  entrarAccion(indice, "editar")
                                }
                                onMouseLeave={salirHover}
                                onClick={() =>
                                  editarContrato(contrato.id_contrato, contrato)
                                }
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                style={ui.btnDelete}
                                onMouseEnter={() =>
                                  entrarAccion(indice, "eliminar")
                                }
                                onMouseLeave={salirHover}
                                onClick={() =>
                                  eliminarContrato(
                                    contrato.id_contrato,
                                    contrato,
                                  )
                                }
                              >
                                Eliminar
                              </button>
                            </section>
                          </td>
                        )}
                      </tr>
                    );
                  })
                : !isLoading && (
                    <tr>
                      <td
                        colSpan={COLUMNAS.length + (mostrarAcciones ? 1 : 0)}
                        style={ui.emptyTd}
                      >
                        {mensajeVacio}
                      </td>
                    </tr>
                  )}
            </tbody>
          </table>
        </section>
      </section>

      {mostrarCartelSinBD && (
        <aside role="status" aria-live="polite" style={ui.floatingBanner}>
          <span>
            {typeof errorBaseDatos === "string" && errorBaseDatos.trim()
              ? errorBaseDatos
              : "Falta la base de datos o no hay conexión con ella."}
          </span>
          <button
            type="button"
            style={ui.floatingCloseBtn}
            onClick={() => {
              setSinBaseDatosLocal(false);
              setOcultadoPorUsuario(true);
            }}
          >
            Ocultar
          </button>
        </aside>
      )}
    </>
  );
};

export default ListadoContratos;
