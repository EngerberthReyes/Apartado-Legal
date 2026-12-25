"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { socket } from "@/libreria/socket.js";
import BuscadorDemandasServicios from "./BuscadorDemandasServicios.jsx";
import BuscadorDemandasSeguros from "./BuscadorDemandasSeguros.jsx";
import LoadingLista from "../loadingLista.jsx";
import {
  NotificacionVisualizar,
  NotificacionEditar,
  NotificacionEliminar,
} from "../notificaciones/notificaciones-amarillas.jsx";

const MAX_TIPO_CONTRATO_SERVICIO = 3;

const CAMPOS_BUSQUEDA = [
  "razon_social",
  "tipo_contrato",
  "motivo_demanda",
  "estado_demanda",
  "fecha_emision",
  "fecha_registro",
];

const CAMPOS_FECHA = [
  "fecha_emision",
  "fecha_registro",
  "fecha_creacion",
  "fecha_incidente",
  "fecha",
  "created_at",
  "createdAt",
];

const CAMPOS_ESTADO = [
  "estado_demanda",
  "estado",
  "estatus",
  "estado_incidente",
];

const COLUMNAS = [
  { campo: "razon_social", titulo: "Entidad / Contrato" },
  { campo: "tipo_contrato", titulo: "Tipo" },
  { campo: "motivo_demanda", titulo: "Motivo de Demanda" },
  { campo: "estado_demanda", titulo: "Estado" },
  { campo: "fecha_emision", titulo: "Fecha de Emisión" },
];

const obtenerIdApi = (item) => {
  if (!item || typeof item !== "object") return null;
  const raw =
    item.id_contrato ?? item.id_demanda ?? item.id_incidente ?? item.id ?? null;
  if (raw === null || raw === undefined || String(raw).trim() === "") {
    return null;
  }
  return raw;
};

const obtenerClaveFila = (item, fallbackIdx = 0) =>
  obtenerIdApi(item) ?? `fila-${fallbackIdx}`;

const obtenerClasificacionDemanda = (demanda) => {
  if (!demanda || typeof demanda !== "object") return "—";
  const idTipo = Number(demanda?.id_tipo_contrato);
  if (Number.isInteger(idTipo) && idTipo > 0) {
    return idTipo <= MAX_TIPO_CONTRATO_SERVICIO ? "Servicio" : "Seguro";
  }
  const texto = String(demanda?.tipo_contrato ?? "").toLowerCase();
  if (
    ["vida", "seguro", "mortuorio", "funerario"].some((k) => texto.includes(k))
  ) {
    return "Seguro";
  }
  if (
    [
      "hospedaje",
      "transporte",
      "restaurante",
      "alimentacion",
      "alimentación",
    ].some((k) => texto.includes(k))
  ) {
    return "Servicio";
  }
  return "—";
};

const esDemandaServicioValida = (elemento) => {
  const tipo = Number(elemento?.id_tipo_contrato);
  if (
    Number.isInteger(tipo) &&
    tipo >= 1 &&
    tipo <= MAX_TIPO_CONTRATO_SERVICIO
  ) {
    return true;
  }
  const texto = String(elemento?.tipo_contrato ?? "").toLowerCase();
  return [
    "hospedaje",
    "transporte",
    "restaurante",
    "alimentacion",
    "alimentación",
  ].some((k) => texto.includes(k));
};

const esDemandaSeguroValida = (elemento) => {
  const tipo = Number(elemento?.id_tipo_contrato);
  if (Number.isInteger(tipo) && tipo > MAX_TIPO_CONTRATO_SERVICIO) {
    return true;
  }
  const texto = String(elemento?.tipo_contrato ?? "").toLowerCase();
  return [
    "vida",
    "seguro transporte",
    "seguro de transporte",
    "mortuorio",
    "funerario",
  ].some((k) => texto.includes(k));
};

const formatearFecha = (valor) => {
  if (valor == null || valor === "") return null;

  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    const d = String(valor.getDate()).padStart(2, "0");
    const m = String(valor.getMonth() + 1).padStart(2, "0");
    const y = valor.getFullYear();
    return `${d}-${m}-${y}`;
  }

  const texto = String(valor).trim();
  const matchIso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    const [, y, m, d] = matchIso;
    return `${d}-${m}-${y}`;
  }

  const matchLatam = texto.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (matchLatam) {
    const [, d, m, y] = matchLatam;
    return `${d}-${m}-${y}`;
  }

  const parsed = new Date(texto);
  if (!Number.isNaN(parsed.getTime())) {
    const d = String(parsed.getDate()).padStart(2, "0");
    const m = String(parsed.getMonth() + 1).padStart(2, "0");
    const y = parsed.getFullYear();
    return `${d}-${m}-${y}`;
  }

  return texto;
};

