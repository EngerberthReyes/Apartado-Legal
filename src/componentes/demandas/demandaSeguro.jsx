"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import axios from "axios";
import { useForm } from "react-hook-form";
import stylesContrato from "./styles-nuevademanda.module.css";
import { NotificacionCreacion } from "./notificaciones/notificaciones-amarillas.jsx";

const TAMANO_MAX_FIRMA = 5 * 1024 * 1024; // 5 MB
const SIN_SERVICIO = "Seguro No Seleccionado";

/* -------------------------------------------------------------------------- */
/*  Configuración por tipo de seguro para demandas                            */
/* -------------------------------------------------------------------------- */
const SEGUROS_DEMANDA = {
  Vida: {
    idTipo: 4,
    titulo: "Demanda Para Seguros de Vida",
    prestadores: "Prestadores del Seguro de Vida",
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
    prestadores: "Prestadores del Seguro de Transporte",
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
    prestadores: "Prestadores de los Seguros Mortuorios",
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

/* -------------------------------------------------------------------------- */
/*  Utilidades                                                                */
/* -------------------------------------------------------------------------- */
const fechaLocalHoy = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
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
    textAlign: "center",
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

/* -------------------------------------------------------------------------- */
/*  Subcomponentes                                                            */
/* -------------------------------------------------------------------------- */
const Clausula = ({ titulo, children, style }) => (
  <section
    className={stylesContrato.sectionParteUno}
    style={{ ...ui.card, ...style }}
  >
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

/* -------------------------------------------------------------------------- */
/*  Componente principal                                                      */
/* -------------------------------------------------------------------------- */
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
    defaultValues: { tipo_empresa: "", firma_representante_legal: "" },
  });

  const config = SEGUROS_DEMANDA[opcionSeguro];
  const fechaActual = useMemo(fechaLocalHoy, []);

  const [seguros, setSeguros] = useState([]);
  const [representantes, setRepresentantes] = useState([]);
  const [firmaArchivo, setFirmaArchivo] = useState(null);
  const [firmaPreview, setFirmaPreview] = useState(null);
  const [errorFirma, setErrorFirma] = useState("");
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);

  const empresaSeleccionada = watch("tipo_empresa");
  const representanteSeleccionado = watch("firma_representante_legal");
  const fechaInicio = watch("fecha_inicio");

  const empresaEncontrada = seguros.find(
    (s) => s.razon_social === empresaSeleccionada,
  );

  const representanteActual = representantes.find(
    (r) => r.nombre === representanteSeleccionado,
  );

  useEffect(() => {
    let cancelado = false;

    reset({ tipo_empresa: "", firma_representante_legal: "" });
    setSeguros([]);
    setRepresentantes([]);
    setFirmaArchivo(null);
    setErrorFirma("");
    setErrorEnvio("");

    if (!config) return;

    const cargar = async () => {
      const [resEmpresas, resRepresentantes] = await Promise.allSettled([
        axios.get(`/API/ctss_tipos_seguros/${config.idTipo}`),
        axios.get(`/API/ctss_representantes_legales/${config.idTipo}`),
      ]);

      if (cancelado) return;

      if (resEmpresas.status === "fulfilled") {
        setSeguros(resEmpresas.value.data ?? []);
      } else {
        console.error("Error al cargar los prestadores:", resEmpresas.reason);
      }

      if (resRepresentantes.status === "fulfilled") {
        setRepresentantes(resRepresentantes.value.data ?? []);
      }
    };

    cargar();
    return () => {
      cancelado = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opcionSeguro]);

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
      setRepresentantes(data ?? []);
    } catch (error) {
      console.error("Error al cargar los representantes:", error);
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
      setErrorFirma(
        "No se pudo leer el archivo seleccionado. Inténtelo de nuevo.",
      );
    }
  };

  const cerrarFormulario = () => {
    setFirmaArchivo(null);
    if (typeof actualizarVisibilidadContenedor === "function") {
      if (contratoServicioDom) {
        actualizarVisibilidadContenedor(contratoServicioDom, false);
      }
      if (contratoSeguroDom) {
        actualizarVisibilidadContenedor(contratoSeguroDom, false);
      }
    }
    reset();
    if (typeof redireccionarNuevoContrato === "function") {
      redireccionarNuevoContrato();
    }
  };

  const cancelar = () => {
    if (typeof setOpcionServicio === "function") {
      setOpcionServicio("Tipo de Seguro");
    }
    cerrarFormulario();
  };

  const onSubmit = async (datos) => {
    if (!empresaEncontrada) {
      setErrorEnvio(
        "Solo puede demandar a una empresa registrada que cuente con contrato.",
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

      const fechaIncidenteFinal =
        datos.fecha_incidente || datos.fecha_inicio || fechaLocalHoy();

      await axios.post("/API/ctss_demandas", {
        ...datos,
        id_empresa: empresaEncontrada.id_empresa,
        fecha_incidente: fechaIncidenteFinal,
        fecha_emision: datos.fecha_emision || fechaLocalHoy(),
        descripcion_incidente:
          datos.descripcion_incidente ||
          `Demanda por ${config.etiquetaTipo} contra ${empresaSeleccionada}`,
        firma_paquete_turistico: dataImagen?.url ?? `/${firmaArchivo.name}`,
        tipo_contrato: opcionSeguro,
      });

      if (typeof setOpcionServicio === "function") {
        setOpcionServicio("Tipo de Seguro");
      }
      cerrarFormulario();
      if (typeof loadingData === "function") {
        loadingData(true);
      }
    } catch (error) {
      console.error("Error al registrar demanda:", error);
      console.error("Detalle del error:", {
        name: error?.name,
        message: error?.message,
        code: error?.code,
        status: error?.response?.status,
        data: error?.response?.data,
      });
      setErrorEnvio(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          error?.message ||
          "No se pudo registrar la demanda. Revise los datos e inténtelo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  };

  if (!config) return null;

  const { clausulaI, clausulaII, clausulaIII, clausulaVI } = config;
  const nombreEmpresa = empresaSeleccionada || SIN_SERVICIO;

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
            Seleccione el prestador y el representante legal para desplegar las
            cláusulas de la demanda.
          </p>
        </header>

        <Clausula titulo="Identificación de las Partes">
          <p className={stylesContrato.p} style={ui.row}>
            <span>{config.prestadores}:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              {...register("tipo_empresa", {
                required: "Seleccione el prestador del seguro",
                onChange: (e) => {
                  setValue("firma_representante_legal", "");
                  cargarRepresentantes(e.target.value);
                },
              })}
            >
              <option value="">Seleccione</option>
              {seguros.map((s, i) => (
                <option key={s.id_empresa ?? i} value={s.razon_social}>
                  {s.razon_social}
                </option>
              ))}
            </select>
          </p>
          <ErrorCampo error={errors.tipo_empresa} />

          {empresaSeleccionada && !empresaEncontrada && (
            <ErrorCampo
              error={{
                message:
                  "La empresa seleccionada no está registrada en el sistema.",
              }}
            />
          )}

          <p className={stylesContrato.p} style={ui.row}>
            <span>Tipo de Seguro:</span>
            <strong>{config.etiquetaTipo}</strong>
          </p>

          <p className={stylesContrato.p} style={ui.row}>
            <span>Representante Legal:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              {...register("firma_representante_legal", {
                required: "Seleccione el representante legal",
              })}
            >
              <option value="">Seleccione</option>
              {representantes.map((r, i) => (
                <option key={r.id_representante_legal ?? i} value={r.nombre}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </p>
          <ErrorCampo error={errors.firma_representante_legal} />

          <p className={stylesContrato.p} style={ui.row}>
            <span>Parte Demandante:</span>
            <strong>Paquetes Turísticos</strong>
          </p>
        </Clausula>

        {representanteSeleccionado && (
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
                <span
                  style={empresaSeleccionada ? ui.activeTag : ui.pendingTag}
                >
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
                    {representanteActual?.firma_representante_legal ? (
                      <Image
                        src={representanteActual.firma_representante_legal}
                        alt={`Firma de ${representanteActual.nombre}`}
                        title={representanteActual.nombre}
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
                    id="firmaPaquetesTuristicosDemanda"
                    type="file"
                    accept=".png, .jpg, .jpeg"
                    onChange={manejarArchivoFirma}
                    style={{ display: "none" }}
                  />
                  <label
                    className={stylesContrato.boton}
                    htmlFor="firmaPaquetesTuristicosDemanda"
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
