"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import axios from "axios";
import { useForm } from "react-hook-form";
import stylesContrato from "./styles-nuevademanda.module.css";
import { NotificacionCreacion } from "./notificaciones/notificaciones-amarillas.jsx";

const TAMANO_MAX_FIRMA = 5 * 1024 * 1024; // 5 MB
const SIN_SERVICIO = "Seguro No Seleccionado";

const SEGUROS_DEMANDA = {
  Vida: {
    idTipo: 4,
    titulo: "Demanda Para Seguros de Vida",
    prestadores: "Prestadores del Seguro de Vida (Con Contrato)",
    etiquetaTipo: "Vida",
    aplicaA: "Esta demanda de seguros de vida se dirige a",
    clausulaI: {
      titulo: "Motivo de la Demanda en Seguro de Vida",
      intro:
        "El Demandante expone incumplimientos o controversias relacionadas con el seguro de vida, incluyendo:",
      items: [
        "Incumplimiento en el beneficio por fallecimiento.",
        "Incumplimiento en beneficios adicionales por accidentes.",
        "Incumplimiento en beneficios por enfermedades graves.",
      ],
    },
    clausulaII: {
      titulo: "Hechos y Pretensiones Esperadas",
      intro:
        "Las pretensiones esperadas en esta demanda de seguro de vida son:",
      items: [
        "Cumplimiento de Cobertura de Fallecimiento: Exigir la entrega de la suma asegurada correspondiente a los beneficiarios designados.",
        "Cumplimiento de Beneficios Adicionales: Exigir las coberturas pactadas por fallecimiento accidental, enfermedades críticas o invalidez total y permanente.",
        "Restitución de Asistencia en Vida: Exigir el restablecimiento de los servicios de asistencia médica y bienestar acordados.",
        "Revisión de Pagos y Primas: Aclarar o ajustar los pagos realizados conforme a los términos del contrato.",
        "Atención Oportuna de Reclamación: Exigir respuesta y trámite efectivo del expediente de reclamación.",
        "Resarcimiento por Daños: Proteger la seguridad financiera afectada por el incumplimiento.",
      ],
    },
    clausulaIII: {
      titulo: "Capacidad Máxima de Personas en el Seguro",
      texto:
        "Este seguro indica una cantidad máxima de personas aseguradas de:",
    },
    sujetoPago: "El Seguro",
    clausulaVI: {
      titulo: "Período de Vigencia Reclamado",
      texto: "El período de vigencia reclamado abarca desde el",
    },
    tituloIncumplimiento: "Cláusula de Incumplimiento y Sanciones",
  },

  "Seguro Transporte": {
    idTipo: 5,
    titulo: "Demanda Para Seguros de Transportes",
    prestadores: "Prestadores del Seguro de Transporte (Con Contrato)",
    etiquetaTipo: "Transporte",
    aplicaA: "Esta demanda de seguros de transporte se dirige a",
    clausulaI: {
      titulo: "Motivo de la Demanda en Seguro de Transporte",
      intro:
        "Se reclama el incumplimiento de coberturas y compromisos del seguro de transporte, tales como:",
      items: [
        "Falta de asistencia ante necesidades o incidencias en el transporte.",
      ],
    },
    clausulaII: {
      titulo: "Hechos y Pretensiones Esperadas",
      intro: "Los resultados esperados de esta demanda de transporte son:",
      items: [
        "Atención y compensación por inconvenientes ocurridos con el transporte durante el viaje.",
      ],
    },
    clausulaIII: {
      titulo: "Capacidad Máxima de Medios de Transporte",
      texto:
        "El seguro indica una cantidad máxima de medios de transporte asegurados de:",
    },
    sujetoPago: "El Seguro",
    clausulaVI: {
      titulo: "Período de Vigencia Reclamado",
      texto:
        "El período de vigencia del seguro de transporte reclamado va desde el",
    },
    tituloIncumplimiento: "Cláusulas de Incumplimiento",
  },

  Mortuorio: {
    idTipo: 6,
    titulo: "Demanda Para Seguros Mortuorios",
    prestadores: "Prestadores de los Seguros Mortuorios (Con Contrato)",
    etiquetaTipo: "Mortuorio",
    aplicaA: "Esta demanda de seguros mortuorios se dirige a",
    clausulaI: {
      titulo: "Motivo de la Demanda en Seguro Mortuorio",
      intro:
        "Se reclama el incumplimiento de los compromisos y estándares del seguro mortuorio, incluyendo:",
      items: [
        "Falta o deficiencia en el suministro de ataúdes y urnas acordados.",
        "Deficiencias en limpieza e higiene en las áreas de servicios funerarios.",
        "Falta de atención profesional y oportuna durante el proceso funerario.",
        "Incumplimiento de seguridad en la manipulación o traslado de restos mortales.",
      ],
    },
    clausulaII: {
      titulo: "Hechos y Pretensiones Esperadas",
      intro:
        "Las pretensiones esperadas en esta demanda de seguro mortuorio son:",
      items: [
        "Cumplimiento de Calidad Funeraria: Exigir el respeto a los estándares pactados en la preparación y atención.",
        "Cumplimiento de Opciones Contratadas: Exigir la ejecución de los servicios y paquetes acordados.",
        "Atención Respetuosa y Oportuna: Exigir trato diligente hacia los familiares y beneficiarios.",
        "Condiciones Adecuadas en Instalaciones: Exigir entornos limpios, seguros y acordes al servicio.",
      ],
    },
    clausulaIII: {
      titulo: "Capacidad Máxima de Personas en el Seguro",
      texto:
        "Este seguro indica una cantidad máxima de personas aseguradas de:",
    },
    sujetoPago: "El Seguro",
    clausulaVI: {
      titulo: "Período de Vigencia Reclamado",
      texto:
        "El período de vigencia del seguro mortuorio reclamado va desde el",
    },
    tituloIncumplimiento: "Cláusulas de Incumplimiento",
  },
};

