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
  Divisas: 1,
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

/* -------------------------------------------------------------------------- */
/*  Configuración por tipo de seguro                                          */
/* -------------------------------------------------------------------------- */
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

/* -------------------------------------------------------------------------- */
/*  Utilidades                                                                */
/* -------------------------------------------------------------------------- */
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

const estiloFirma = {
  borderRadius: "0.5rem",
  boxShadow: "#eeeeee17 0.5rem 0.5rem 1rem, #eeeeee17 -0.5em -0.5rem 1rem",
  marginBottom: "10px",
};

const estiloTextoFirma = {
  textAlign: "center",
  fontSize: "23px",
  wordBreak: "break-word",
};

const estiloInputNegro = {
  backgroundColor: "#000000",
  color: "#ffffff",
};

/* -------------------------------------------------------------------------- */
/*  Subcomponentes                                                            */
/* -------------------------------------------------------------------------- */
const Clausula = ({ titulo, children, style }) => (
  <section className={stylesContrato.sectionParteUno} style={style}>
    <h1 className={stylesContrato.tituloHeader} style={{ marginBottom: "0" }}>
      {titulo}
    </h1>
    {children}
  </section>
);

const ErrorCampo = ({ error }) =>
  error ? <p className={stylesContrato.errorInput}>{error.message}</p> : null;

