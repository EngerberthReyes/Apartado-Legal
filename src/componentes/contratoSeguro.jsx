"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import axios from "axios";
import { useForm } from "react-hook-form";
import stylesContrato from "./styles-nuevocontrato.module.css";
import { NotificacionCreacion } from "./notificaciones/notificaciones-amarillas.jsx";

const TAMANO_MAX_FIRMA = 5 * 1024 * 1024; // 5 MB
const SIN_SERVICIO = "Servicio No Seleccionado";

const METODOS_PAGO_ID = {
  Divisa: 1,
  Transferencia: 2,
};

const VALORES_INICIALES_FORMULARIO = {
  tipo_empresa: "",
  firma_representante_legal: "",
  cantidad_persona: "",
  id_metodo_pago: "Transferencia",
  costo: "",
  fecha_inicio: "",
  fecha_fin: "",
};

const SEGUROS = {
  Vida: {
    idTipo: 4,
    titulo: "Contrato Para Seguros de Vida",
    prestadores: "Prestadores del Seguro de Vida",
    etiquetaTipo: "Vida",
    aplicaA: "Este contrato de seguros de vida se aplica a",
    clausulaI: {
      titulo: "Cobertura del Seguro de Vida",
      intro:
        "El Prestador se compromete a proporcionar seguros de vida integrales para los beneficiarios designados. La cobertura del seguro de vida incluye:",
      items: [
        "Beneficio por fallecimiento.",
        "Beneficios adicionales por accidentes.",
        "Beneficios por enfermedades graves.",
      ],
    },
    clausulaII: {
      titulo: "Cobertura y Beneficios Esperados",
      intro: "Los beneficios que se esperan del seguro de vida son:",
      items: [
        "Cobertura de Fallecimiento: El asegurador proporcionará una suma asegurada en caso de fallecimiento del asegurado, destinada a beneficiarios designados para ayudar a cubrir gastos y proporcionar apoyo financiero en momentos difíciles.",
        "Beneficios Adicionales: Además de la cobertura básica, el contrato de seguro puede incluir beneficios adicionales como cobertura por fallecimiento accidental, enfermedades críticas o invalidez total y permanente, según los términos acordados.",
        "Asistencia en Vida: El asegurador puede ofrecer servicios de asistencia en vida, como asesoramiento médico telefónico, programas de bienestar y descuentos en servicios de salud, para promover el bienestar general del asegurado.",
        "Flexibilidad en Pago de Primas: El contrato puede permitir flexibilidad en el pago de primas, como opciones de pago mensual, trimestral o anual, para adaptarse a las necesidades financieras del asegurado.",
        "Proceso de Reclamación: El asegurador se compromete a facilitar un proceso de reclamación ágil y eficiente para que los beneficiarios puedan recibir los beneficios en caso de fallecimiento del asegurado, con un servicio al cliente dedicado para atender cualquier pregunta o inquietud.",
        "Protección y Seguridad Financiera: El seguro de vida proporciona una capa adicional de protección y seguridad financiera para el asegurado y sus seres queridos, asegurando que estén preparados financieramente para hacer frente a circunstancias adversas.",
      ],
    },
    clausulaIII: {
      titulo: "Capacidad Máxima de Personas en el Seguro",
      texto:
        "Este seguro ofrece una cantidad máxima de personas a asegurar en este seguro de:",
    },
    sujetoPago: "El Servicio",
    clausulaVI: {
      titulo: "Vigencia del Servicio",
      texto: "Este Seguro tendrá una duración de vigencia desde el",
    },
    tituloIncumplimiento: "Cláusula de Incumplimiento",
  },

  "Seguro Transporte": {
    idTipo: 5,
    titulo: "Contrato Para Seguros de Transportes",
    prestadores: "Prestadores del Seguro de Transporte",
    etiquetaTipo: "Transporte",
    aplicaA: "Este contrato de seguros de transporte se aplica a",
    clausulaI: {
      titulo: "Cobertura y Compromisos del Seguro de Transporte",
      intro:
        "El asegurador se compromete a proporcionar seguros de transporte seguros y eficientes para los pasajeros. Los seguros de transporte incluyen:",
      items: ["Asistencia en caso de necesidades en los transportes"],
    },
    clausulaII: {
      titulo: "Alcance y Resultados Esperados",
      intro: "Los resultados esperados del seguro de transporte son:",
      items: [
        "Atención a cualquier inconveniente con el transporte durante el viaje.",
      ],
    },
    clausulaIII: {
      titulo: "Capacidad Máxima de Personas Aptas Para El Seguro",
      texto:
        "Este Seguro ofrece una cantidad máxima de medios de transporte a asegurar de:",
    },
    sujetoPago: "El Seguro",
    clausulaVI: {
      titulo: "Vigencia del Seguro",
      texto:
        "Este Seguro destinado al Transporte tendrá una duración de vigencia desde el",
    },
    tituloIncumplimiento: "Cláusulas de Incumplimiento",
  },

  Mortuorio: {
    idTipo: 6,
    titulo: "Contrato Para Seguros Mortuorios",
    prestadores: "Prestadores de los Seguros Mortuorios",
    etiquetaTipo: "Mortuorio",
    aplicaA: "Este contrato de seguros mortuorios se aplica a",
    clausulaI: {
      titulo: "Cobertura y Compromisos del Seguro Mortuorio",
      intro:
        "El Asegurador se compromete a proporcionar servicios de alta calidad para los clientes en el marco del seguro mortuorio. Los servicios incluyen:",
      items: [
        "Suministro de ataúdes y urnas de calidad para eventos conmemorativos.",
        "Mantenimiento de la limpieza y la higiene en todas las áreas destinadas a los servicios funerarios.",
        "Atención al cliente profesional y cortés durante el proceso de organización y ejecución de los servicios funerarios.",
        "Garantía de seguridad en todos los aspectos relacionados con la manipulación y el transporte de los restos mortales.",
      ],
    },
    clausulaII: {
      titulo: "Alcance y Resultados Esperados",
      intro:
        "Los resultados que se esperan del seguro de atención funeraria son:",
      items: [
        "Calidad en la preparación: El seguro funerario se compromete a proporcionar una preparación de alta calidad para los restos mortales, asegurando el respeto y la dignidad en todo momento.",
        "Variedad de opciones: El seguro funerario ofrecerá una amplia gama de opciones y paquetes para los servicios conmemorativos, permitiendo a los clientes personalizar y adaptar los arreglos según sus preferencias y necesidades.",
        "Atención al cliente: El seguro funerario proporcionará un servicio al cliente compasivo y profesional, brindando apoyo emocional y ayudando a los clientes a navegar por el proceso de organización de los servicios funerarios.",
        "Ambiente y cuidado: El seguro funerario mantendrá un ambiente tranquilo, sereno y respetuoso en todas las instalaciones, garantizando un entorno adecuado para que los familiares y amigos puedan despedirse y honrar a sus seres queridos.",
      ],
    },
    clausulaIII: {
      titulo: "Capacidad Máxima de Personas en el Servicio",
      texto:
        "Este seguro abarca una cantidad máxima de personas a asegurar en los siniestros durante el paquete turístico de:",
    },
    sujetoPago: "El Servicio",
    clausulaVI: {
      titulo: "Vigencia del Servicio",
      texto:
        "Este Servicio destinado al Seguro Mortuorio tendrá una duración de vigencia desde el",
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
    "contratos",
    "empresas",
    "representantes",
  ]) {
    if (Array.isArray(payload[clave])) {
      return payload[clave];
    }
  }
  return [];
};