const fechaLocalHoy = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

const extraerLista = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) {
    return Array.isArray(payload[0]) ? payload[0] : payload;
  }
  for (const clave of [
    "data",
    "rows",
    "resultados",
    "empresas",
    "representantes",
  ]) {
    if (Array.isArray(payload[clave])) return payload[clave];
  }
  return [];
};

const obtenerNombreRepresentante = (r) =>
  r?.nombre ?? r?.nombre_completo ?? r?.representante_legal ?? "";

const resolverUrlFirma = (valor) => {
  if (!valor || typeof valor !== "string") return "";
  const limpio = valor.trim();
  if (!limpio) return "";
  if (
    limpio.startsWith("/") ||
    limpio.startsWith("http://") ||
    limpio.startsWith("https://")
  ) {
    return limpio;
  }
  const nombreArchivo = limpio.split("/").pop();
  return `/Firmas_de_Representantes_Subidos/${encodeURIComponent(nombreArchivo)}`;
};

const ui = {
  shell: {
    maxWidth: "940px",
    margin: "1.5rem auto",
    padding: "1.5rem",
    borderRadius: "18px",
    backgroundColor: "#0c1220",
    color: "#f1f5f9",
    border: "1px solid #1e293b",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
    fontFamily: "inherit",
    boxSizing: "border-box",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    width: "100%",
    minWidth: 0,
  },
  hero: {
    padding: "1.5rem",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #172554 0%, #0f172a 100%)",
    border: "1px solid #2563eb55",
  },
  badge: {
    display: "inline-block",
    padding: "0.25rem 0.75rem",
    borderRadius: "999px",
    fontSize: "0.75rem",
    fontWeight: 700,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    backgroundColor: "#2563eb33",
    color: "#93c5fd",
    border: "1px solid #3b82f666",
    marginBottom: "0.6rem",
  },
  title: {
    margin: 0,
    fontSize: "1.55rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  subtitle: {
    margin: "0.45rem 0 0",
    fontSize: "0.92rem",
    color: "#cbd5e1",
  },
  card: {
    padding: "1.35rem 1.5rem",
    borderRadius: "14px",
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    display: "flex",
    flexDirection: "column",
    gap: "0.85rem",
    boxSizing: "border-box",
    minWidth: 0,
    maxWidth: "100%",
    overflowWrap: "anywhere",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.08rem",
    fontWeight: 600,
    color: "#f8fafc",
    paddingBottom: "0.6rem",
    borderBottom: "1px solid #1f2937",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.65rem",
    margin: 0,
    lineHeight: 1.6,
    color: "#e2e8f0",
  },
  input: {
    backgroundColor: "#060913",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: "8px",
    padding: "0.5rem 0.75rem",
    fontSize: "0.95rem",
    minWidth: "11rem",
    outline: "none",
  },
  list: {
    margin: 0,
    paddingLeft: "1.35rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
    color: "#cbd5e1",
    lineHeight: 1.55,
    overflowWrap: "anywhere",
  },
  pendingTag: {
    backgroundColor: "#f59e0b22",
    color: "#fcd34d",
    border: "1px solid #f59e0b66",
    borderRadius: "6px",
    padding: "0.1rem 0.55rem",
    fontWeight: 600,
  },
  activeTag: {
    color: "#ffffff",
    fontWeight: 700,
  },
  signaturesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "1.2rem",
  },
  sigCard: {
    padding: "1.2rem",
    borderRadius: "12px",
    backgroundColor: "#0b1120",
    border: "1px solid #1e293b",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.85rem",
    minWidth: 0,
  },
  sigBox: {
    width: "100%",
    minHeight: "135px",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    padding: "0.6rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
  },
  sigPlaceholder: {
    color: "#64748b",
    fontSize: "0.88rem",
    textAlign: "center",
  },
  sigLabel: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: 600,
    justifyContent: "center",
    color: "#e2e8f0",
    overflowWrap: "anywhere",
  },
  uploadBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0.55rem 1rem",
    borderRadius: "8px",
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    border: "none",
    maxWidth: "100%",
    textAlign: "center",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "0.9rem",
    marginTop: "0.25rem",
  },
  btnCancel: {
    padding: "0.7rem 1.35rem",
    borderRadius: "10px",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    border: "1px solid #475569",
    fontWeight: 600,
    cursor: "pointer",
    minWidth: "13rem",
  },
  btnSubmit: {
    padding: "0.7rem 1.5rem",
    borderRadius: "10px",
    backgroundColor: "#16a34a",
    color: "#ffffff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
    minWidth: "13rem",
  },
  error: {
    margin: 0,
    fontSize: "0.86rem",
    color: "#fca5a5",
  },
  errorBanner: {
    margin: 0,
    padding: "0.8rem 1rem",
    borderRadius: "10px",
    backgroundColor: "#ef444422",
    border: "1px solid #ef444466",
    color: "#fecaca",
    fontSize: "0.9rem",
    textAlign: "center",
  },
};

