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
/*  Configuración por tipo de servicio                                        */
/* -------------------------------------------------------------------------- */
const SERVICIOS = {
  Hospedaje: {
    idTipo: 1,
    titulo: "Contrato Para Servicios de Hospedajes",
    prestadores: "Prestadores del Servicio de Hospedaje",
    aplicaA: "Este contrato de servicios de hospedaje se aplica a",
    clausulaI: {
      intro:
        "El Prestador se compromete a proporcionar servicios de hospedaje de alta calidad para los huéspedes. Los servicios de hospedaje incluyen:",
      items: [
        "Alojamiento.",
        "Limpieza.",
        "Servicio al cliente.",
        "Seguridad.",
      ],
    },
    clausulaII: {
      intro: "Los resultados que se esperarán del servicio de hospedaje son:",
      items: [
        "Alojamiento: El Prestador proporcionará habitaciones limpias y bien mantenidas para los huéspedes. Las habitaciones estarán equipadas con todas las comodidades necesarias, incluyendo cama cómoda, televisión, aire acondicionado y Wifi gratuito.",
        "Limpieza: El Prestador se compromete a mantener las habitaciones y las áreas comunes del alojamiento limpias y ordenadas.",
        "Servicio al cliente: El Prestador proporcionará un servicio al cliente amigable y eficiente para responder a cualquier pregunta o inquietud que los huéspedes puedan tener.",
        "Seguridad: El Prestador garantizará la seguridad de los huéspedes y sus pertenencias durante su estadía.",
      ],
    },
    clausulaIII:
      "Este servicio ofrece una cantidad máxima de personas a alojar en el Hotel o Residencia de:",
    tituloIncumplimiento: "Cláusula de Incumplimiento",
  },

  Transporte: {
    idTipo: 2,
    titulo: "Contrato Para Servicios de Transportes",
    prestadores: "Prestadores del Servicio de Transporte",
    aplicaA: "Este contrato de servicios de transporte se aplica a",
    clausulaI: {
      intro:
        "El Transportista se compromete a proporcionar servicios de transporte seguros y eficientes para los pasajeros. Los servicios de transporte incluyen:",
      items: [
        "Transporte terrestre/aéreo/marítimo (según corresponda).",
        "Seguridad durante el viaje.",
        "Comodidad para los pasajeros.",
        "Puntualidad en los horarios de salida y llegada.",
        "Asistencia en caso de necesidades especiales de los pasajeros (si aplica).",
      ],
    },
    clausulaII: {
      intro: "Los resultados esperados del servicio de transporte son:",
      items: [
        "Transporte seguro: El Transportista proporcionará un transporte seguro y confiable para los pasajeros, garantizando condiciones óptimas de viaje y respetando las normas de tráfico y seguridad.",
        "Puntualidad: El Transportista se compromete a cumplir con los horarios de salida y llegada establecidos, asegurando que los pasajeros lleguen a su destino a tiempo.",
        "Comodidad: Se ofrecerá un ambiente cómodo y agradable durante el viaje, asegurando que los pasajeros viajen en condiciones confortables y con acceso a servicios básicos como aire acondicionado y asientos ergonómicos.",
        "Atención al cliente: El Transportista proporcionará un servicio al cliente profesional y cortés, atendiendo cualquier consulta o necesidad que los pasajeros puedan tener durante el viaje.",
      ],
    },
    clausulaIII:
      "Este servicio ofrece una cantidad máxima de personas a alojar en el medio de transporte o vehículo en el cual se transportará a los pasajeros de:",
    tituloIncumplimiento: "Cláusulas de Incumplimiento",
  },

  "Restaurante (Alimentacion)": {
    idTipo: 3,
    titulo: "Contrato de Servicio de Restaurante [Alimentación]",
    prestadores: "Prestadores del Servicio de Restaurantes [Alimentación]",
    aplicaA: "Este contrato de servicios de restaurantes se aplica a",
    clausulaI: {
      intro:
        "El Prestador se compromete a proporcionar servicios de alimentación de alta calidad para los clientes. Los servicios de alimentación incluyen:",
      items: [
        "Suministro de alimentos y bebidas de calidad.",
        "Mantenimiento de la higiene y limpieza en todas las áreas del restaurante.",
        "Atención al cliente profesional y cortés.",
        "Garantía de seguridad alimentaria y sanitaria.",
      ],
    },
    clausulaII: {
      intro:
        "Los resultados que se esperan del servicio de restaurante de alimentación son:",
      items: [
        "Calidad de los alimentos: El Restaurante se compromete a proporcionar alimentos de alta calidad, frescos y preparados con los mejores estándares de higiene y seguridad alimentaria.",
        "Variedad de opciones: El Restaurante ofrecerá una amplia variedad de platos y menús que satisfagan los gustos y necesidades de los clientes, incluyendo opciones para dietas especiales y restricciones alimentarias.",
        "Servicio al cliente: El Restaurante proporcionará un servicio al cliente atento y profesional, asegurando una experiencia gastronómica agradable y satisfactoria para todos los comensales.",
        "Ambiente y limpieza: El Restaurante mantendrá un ambiente limpio, acogedor y seguro para los clientes, garantizando condiciones óptimas para disfrutar de la comida en un entorno agradable.",
      ],
    },
    clausulaIII:
      "Este servicio ofrece una cantidad máxima de personas a alojar en el restaurante de:",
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
const ContratoServicio = ({
  actualizarVisibilidadContenedor,
  contratoSeguroDom,
  contratoServicioDom,
  redireccionarNuevoContrato,
  setOpcionServicio,
  opcionServicio,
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

  const config = SERVICIOS[opcionServicio];
  const fechaActual = useMemo(fechaLocalHoy, []);

  const [servicios, setServicios] = useState([]);
  const [representantes, setRepresentantes] = useState([]);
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

  /* ---- Carga de empresas al cambiar el tipo de servicio ---- */
  useEffect(() => {
    let cancelado = false;

    reset(VALORES_INICIALES_FORMULARIO);
    setServicios([]);
    setRepresentantes([]);
    setFirmaArchivo(null);
    setFirmaPreview(null);
    setErrorFirma("");
    setErrorEnvio("");

    if (!config?.idTipo) return;

    const cargar = async () => {
      try {
        const { data } = await axios.get(
          `/API/ctss_tipos_servicios/${config.idTipo}`,
        );
        if (!cancelado) {
          setServicios(extraerLista(data));
        }
      } catch (error) {
        if (!cancelado) {
          setServicios([]);
          console.error("Error al cargar los prestadores:", error);
        }
      }
    };

    cargar();
    return () => {
      cancelado = true;
    };
  }, [config, reset]);

  /* ---- Vista previa de la firma (y liberación de la URL temporal) ---- */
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
      setRepresentantes([]);
      console.error("Error al cargar los representantes:", error);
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
        tipo_contrato: opcionServicio,
      });

      setOpcionServicio?.("Tipo de Servicio");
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

  const { clausulaI, clausulaII } = config;
  const nombreEmpresa = empresaSeleccionada || SIN_SERVICIO;
  const mostrarClausulas = Boolean(
    empresaSeleccionada || representanteSeleccionado,
  );

  return (
    <section
      className={`contratoServicio ${stylesContrato.contenedorInformacion}`}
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
                required: "Seleccione el prestador del servicio",
                onChange: (e) => {
                  reset({ ...getValues(), firma_representante_legal: "" });
                  cargarRepresentantes(e.target.value);
                },
              })}
            >
              <option value="">Seleccione</option>
              {servicios.map((s, i) => {
                const textoEmpresa = obtenerNombreEmpresa(s);
                return (
                  <option key={s.id_empresa ?? s.id ?? i} value={textoEmpresa}>
                    {textoEmpresa || `Prestador #${i + 1}`}
                  </option>
                );
              })}
            </select>
          </p>
          <ErrorCampo error={errors.tipo_empresa} />

          <p className={stylesContrato.p}>Tipo de Servicio: {opcionServicio}</p>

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
            Empresa que optará por el Servicio: Paquetes Turísticos
          </p>
        </Clausula>

        {mostrarClausulas && (
          <>
            {/* Cláusula I */}
            <Clausula titulo="Cláusula I: Bases del Servicio">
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
            <Clausula titulo="Cláusula II: Alcance y Resultados Esperados">
              <p className={stylesContrato.p}>{clausulaII.intro}</p>
              <ul style={{ margin: "0" }}>
                {clausulaII.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Clausula>

            {/* Cláusula III */}
            <Clausula titulo="Cláusula III: Capacidad Máxima de Personas en el Servicio">
              <p className={stylesContrato.p}>
                {config.clausulaIII}{" "}
                <input
                  placeholder="Cantidad Máxima de Personas"
                  className={stylesContrato.inputTexto}
                  style={estiloInputNegro}
                  type="number"
                  min="1"
                  step="1"
                  {...register("cantidad_persona", {
                    required: "Introduzca la cantidad de personas",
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
                    El Servicio acuerda realizar los pagos a través de{" "}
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
                    placeholder="Costo del Servicio"
                    {...register("costo", {
                      required: "Introduzca el costo del servicio",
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
            <Clausula titulo="Cláusula VI: Vigencia del Servicio">
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <section className={stylesContrato.p}>
                  <span>
                    Este Servicio destinado a {opcionServicio} tendrá una
                    duración de vigencia desde el{" "}
                  </span>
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
                    width={350}
                    height={350}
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
                    {enviando ? "Contratando..." : "Contratar Servicio"}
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

export default ContratoServicio;