const obtenerNombreEmpresa = (s) =>
  s?.razon_social ?? s?.nombre_empresa ?? s?.empresa ?? s?.nombre ?? "";

const obtenerNombreRepresentante = (r) =>
  r?.nombre ?? r?.nombre_completo ?? r?.representante_legal ?? "";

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
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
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
    padding: 0,
    listStylePosition: "inside",
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
    color: "#cbd5e1",
    lineHeight: 1.55,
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
    gridTemplateColumns: "repeat(2, minmax(240px, 1fr))",
    gap: "1.2rem",
    overflowX: "auto",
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
    minWidth: "240px",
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
  },
  btnSubmit: {
    padding: "0.7rem 1.5rem",
    borderRadius: "10px",
    backgroundColor: "#16a34a",
    color: "#ffffff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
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

const ContratoSeguro = ({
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
    getValues,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: VALORES_INICIALES_FORMULARIO,
  });

  const config = SEGUROS[opcionSeguro];
  const fechaActual = useMemo(fechaLocalHoy, []);

  const [seguros, setSeguros] = useState([]);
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
    return seguros.filter((s) => {
      const nombre = obtenerNombreEmpresa(s).trim();
      if (!nombre) return false;
      const clave = nombre.toLowerCase();
      if (vistos.has(clave)) return false;
      vistos.add(clave);
      return true;
    });
  }, [seguros]);

  const empresaEncontrada = segurosDisponibles.find(
    (s) => obtenerNombreEmpresa(s).trim() === empresaSeleccionada,
  );

  const representanteActual = representantes.find(
    (r) => obtenerNombreRepresentante(r) === representanteSeleccionado,
  );

  useEffect(() => {
    let cancelado = false;

    reset(VALORES_INICIALES_FORMULARIO);
    setSeguros([]);
    setRepresentantes([]);
    setFirmaArchivo(null);
    setFirmaPreview(null);
    setErrorFirma("");
    setErrorEnvio("");

    if (!config?.idTipo) return;

    const cargarEmpresas = async () => {
      setCargandoEmpresas(true);
      try {
        const { data } = await axios.get(
          `/API/ctss_tipos_seguros/${config.idTipo}`,
        );
        if (!cancelado) {
          setSeguros(extraerLista(data));
        }
      } catch (error) {
        if (!cancelado) {
          console.error("Error al cargar empresas de seguros:", error);
          setSeguros([]);
        }
      } finally {
        if (!cancelado) {
          setCargandoEmpresas(false);
        }
      }
    };

    cargarEmpresas();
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
      console.error("Error al cargar los representantes:", error);
      setRepresentantes([]);
    }
  };

  const manejarArchivoFirma = (event) => {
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
    setErrorFirma("");
    setFirmaArchivo(archivo);
  };

  const cerrarFormulario = () => {
    setFirmaArchivo(null);
    setFirmaPreview(null);
    actualizarVisibilidadContenedor?.(contratoServicioDom, false);
    actualizarVisibilidadContenedor?.(contratoSeguroDom, false);
    reset(VALORES_INICIALES_FORMULARIO);
    redireccionarNuevoContrato?.();
  };

  const cancelar = () => {
    setOpcionServicio?.(null);
    cerrarFormulario();
  };

  const onSubmit = async (datos) => {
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

      await axios.post("/API/ctss_contratos", {
        ...datos,
        ...(empresaEncontrada?.id_empresa
          ? { id_empresa: empresaEncontrada.id_empresa }
          : {}),
        id_metodo_pago:
          METODOS_PAGO_ID[datos.id_metodo_pago] ?? datos.id_metodo_pago,
        firma_paquete_turistico: nombreArchivoEncriptado,
        tipo_contrato: opcionSeguro,
      });

      setOpcionServicio?.("Tipo de Seguro");
      cerrarFormulario();
      loadingData?.();
    } catch (error) {
      console.error(error);
      setErrorEnvio(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          "No se pudo crear el contrato. Revise los datos e inténtelo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  };

  if (!config) {
    return (
      <section style={ui.shell}>
        <p style={{ margin: 0, color: "#cbd5e1" }}>
          Seleccione un tipo de seguro válido para mostrar el formulario de
          contrato (actual: <strong>{String(opcionSeguro || "Ninguno")}</strong>
          ).
        </p>
      </section>
    );
  }

  const { clausulaI, clausulaII, clausulaIII, clausulaVI } = config;
  const nombreEmpresa = empresaSeleccionada || SIN_SERVICIO;
  const mostrarClausulas = Boolean(
    empresaSeleccionada || representanteSeleccionado,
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
            Seleccione la aseguradora y el representante legal para desplegar
            las cláusulas del contrato.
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
                  reset({ ...getValues(), firma_representante_legal: "" });
                  cargarRepresentantes(e.target.value);
                },
              })}
            >
              <option value="">
                {cargandoEmpresas ? "Cargando..." : "Seleccione"}
              </option>
              {segurosDisponibles.map((s, i) => {
                const textoEmpresa = obtenerNombreEmpresa(s).trim();
                return (
                  <option key={s.id_empresa ?? s.id ?? i} value={textoEmpresa}>
                    {textoEmpresa}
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
              {...register("firma_representante_legal")}
            >
              <option value="">Seleccione</option>
              {representantes.map((r, i) => {
                const textoRepresentante = obtenerNombreRepresentante(r);
                return (
                  <option
                    key={r.id_representante_legal ?? r.id ?? i}
                    value={textoRepresentante}
                  >
                    {textoRepresentante || `Representante #${i + 1}`}
                  </option>
                );
              })}
            </select>
          </p>
          {empresaSeleccionada && representantes.length === 0 && (
            <p className={stylesContrato.errorInput} style={ui.error}>
              No se encontraron representantes legales registrados para esta
              empresa.
            </p>
          )}
          <ErrorCampo error={errors.firma_representante_legal} />

          <p className={stylesContrato.p} style={ui.row}>
            <span>Empresa que optará por el Seguro:</span>
            <strong>Paquetes Turísticos</strong>
          </p>
        </Clausula>

        {mostrarClausulas && (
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
                  aria-label="Cantidad Máxima de Personas"
                  className={stylesContrato.inputTexto}
                  style={{ ...ui.input, minWidth: "8rem" }}
                  type="number"
                  min="1"
                  step="1"
                  {...register("cantidad_persona", {
                    required:
                      "Introduzca la cantidad de personas para este seguro",
                    valueAsNumber: true,
                    min: {
                      value: 1,
                      message: "La cantidad debe ser mayor a 0",
                    },
                    validate: (val) =>
                      Number.isInteger(val) ||
                      "Solo se permiten números enteros",
                  })}
                />
                <span>.</span>
              </p>
              <ErrorCampo error={errors.cantidad_persona} />
            </Clausula>

            <Clausula titulo="Cláusula IV: Obligaciones de las Partes">
              <p className={stylesContrato.p} style={{ margin: 0 }}>
                Ambas partes se comprometen a cumplir con las obligaciones
                descritas en el presente contrato.
              </p>
            </Clausula>

            <Clausula titulo="Cláusula V: Forma de Pago">
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <section className={stylesContrato.p} style={ui.row}>
                  <span>
                    {config.sujetoPago} acuerda realizar los pagos a través de:
                  </span>
                  <select
                    className={stylesContrato.opciones}
                    style={ui.input}
                    {...register("id_metodo_pago", {
                      required: "Seleccione un método de pago",
                    })}
                  >
                    <option value="Transferencia">Transferencia</option>
                    <option value="Divisa">Divisa</option>
                  </select>
                  <ErrorCampo error={errors.id_metodo_pago} />
                </section>

                <section className={stylesContrato.p} style={ui.row}>
                  <span>Con un costo de:</span>
                  <input
                    min="0"
                    step="0.01"
                    className={stylesContrato.inputTexto}
                    style={{ ...ui.input, minWidth: "9rem" }}
                    type="number"
                    placeholder="0.00"
                    {...register("costo", {
                      required: "Introduzca el costo del seguro",
                      valueAsNumber: true,
                      min: {
                        value: 0,
                        message: "El costo no puede ser negativo",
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
                  <span>{clausulaVI.texto}</span>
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
                En caso de incumplimiento del contrato por parte del Prestador,
                se aplicarán las siguientes sanciones: Demandas por
                incumplimiento de las cláusulas anteriormente dichas.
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
                    id="firmaPaquetesTuristicos"
                    type="file"
                    accept=".png, .jpg, .jpeg"
                    onChange={manejarArchivoFirma}
                    style={{ display: "none" }}
                  />
                  <label
                    className={stylesContrato.boton}
                    htmlFor="firmaPaquetesTuristicos"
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
                Cancelar Contrato
              </button>

              <button
                className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                style={ui.btnSubmit}
                type="submit"
                disabled={enviando}
              >
                {enviando ? "Contratando..." : "Contratar Seguro"}
              </button>
            </section>
          </>
        )}
      </form>
    </section>
  );
};

export default ContratoSeguro;