/* -------------------------------------------------------------------------- */
/*  Componente principal                                                      */
/* -------------------------------------------------------------------------- */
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

  const representanteActual = representantes.find(
    (r) => obtenerNombreRepresentante(r) === representanteSeleccionado,
  );

  /* ---- Carga de empresas al cambiar el tipo de seguro ---- */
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

  /* ---- Vista previa de la firma ---- */
  useEffect(() => {
    if (!firmaArchivo) {
      setFirmaPreview(null);
      return;
    }
    const url = URL.createObjectURL(firmaArchivo);
    setFirmaPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [firmaArchivo]);

  /* ---- Handlers ---- */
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

      await axios.post("/API/ctss_contratos_imagenes", formularioImagen, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await axios.post("/API/ctss_contratos", {
        ...datos,
        id_metodo_pago:
          METODOS_PAGO_ID[datos.id_metodo_pago] ?? datos.id_metodo_pago,
        firma_paquete_turistico: `/${firmaArchivo.name}`,
        tipo_contrato: opcionSeguro,
      });

      setOpcionServicio?.("Tipo de Seguro");
      cerrarFormulario();
      loadingData?.();
    } catch (error) {
      console.error(error);
      setErrorEnvio(
        "No se pudo crear el contrato. Revise los datos e inténtelo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  };

  if (!config) return null;

  const { clausulaI, clausulaII, clausulaIII, clausulaVI } = config;
  const nombreEmpresa = empresaSeleccionada || SIN_SERVICIO;
  const mostrarClausulas = Boolean(
    empresaSeleccionada || representanteSeleccionado,
  );

  return (
    <section
      className={`contratoSeguro ${stylesContrato.contenedorInformacion}`}
    >
      <NotificacionCreacion
        weaActivaCreacion={enviando}
        estatusActivo={enviando}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <section className={stylesContrato.contenedorTitulo}>
          <h1
            className={stylesContrato.tituloHeader}
            style={{ marginTop: "0px" }}
          >
            {config.titulo}
          </h1>
        </section>

        {/* ---------------------- Identificación de las partes --------------------- */}
        <Clausula
          titulo="Identificación de las Partes"
          style={{ marginTop: "0" }}
        >
          <p className={stylesContrato.p}>
            {config.prestadores}:
            <select
              className={stylesContrato.opciones}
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
              {seguros.map((s, i) => {
                const textoEmpresa = obtenerNombreEmpresa(s);
                return (
                  <option key={s.id_empresa ?? s.id ?? i} value={textoEmpresa}>
                    {textoEmpresa || `Aseguradora #${i + 1}`}
                  </option>
                );
              })}
            </select>
          </p>
          <ErrorCampo error={errors.tipo_empresa} />

          <p className={stylesContrato.p}>
            Tipo de Seguro: {config.etiquetaTipo}
          </p>

          <p className={stylesContrato.p}>
            Representante Legal:
            <select
              className={stylesContrato.opciones}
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
            <p className={stylesContrato.errorInput}>
              No se encontraron representantes legales registrados para esta
              empresa.
            </p>
          )}
          <ErrorCampo error={errors.firma_representante_legal} />

          <p className={stylesContrato.p}>
            Empresa que optará por el Seguro: Paquetes Turísticos
          </p>
        </Clausula>

        {mostrarClausulas && (
          <>
            {/* Cláusula I */}
            <Clausula titulo={`Cláusula I: ${clausulaI.titulo}`}>
              <p className={stylesContrato.p}>{clausulaI.intro}</p>
              <ul style={{ margin: "0" }}>
                {clausulaI.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className={stylesContrato.p}>
                {config.aplicaA}{" "}
                <span
                  style={{
                    ...(!empresaSeleccionada && {
                      color: "red",
                      background: "yellow",
                      borderRadius: "10px",
                      padding: "0 5px",
                    }),
                  }}
                >
                  {nombreEmpresa}
                </span>
              </p>
            </Clausula>

            {/* Cláusula II */}
            <Clausula titulo={`Cláusula II: ${clausulaII.titulo}`}>
              <p className={stylesContrato.p}>{clausulaII.intro}</p>
              <ul style={{ margin: "0" }}>
                {clausulaII.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Clausula>

            {/* Cláusula III */}
            <Clausula titulo={`Cláusula III: ${clausulaIII.titulo}`}>
              <p className={stylesContrato.p}>
                {clausulaIII.texto}{" "}
                <input
                  placeholder="Cantidad Máxima de Personas"
                  className={stylesContrato.inputTexto}
                  style={estiloInputNegro}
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
                .
              </p>
              <ErrorCampo error={errors.cantidad_persona} />
            </Clausula>

            {/* Cláusula IV */}
            <Clausula titulo="Cláusula IV: Obligaciones de las Partes">
              <p className={stylesContrato.p}>
                Ambas partes se comprometen a cumplir con las obligaciones
                descritas en el presente contrato.
              </p>
            </Clausula>

            {/* Cláusula V */}
            <Clausula titulo="Cláusula V: Forma de Pago">
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <section className={stylesContrato.p}>
                  <span>
                    {config.sujetoPago} acuerda realizar los pagos a través
                    de{" "}
                  </span>
                  <select
                    className={stylesContrato.opciones}
                    {...register("id_metodo_pago", {
                      required: "Seleccione un método de pago",
                    })}
                  >
                    <option value="Transferencia">Transferencia</option>
                    <option value="Divisas">Divisas</option>
                  </select>
                  <ErrorCampo error={errors.id_metodo_pago} />
                </section>

                <section className={stylesContrato.p}>
                  <span>con un costo de </span>
                  <input
                    min="0"
                    step="0.01"
                    className={stylesContrato.inputTexto}
                    style={estiloInputNegro}
                    type="number"
                    placeholder="Costo del Seguro"
                    {...register("costo", {
                      required: "Introduzca el costo del seguro",
                      valueAsNumber: true,
                      min: {
                        value: 0,
                        message: "El costo no puede ser negativo",
                      },
                    })}
                  />{" "}
                  <span>$</span>
                  <ErrorCampo error={errors.costo} />
                </section>
              </section>
            </Clausula>

            {/* Cláusula VI */}
            <Clausula titulo={`Cláusula VI: ${clausulaVI.titulo}`}>
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <section className={stylesContrato.p}>
                  <span>{clausulaVI.texto} </span>
                  <input
                    className={stylesContrato.inputTexto}
                    style={estiloInputNegro}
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

                <section className={stylesContrato.p}>
                  <span>hasta el </span>
                  <input
                    className={stylesContrato.inputTexto}
                    style={estiloInputNegro}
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
                  <span>.</span>
                  <ErrorCampo error={errors.fecha_fin} />
                </section>
              </section>
            </Clausula>

            {/* Cláusula VII */}
            <Clausula titulo={`Cláusula VII: ${config.tituloIncumplimiento}`}>
              <p className={stylesContrato.p}>
                En caso de incumplimiento del contrato por parte del Prestador,
                se aplicarán las siguientes sanciones: Demandas por
                incumplimiento de las cláusulas anteriormente dichas.
              </p>
            </Clausula>

            {/* Firmas */}
            <Clausula titulo="Firmas:" />

            <section
              className={stylesContrato.contenedorFirma}
              style={{ columnGap: "2rem", wordBreak: "break-all" }}
            >
              <section className={stylesContrato.contenedorFirmaInterno}>
                {representanteActual?.firma_representante_legal && (
                  <Image
                    src={representanteActual.firma_representante_legal}
                    alt={`Firma de ${obtenerNombreRepresentante(representanteActual)}`}
                    title={obtenerNombreRepresentante(representanteActual)}
                    width={250}
                    height={250}
                    unoptimized
                    style={estiloFirma}
                  />
                )}
                <p className={stylesContrato.p} style={estiloTextoFirma}>
                  Firma del Representante Legal
                </p>
              </section>

              <section className={stylesContrato.contenedorFirmaInterno}>
                {firmaPreview && (
                  <Image
                    src={firmaPreview}
                    alt={firmaArchivo?.name ?? "Firma de Paquetes Turísticos"}
                    title={firmaArchivo?.name ?? "Firma de Paquetes Turísticos"}
                    width={350}
                    height={350}
                    unoptimized
                    style={estiloFirma}
                  />
                )}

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
                  style={{
                    width: "18rem",
                    boxShadow: "0px 0px 0.7rem 0 #eeeeee86",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    textAlign: "center",
                    wordBreak: "break-word",
                    cursor: "pointer",
                  }}
                >
                  {firmaArchivo
                    ? "Cambiar firma"
                    : "Firma de Paquetes Turísticos"}
                </label>
                {errorFirma && (
                  <p className={stylesContrato.errorInput}>{errorFirma}</p>
                )}

                <p className={stylesContrato.p} style={estiloTextoFirma}>
                  Firma del Representante de Paquetes Turísticos
                </p>
              </section>
            </section>

            {/* Acciones */}
            <section
              className={stylesContrato.sectionParteUno}
              style={{
                marginTop: "2rem",
                display: "grid",
                placeItems: "center",
              }}
            >
              {errorEnvio && (
                <p className={stylesContrato.errorInput}>{errorEnvio}</p>
              )}
              <section
                className={stylesContrato.contenedorFirma}
                style={{
                  columnGap: "2rem",
                  wordBreak: "break-all",
                  flexDirection: "row-reverse",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <section
                  className={stylesContrato.contenedorFirmaInterno}
                  style={{
                    width: "auto",
                  }}
                >
                  <button
                    className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                    style={{ textAlign: "center", width: "14rem" }}
                    type="submit"
                    disabled={enviando}
                  >
                    {enviando ? "Contratando..." : "Contratar Seguro"}
                  </button>
                </section>
                <section
                  className={stylesContrato.contenedorFirmaInterno}
                  style={{
                    width: "auto",
                  }}
                >
                  <button
                    className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                    style={{ textAlign: "center", width: "14rem" }}
                    type="button"
                    onClick={cancelar}
                    disabled={enviando}
                  >
                    Cancelar Contrato
                  </button>
                </section>
              </section>
            </section>
          </>
        )}
      </form>
    </section>
  );
};

export default ContratoSeguro;