const Clausula = ({ titulo, children }) => (
  <section className={stylesContrato.sectionParteUno} style={ui.card}>
    <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
      {titulo}
    </h2>
    {children}
  </section>
);

const ErrorCampo = ({ error }) =>
  error ? (
    <p className={stylesContrato.errorInput} style={ui.error}>
      {error.message}
    </p>
  ) : null;

const DemandaSeguro = ({
  actualizarVisibilidadContenedor,
  contratoSeguroDom,
  contratoServicioDom,
  redireccionarNuevoContrato,
  setOpcionServicio,
  opcionSeguro,
  loadingData,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      tipo_empresa: "",
      firma_representante_legal: "",
      id_metodo_pago: "Transferencia",
    },
  });

  const config = SEGUROS_DEMANDA[opcionSeguro];
  const fechaActual = useMemo(fechaLocalHoy, []);

  const [empresasContratadas, setEmpresasContratadas] = useState([]);
  const [representantes, setRepresentantes] = useState([]);
  const [cargandoEmpresas, setCargandoEmpresas] = useState(false);
  const [firmaArchivo, setFirmaArchivo] = useState(null);
  const [firmaPreview, setFirmaPreview] = useState(null);
  const [errorFirma, setErrorFirma] = useState("");
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);

  const empresaSeleccionada = watch("tipo_empresa");
  const representanteSeleccionado = watch("firma_representante_legal");
  const fechaInicio = watch("fecha_inicio");

  const segurosDisponibles = useMemo(() => {
    const vistos = new Set();
    return empresasContratadas.filter((s) => {
      const razon =
        typeof s?.razon_social === "string" ? s.razon_social.trim() : "";
      if (!s?.id_empresa || !razon) return false;
      const clave = razon.toLowerCase();
      if (vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    });
  }, [empresasContratadas]);

  const empresaEncontrada = useMemo(
    () =>
      segurosDisponibles.find(
        (s) => s.razon_social.trim() === (empresaSeleccionada ?? "").trim(),
      ) ?? null,
    [segurosDisponibles, empresaSeleccionada],
  );

  const representanteActual = representantes.find(
    (r) => obtenerNombreRepresentante(r) === representanteSeleccionado,
  );

  useEffect(() => {
    let cancelado = false;

    reset({
      tipo_empresa: "",
      firma_representante_legal: "",
      id_metodo_pago: "Transferencia",
    });
    setEmpresasContratadas([]);
    setRepresentantes([]);
    setFirmaArchivo(null);
    setFirmaPreview(null);
    setErrorFirma("");
    setErrorEnvio("");

    if (!config?.idTipo) return;

    const cargarEmpresasContratadas = async () => {
      setCargandoEmpresas(true);
      try {
        const { data } = await axios.get(
          `/API/ctss_contratos/empresas_contratadas/${config.idTipo}`,
        );
        if (!cancelado) {
          setEmpresasContratadas(extraerLista(data));
        }
      } catch (error) {
        if (!cancelado) {
          console.error("Error al cargar aseguradoras contratadas:", error);
          setEmpresasContratadas([]);
        }
      } finally {
        if (!cancelado) {
          setCargandoEmpresas(false);
        }
      }
    };

    cargarEmpresasContratadas();
    return () => {
      cancelado = true;
    };
  }, [config, reset]);

  useEffect(() => {
    if (!firmaArchivo) {
      setFirmaPreview(null);
      return;
    }
    const url = URL.createObjectURL(firmaArchivo);
    setFirmaPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [firmaArchivo]);

  const cargarRepresentantes = async (razonSocial) => {
    setRepresentantes([]);
    if (!razonSocial) return;
    try {
      const { data } = await axios.get(
        `/API/ctss_representantes_legales/${encodeURIComponent(razonSocial)}`,
      );
      setRepresentantes(extraerLista(data));
    } catch (error) {
      console.error("Error al cargar representantes legales:", error);
      setRepresentantes([]);
    }
  };

  const manejarArchivoFirma = async (event) => {
    const archivo = event.target.files?.[0];
    if (!archivo) return;

    if (!/^image\/(png|jpe?g)$/.test(archivo.type)) {
      setErrorFirma("La firma debe ser una imagen PNG o JPG.");
      return;
    }
    if (archivo.size > TAMANO_MAX_FIRMA) {
      setErrorFirma("La firma no puede pesar más de 5 MB.");
      return;
    }

    try {
      const buffer = await archivo.arrayBuffer();
      const archivoEnMemoria = new File([buffer], archivo.name, {
        type: archivo.type,
        lastModified: Date.now(),
      });
      setErrorFirma("");
      setFirmaArchivo(archivoEnMemoria);
    } catch (error) {
      console.error("Error al leer el archivo en memoria:", error);
      setErrorFirma("No se pudo leer el archivo seleccionado.");
    }
  };

  const cerrarFormulario = () => {
    setFirmaArchivo(null);
    setFirmaPreview(null);
    if (contratoServicioDom) {
      actualizarVisibilidadContenedor?.(contratoServicioDom, false);
    }
    if (contratoSeguroDom) {
      actualizarVisibilidadContenedor?.(contratoSeguroDom, false);
    }
    reset();
    redireccionarNuevoContrato?.();
  };

  const cancelar = () => {
    setOpcionServicio?.("Tipo de Seguro");
    cerrarFormulario();
  };

  const onSubmit = async (datos) => {
    if (!empresaEncontrada) {
      setErrorEnvio(
        "Solo puede demandar a una empresa que cuente con contrato registrado.",
      );
      return;
    }
    if (representantes.length === 0) {
      setErrorEnvio("La empresa seleccionada no tiene representantes legales.");
      return;
    }
    if (!firmaArchivo) {
      setErrorFirma("Paquetes Turísticos aún no ha firmado.");
      return;
    }

    setErrorEnvio("");
    setEnviando(true);

    try {
      const formularioImagen = new FormData();
      formularioImagen.append("file", firmaArchivo);

      const { data: dataImagen } = await axios.post(
        "/API/ctss_contratos_imagenes",
        formularioImagen,
      );

      const nombreArchivoEncriptado =
        dataImagen?.filename ??
        (dataImagen?.url ? dataImagen.url.split("/").pop() : null) ??
        firmaArchivo.name;

      const fechaIncidenteFinal =
        datos.fecha_incidente || datos.fecha_inicio || fechaLocalHoy();

      await axios.post("/API/ctss_demandas", {
        ...datos,
        tipo_empresa: empresaEncontrada.razon_social.trim(),
        id_empresa: empresaEncontrada.id_empresa,
        id_tipo_contrato: config.idTipo,
        fecha_incidente: fechaIncidenteFinal,
        fecha_emision: datos.fecha_emision || fechaLocalHoy(),
        descripcion_incidente:
          datos.descripcion_incidente ||
          `Demanda por ${config.etiquetaTipo} contra ${empresaEncontrada.razon_social.trim()}`,
        firma_paquete_turistico: nombreArchivoEncriptado,
        tipo_contrato: opcionSeguro,
      });

      setOpcionServicio?.("Tipo de Seguro");
      cerrarFormulario();
      loadingData?.(true);
    } catch (error) {
      console.error("Error al registrar demanda:", error);
      setErrorEnvio(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "No se pudo registrar la demanda.",
      );
    } finally {
      setEnviando(false);
    }
  };

  if (!config) return null;

  const { clausulaI, clausulaII, clausulaIII, clausulaVI } = config;
  const nombreEmpresa = empresaEncontrada
    ? empresaEncontrada.razon_social.trim()
    : SIN_SERVICIO;
  const firmaRepresentanteUrl = resolverUrlFirma(
    representanteActual?.firma_representante_legal,
  );

  return (
    <section
      className={`contratoSeguro ${stylesContrato.contenedorInformacion}`}
      style={ui.shell}
    >
      <NotificacionCreacion
        weaActivaCreacion={enviando}
        estatusActivo={enviando}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate style={ui.form}>
        <header className={stylesContrato.contenedorTitulo} style={ui.hero}>
          <span style={ui.badge}>{config.etiquetaTipo}</span>
          <h1 className={stylesContrato.tituloHeader} style={ui.title}>
            {config.titulo}
          </h1>
          <p className={stylesContrato.p} style={ui.subtitle}>
            Solo se listan empresas que ya tienen contrato registrado en este
            seguro.
          </p>
        </header>

        <Clausula titulo="Identificación de las Partes">
          <p className={stylesContrato.p} style={ui.row}>
            <span>{config.prestadores}:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              disabled={cargandoEmpresas || segurosDisponibles.length === 0}
              {...register("tipo_empresa", {
                required: "Seleccione una empresa contratada del seguro",
                validate: (valor) =>
                  segurosDisponibles.some(
                    (s) => s.razon_social.trim() === (valor ?? "").trim(),
                  ) || "Solo puede demandar a una empresa con contrato.",
                onChange: (e) => {
                  const seleccion = e.target.value;
                  setValue("firma_representante_legal", "");
                  const existe = segurosDisponibles.some(
                    (s) => s.razon_social.trim() === seleccion.trim(),
                  );
                  if (existe) {
                    cargarRepresentantes(seleccion);
                  } else {
                    setRepresentantes([]);
                  }
                },
              })}
            >
              <option value="">
                {cargandoEmpresas
                  ? "Cargando empresas contratadas..."
                  : segurosDisponibles.length > 0
                    ? "Seleccione una empresa contratada"
                    : "No hay empresas contratadas"}
              </option>
              {segurosDisponibles.map((s) => {
                const razon = s.razon_social.trim();
                return (
                  <option key={s.id_empresa} value={razon}>
                    {razon}
                  </option>
                );
              })}
            </select>
          </p>
          <ErrorCampo error={errors.tipo_empresa} />

          <p className={stylesContrato.p} style={ui.row}>
            <span>Tipo de Seguro:</span>
            <strong>{config.etiquetaTipo}</strong>
          </p>

          <p className={stylesContrato.p} style={ui.row}>
            <span>Representante Legal:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              disabled={!empresaEncontrada || representantes.length === 0}
              {...register("firma_representante_legal", {
                required: "Seleccione el representante legal",
              })}
            >
              <option value="">
                {!empresaEncontrada
                  ? "Primero seleccione una empresa contratada"
                  : representantes.length > 0
                    ? "Seleccione"
                    : "Sin representantes registrados"}
              </option>
              {representantes.map((r, i) => {
                const nombre = obtenerNombreRepresentante(r);
                return (
                  <option
                    key={r.id_representante_legal ?? r.id ?? i}
                    value={nombre}
                  >
                    {nombre || `Representante #${i + 1}`}
                  </option>
                );
              })}
            </select>
          </p>
          <ErrorCampo error={errors.firma_representante_legal} />

          <p className={stylesContrato.p} style={ui.row}>
            <span>Parte Demandante:</span>
            <strong>Paquetes Turísticos</strong>
          </p>
        </Clausula>

        {empresaEncontrada && (
          <>
            <Clausula titulo={`Cláusula I: ${clausulaI.titulo}`}>
              <p className={stylesContrato.p} style={{ margin: 0 }}>
                {clausulaI.intro}
              </p>
              <ul style={ui.list}>
                {clausulaI.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className={stylesContrato.p} style={ui.row}>
                <span>{config.aplicaA}</span>
                <span style={empresaEncontrada ? ui.activeTag : ui.pendingTag}>
                  {nombreEmpresa}
                </span>
              </p>
            </Clausula>

            <Clausula titulo={`Cláusula II: ${clausulaII.titulo}`}>
              <p className={stylesContrato.p} style={{ margin: 0 }}>
                {clausulaII.intro}
              </p>
              <ul style={ui.list}>
                {clausulaII.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Clausula>

            <Clausula titulo={`Cláusula III: ${clausulaIII.titulo}`}>
              <p className={stylesContrato.p} style={ui.row}>
                <span>{clausulaIII.texto}</span>
                <input
                  placeholder="Ej. 25"
                  aria-label={clausulaIII.titulo}
                  className={stylesContrato.inputTexto}
                  style={{ ...ui.input, minWidth: "8rem" }}
                  type="number"
                  min="1"
                  {...register("cantidad_persona", {
                    required:
                      "Introduzca la cantidad de personas para este seguro",
                    min: {
                      value: 1,
                      message: "La cantidad debe ser mayor a 0",
                    },
                  })}
                />
                <span>.</span>
              </p>
              <ErrorCampo error={errors.cantidad_persona} />
            </Clausula>

            <Clausula titulo="Cláusula IV: Obligaciones de las Partes">
              <p className={stylesContrato.p} style={{ margin: 0 }}>
                Ambas partes deben responder conforme a los términos y
                obligaciones establecidos en el acuerdo.
              </p>
            </Clausula>

            <Clausula titulo="Cláusula V: Monto y Forma de Pago">
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <section className={stylesContrato.p} style={ui.row}>
                  <span>
                    {config.sujetoPago} contempla pagos registrados mediante:
                  </span>
                  <select
                    className={stylesContrato.opciones}
                    style={ui.input}
                    {...register("id_metodo_pago", { required: true })}
                  >
                    <option value="Transferencia">Transferencia</option>
                    <option value="Divisa">Divisa</option>
                  </select>
                </section>

                <section className={stylesContrato.p} style={ui.row}>
                  <span>Por un monto de:</span>
                  <input
                    min="0"
                    step="0.01"
                    className={stylesContrato.inputTexto}
                    style={{ ...ui.input, minWidth: "9rem" }}
                    type="number"
                    placeholder="0.00"
                    {...register("costo", {
                      required: "Introduzca el monto del seguro",
                      min: {
                        value: 0,
                        message: "El monto no puede ser negativo",
                      },
                    })}
                  />
                  <strong>$</strong>
                  <ErrorCampo error={errors.costo} />
                </section>
              </section>
            </Clausula>

            <Clausula titulo={`Cláusula VI: ${clausulaVI.titulo}`}>
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <section className={stylesContrato.p} style={ui.row}>
                  <span>{clausulaVI.texto}:</span>
                  <input
                    className={stylesContrato.inputTexto}
                    style={ui.input}
                    type="date"
                    min={fechaActual}
                    {...register("fecha_inicio", {
                      required: "Introduzca la fecha de inicio",
                      deps: ["fecha_fin"],
                      validate: (valor) => {
                        const fin = getValues("fecha_fin");
                        return (
                          !fin ||
                          valor <= fin ||
                          "La fecha de inicio no puede ser mayor que la fecha de fin"
                        );
                      },
                    })}
                  />
                  <ErrorCampo error={errors.fecha_inicio} />
                </section>

                <section className={stylesContrato.p} style={ui.row}>
                  <span>Hasta el:</span>
                  <input
                    className={stylesContrato.inputTexto}
                    style={ui.input}
                    type="date"
                    min={fechaInicio || fechaActual}
                    {...register("fecha_fin", {
                      required: "Introduzca la fecha de fin",
                      validate: (valor) => {
                        const inicio = getValues("fecha_inicio");
                        return (
                          !inicio ||
                          valor >= inicio ||
                          "La fecha de fin no puede ser menor que la fecha de inicio"
                        );
                      },
                    })}
                  />
                  <ErrorCampo error={errors.fecha_fin} />
                </section>
              </section>
            </Clausula>

            <Clausula titulo={`Cláusula VII: ${config.tituloIncumplimiento}`}>
              <p className={stylesContrato.p} style={{ margin: 0 }}>
                Ante el incumplimiento de lo pactado, se formaliza la presente
                demanda para exigir el cumplimiento y las responsabilidades
                correspondientes.
              </p>
            </Clausula>

            <Clausula titulo="Firmas">
              <section style={ui.signaturesGrid}>
                <section
                  className={stylesContrato.contenedorFirmaInterno}
                  style={ui.sigCard}
                >
                  <section style={ui.sigBox}>
                    {firmaRepresentanteUrl ? (
                      <Image
                        src={firmaRepresentanteUrl}
                        alt={`Firma de ${obtenerNombreRepresentante(representanteActual)}`}
                        title={obtenerNombreRepresentante(representanteActual)}
                        width={220}
                        height={120}
                        unoptimized
                        style={{ objectFit: "contain", maxHeight: "120px" }}
                      />
                    ) : (
                      <span style={ui.sigPlaceholder}>
                        {representanteSeleccionado
                          ? "Firma registrada no disponible"
                          : "Seleccione un representante legal"}
                      </span>
                    )}
                  </section>
                  <p className={stylesContrato.p} style={ui.sigLabel}>
                    Firma del Representante Legal
                  </p>
                </section>

                <section
                  className={stylesContrato.contenedorFirmaInterno}
                  style={ui.sigCard}
                >
                  <section style={ui.sigBox}>
                    {firmaPreview ? (
                      <Image
                        src={firmaPreview}
                        alt={
                          firmaArchivo?.name ?? "Firma de Paquetes Turísticos"
                        }
                        title={
                          firmaArchivo?.name ?? "Firma de Paquetes Turísticos"
                        }
                        width={220}
                        height={120}
                        unoptimized
                        style={{ objectFit: "contain", maxHeight: "120px" }}
                      />
                    ) : (
                      <span style={ui.sigPlaceholder}>
                        PNG o JPG (máx. 5 MB)
                      </span>
                    )}
                  </section>

                  <input
                    id="firmaPaquetesTuristicosDemandaSeguro"
                    type="file"
                    accept=".png, .jpg, .jpeg"
                    onChange={manejarArchivoFirma}
                    style={{ display: "none" }}
                  />
                  <label
                    className={stylesContrato.boton}
                    htmlFor="firmaPaquetesTuristicosDemandaSeguro"
                    style={ui.uploadBtn}
                  >
                    {firmaArchivo
                      ? `Cambiar firma (${firmaArchivo.name})`
                      : "Subir firma de Paquetes Turísticos"}
                  </label>

                  <ErrorCampo
                    error={errorFirma ? { message: errorFirma } : null}
                  />

                  <p className={stylesContrato.p} style={ui.sigLabel}>
                    Firma del Representante de Paquetes Turísticos
                  </p>
                </section>
              </section>
            </Clausula>

            {errorEnvio && (
              <p className={stylesContrato.errorInput} style={ui.errorBanner}>
                {errorEnvio}
              </p>
            )}

            <section style={ui.actions}>
              <button
                className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                style={ui.btnCancel}
                type="button"
                onClick={cancelar}
                disabled={enviando}
              >
                Cancelar Demanda
              </button>

              <button
                className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                style={ui.btnSubmit}
                type="submit"
                disabled={enviando}
              >
                {enviando ? "Registrando..." : "Registrar Demanda"}
              </button>
            </section>
          </>
        )}
      </form>
    </section>
  );
};

export default DemandaSeguro;