const obtenerValorColumna = (demanda, campo) => {
  if (campo === "tipo_contrato") {
    const clasificacion = obtenerClasificacionDemanda(demanda);
    if (clasificacion !== "—") return clasificacion;
    const valorTipo = demanda?.tipo_contrato;
    if (valorTipo == null || String(valorTipo).trim() === "") return "—";
    return String(valorTipo);
  }

  if (campo === "fecha_emision") {
    for (const clave of CAMPOS_FECHA) {
      const formateada = formatearFecha(demanda?.[clave]);
      if (formateada) return formateada;
    }
    return "—";
  }

  if (campo === "motivo_demanda") {
    const motivo = demanda?.motivo_demanda ?? demanda?.descripcion_incidente;
    if (motivo == null || String(motivo).trim() === "") return "—";
    return String(motivo);
  }

  if (campo === "estado_demanda") {
    for (const clave of CAMPOS_ESTADO) {
      const valorEstado = demanda?.[clave];
      if (valorEstado != null && String(valorEstado).trim() !== "") {
        return String(valorEstado);
      }
    }
    return "Registrada";
  }

  const valor = demanda?.[campo];
  if (valor == null || String(valor).trim() === "") return "—";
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
  overlayModal: {
    position: "fixed",
    inset: 0,
    zIndex: 500,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "1rem",
  },
  cajaModal: {
    backgroundColor: "#111827",
    color: "#f8fafc",
    padding: "1.5rem",
    borderRadius: "10px",
    border: "1px solid #1f2937",
    maxWidth: "34rem",
    width: "100%",
    boxShadow: "0 20px 45px rgba(0, 0, 0, 0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  filaDetalle: {
    margin: 0,
    fontSize: "0.9rem",
    color: "#e2e8f0",
    lineHeight: 1.45,
    overflowWrap: "anywhere",
  },
  btnCerrarModal: {
    marginTop: "0.5rem",
    padding: "0.6rem 1.1rem",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    fontWeight: 600,
    fontSize: "0.85rem",
    cursor: "pointer",
    alignSelf: "flex-end",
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
  errorBaseDatos = false,
}) => {
  const [demandasLocales, setDemandasLocales] = useState(
    Array.isArray(datosIniciales) ? datosIniciales : [],
  );
  const [demandaSeleccionada, setDemandaSeleccionada] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [filaHover, setFilaHover] = useState(null);
  const [empresaHover, setEmpresaHover] = useState("");
  const [filtroTipo, setFiltroTipo] = useState(
    vistaActiva === "servicios" || vistaActiva === "seguros"
      ? vistaActiva
      : null,
  );
  const [eliminandoClave, setEliminandoClave] = useState(null);
  const [sinBaseDatosLocal, setSinBaseDatosLocal] = useState(false);
  const [ocultadoPorUsuario, setOcultadoPorUsuario] = useState(false);
  const [errorAccion, setErrorAccion] = useState("");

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
    setDemandasLocales(Array.isArray(datosIniciales) ? datosIniciales : []);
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

  useEffect(() => {
    loadingDataRef.current = loadingData;
  }, [loadingData]);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    const manejarActualizacion = () => {
      loadingDataRef.current?.(true);
    };

    socket.on("actualizar-tabla", manejarActualizacion);
    socket.on("actualizar-contratos", manejarActualizacion);

    return () => {
      socket.off("actualizar-tabla", manejarActualizacion);
      socket.off("actualizar-contratos", manejarActualizacion);
    };
  }, []);

  useEffect(() => {
    if (vistaActivaPreviaRef.current === vistaActiva) return;
    vistaActivaPreviaRef.current = vistaActiva;

    if (seleccionManualRef.current) {
      seleccionManualRef.current = false;
      return;
    }

    if (vistaActiva === "servicios" || vistaActiva === "seguros") {
      setFiltroTipo(vistaActiva);
    }
  }, [vistaActiva]);

  const esServicios = filtroTipo === "servicios";
  const esSeguros = filtroTipo === "seguros";
  const esGeneral = !esServicios && !esSeguros;

  const mostrarAcciones = Boolean(botones) && !Boolean(contenedorTabla);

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

  const aplicarVista = useCallback(
    (objetivo) => {
      seleccionManualRef.current = true;
      salirHover();
      setTextosFiltrados?.("");

      const siguiente = objetivo ?? null;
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
      salirHover,
      setTextosFiltrados,
      setListadoDeSeguros,
      setListadoDeServicios,
      onCambiarVista,
    ],
  );

  const seleccionarVista = useCallback(
    (objetivo) => {
      aplicarVista(objetivo ?? null);
    },
    [aplicarVista],
  );

  const irAGeneralEnDobleClick = useCallback(
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      aplicarVista(null);
    },
    [aplicarVista],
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
      return true;
    };

    return (demandasLocales ?? []).filter((elemento) => {
      if (!elemento || typeof elemento !== "object") return false;
      if (!coincideTipo(elemento)) return false;
      if (!termino) return true;

      return CAMPOS_BUSQUEDA.some((campo) => {
        const valorCampo =
          campo === "tipo_contrato"
            ? `${obtenerClasificacionDemanda(elemento)} ${obtenerValorColumna(elemento, campo)}`
            : obtenerValorColumna(elemento, campo);
        return String(valorCampo ?? "")
          .toLowerCase()
          .includes(termino);
      });
    });
  }, [demandasLocales, textFiltrado, esServicios, esSeguros]);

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
      loadingDataRef.current?.(true);
    };

    document.addEventListener("keyup", manejarTeclado);
    return () => document.removeEventListener("keyup", manejarTeclado);
  }, [modalAbierto, cerrarModal]);

  const obtenerDemanda = useCallback(async (demandaReferencia) => {
    if (!demandaReferencia) return null;
    const idApi = obtenerIdApi(demandaReferencia);

    if (idApi === null) {
      return demandaReferencia;
    }

    try {
      const { data } = await axios.get(`/API/ctss_demandas/${idApi}`);
      setSinBaseDatosLocal(false);
      setOcultadoPorUsuario(false);
      const candidato = Array.isArray(data) ? data[0] : data;
      return candidato
        ? { ...demandaReferencia, ...candidato }
        : demandaReferencia;
    } catch (error) {
      if (error?.code === "ERR_NETWORK") {
        setSinBaseDatosLocal(true);
        setOcultadoPorUsuario(false);
      }
      return demandaReferencia;
    }
  }, []);

  const verDemanda = useCallback(
    async (demandaFila) => {
      if (!demandaFila) return;
      salirHover();
      const demanda = await obtenerDemanda(demandaFila);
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
    async (demandaFila, claveFila) => {
      if (!demandaFila || eliminandoClave !== null) return;

      const idApi = obtenerIdApi(demandaFila);
      setEliminandoClave(claveFila);
      setErrorAccion("");
      salirHover();

      try {
        if (
          idApi === null ||
          idApi === undefined ||
          String(idApi).trim() === ""
        ) {
          throw new Error(
            "No se encontró un ID válido para eliminar la demanda.",
          );
        }

        await axios.delete(
          `/API/ctss_demandas/${encodeURIComponent(String(idApi).trim())}`,
        );
        setSinBaseDatosLocal(false);
        setOcultadoPorUsuario(false);

        setDemandasLocales((prev) =>
          (prev ?? []).filter(
            (item, idx) => obtenerClaveFila(item, idx) !== claveFila,
          ),
        );

        if (socket.connected) {
          socket.emit("actualizar-tabla");
          socket.emit("actualizar-contratos");
        }

        activarEliminar([demandaFila]);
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

        loadingDataRef.current?.(true);
      } catch (error) {
        const status = error?.response?.status;
        const mensajeBackend =
          error?.response?.data?.error || error?.response?.data?.message;
        setErrorAccion(
          mensajeBackend ||
            (status === 404
              ? `No se encontró el endpoint o registro (404) al eliminar ID "${idApi}".`
              : error?.message || "No se pudo eliminar la demanda."),
        );
        if (error?.code === "ERR_NETWORK") {
          setSinBaseDatosLocal(true);
          setOcultadoPorUsuario(false);
        }
      } finally {
        setEliminandoClave(null);
      }
    },
    [
      eliminandoClave,
      salirHover,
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

  const tituloLista = esGeneral
    ? "Demandas · General"
    : esServicios
      ? "Demandas · Servicios"
      : "Demandas · Seguros";

  const textoSinRegistros = esGeneral
    ? "No hay demandas registradas."
    : esServicios
      ? "No hay demandas de servicios registradas."
      : "No hay demandas de seguros registradas.";

  const mensajeVacio = textFiltrado ? (
    <>
      Sin resultados para{" "}
      <strong>
        "
        {textFiltrado.length > 24
          ? `${textFiltrado.substring(0, 24)}...`
          : textFiltrado}
        "
      </strong>
    </>
  ) : (
    textoSinRegistros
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

  const idModal = demandaSeleccionada
    ? obtenerIdApi(demandaSeleccionada)
    : null;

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
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-demanda"
          style={ui.overlayModal}
          onClick={cerrarModal}
        >
          <section style={ui.cajaModal} onClick={(e) => e.stopPropagation()}>
            <h2 id="titulo-modal-demanda" style={ui.title}>
              {mostrarEditarModal ? "Editar" : "Detalle de"} Demanda
              {idModal !== null ? ` #${idModal}` : ""}
              {demandaSeleccionada.razon_social
                ? ` · ${demandaSeleccionada.razon_social}`
                : ""}
            </h2>
            <p style={ui.filaDetalle}>
              <strong>Servicio / Seguro:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "tipo_contrato")}
            </p>
            <p style={ui.filaDetalle}>
              <strong>Motivo:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "motivo_demanda")}
            </p>
            <p style={ui.filaDetalle}>
              <strong>Estado:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "estado_demanda")}
            </p>
            <p style={ui.filaDetalle}>
              <strong>Fecha de emisión:</strong>{" "}
              {obtenerValorColumna(demandaSeleccionada, "fecha_emision")}
            </p>
            <button
              type="button"
              style={ui.btnCerrarModal}
              onClick={cerrarModal}
            >
              Cerrar
            </button>
          </section>
        </section>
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

          {redireccionarNuevoContrato && buttonText && (
            <button
              type="button"
              style={ui.btnNuevo}
              onClick={() => {
                salirHover();
                redireccionarNuevoContrato();
              }}
            >
              {buttonText}
            </button>
          )}
        </section>

        <section style={ui.controlsBar}>
          <section style={ui.leftControls}>
            {mostrarAcciones && botones && (
              <>
                <button
                  type="button"
                  style={ui.pillBtn(esGeneral)}
                  onClick={() => seleccionarVista(null)}
                >
                  General
                </button>
                <button
                  type="button"
                  style={ui.pillBtn(esServicios)}
                  onClick={() => seleccionarVista("servicios")}
                  onDoubleClick={irAGeneralEnDobleClick}
                >
                  Servicios
                </button>
                <button
                  type="button"
                  style={ui.pillBtn(esSeguros)}
                  onClick={() => seleccionarVista("seguros")}
                >
                  Seguros
                </button>
              </>
            )}

            <button
              type="button"
              style={ui.btnRefresh}
              onClick={() => loadingDataRef.current?.(true)}
            >
              Actualizar
            </button>
          </section>

          <section style={ui.searchBox}>
            {esSeguros ? (
              <BuscadorDemandasSeguros
                textFiltrado={textFiltrado}
                setTextosFiltrados={setTextosFiltrados}
                textosFiltrados={setTextosFiltrados}
              />
            ) : (
              <BuscadorDemandasServicios
                textFiltrado={textFiltrado}
                setTextosFiltrados={setTextosFiltrados}
                textosFiltrados={setTextosFiltrados}
                modo={esServicios ? "servicios" : "general"}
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
                ? elementosFiltrados.map((demanda, indice) => {
                    const claveFila = obtenerClaveFila(demanda, indice);
                    const estaHovered = filaHover === indice;
                    const estaEliminando = eliminandoClave === claveFila;

                    return (
                      <tr
                        key={claveFila}
                        style={ui.tr(estaHovered)}
                        onClick={() => verDemanda(demanda)}
                        onMouseEnter={() => entrarFila(indice)}
                        onMouseLeave={salirHover}
                      >
                        {COLUMNAS.map(({ campo }) => (
                          <td
                            key={campo}
                            style={ui.td}
                            title={obtenerValorColumna(demanda, campo)}
                          >
                            {obtenerValorColumna(demanda, campo)}
                          </td>
                        ))}

                        {mostrarAcciones && (
                          <td style={ui.tdActions}>
                            <section style={ui.actionsGroup}>
                              <button
                                type="button"
                                disabled={estaEliminando}
                                style={ui.btnDelete}
                                onMouseEnter={() => entrarAccion(indice)}
                                onMouseLeave={salirHover}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  eliminarDemanda(demanda, claveFila);
                                }}
                              >
                                {estaEliminando ? "Eliminando..." : "Eliminar"}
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

      {errorAccion && (
        <aside role="alert" style={ui.floatingBanner}>
          <span>{errorAccion}</span>
          <button
            type="button"
            style={ui.floatingCloseBtn}
            onClick={() => setErrorAccion("")}
          >
            Cerrar
          </button>
        </aside>
      )}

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

export default ListadoDemandas;
