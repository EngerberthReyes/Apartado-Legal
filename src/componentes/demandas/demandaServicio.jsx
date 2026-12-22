"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import axios from "axios";
import { useForm } from "react-hook-form";
import stylesContrato from "./styles-nuevademanda.module.css";
import { NotificacionCreacion } from "./notificaciones/notificaciones-amarillas.jsx";

const TAMANO_MAX_FIRMA = 5 * 1024 * 1024; // 5 MB
const SIN_SERVICIO = "Servicio No Seleccionado";

/* -------------------------------------------------------------------------- */
/*  Configuración por tipo de servicio para demandas                          */
/* -------------------------------------------------------------------------- */
const SERVICIOS_DEMANDA = {
  Hospedaje: {
    idTipo: 1,
    titulo: "Demanda Para Servicios de Hospedajes",
    prestadores: "Prestadores del Servicio de Hospedaje",
    aplicaA: "Esta demanda de servicios de hospedaje se dirige a",
    clausulaI: {
      intro:
        "El Demandante expone incumplimientos o deficiencias en los servicios de hospedaje acordados, incluyendo:",
      items: [
        "Incumplimiento en alojamiento.",
        "Falta de limpieza.",
        "Deficiencias en el servicio al cliente.",
        "Falta de seguridad.",
      ],
    },
    clausulaII: {
      intro:
        "Las pretensiones y resultados esperados en esta demanda de hospedaje son:",
      items: [
        "Alojamiento: Exigir el cumplimiento de habitaciones limpias y equipadas según lo pactado.",
        "Limpieza: Exigir el mantenimiento adecuado de habitaciones y áreas comunes.",
        "Servicio al cliente: Exigir atención oportuna y respuesta a las incidencias reportadas.",
        "Seguridad: Exigir el resguardo de los huéspedes y sus pertenencias durante la estadía.",
      ],
    },
    clausulaIII:
      "Este servicio indica una cantidad máxima de personas a alojar en el Hotel o Residencia de:",
    tituloIncumplimiento: "Cláusula de Incumplimiento",
  },

  Transporte: {
    idTipo: 2,
    titulo: "Demanda Para Servicios de Transportes",
    prestadores: "Prestadores del Servicio de Transporte",
    aplicaA: "Esta demanda de servicios de transporte se dirige a",
    clausulaI: {
      intro:
        "Se reclama el incumplimiento de los compromisos de transporte para los pasajeros, incluyendo:",
      items: [
        "Falta o deficiencia en el transporte terrestre/aéreo/marítimo (según corresponda).",
        "Deficiencias de seguridad durante el viaje.",
        "Falta de comodidad para los pasajeros.",
        "Incumplimiento en los horarios de salida y llegada.",
        "Falta de asistencia ante necesidades especiales de los pasajeros (si aplica).",
      ],
    },
    clausulaII: {
      intro: "Los resultados esperados de esta demanda de transporte son:",
      items: [
        "Transporte seguro: Exigir condiciones óptimas de viaje y cumplimiento de normas de seguridad.",
        "Puntualidad: Exigir el cumplimiento de los horarios establecidos o la compensación correspondiente.",
        "Comodidad: Exigir condiciones de viaje acordes a lo ofrecido.",
        "Atención al cliente: Exigir respuesta formal y atención a los inconvenientes del traslado.",
      ],
    },
    clausulaIII:
      "Este servicio indica una cantidad máxima de personas en el medio de transporte o vehículo de:",
    tituloIncumplimiento: "Cláusulas de Incumplimiento",
  },

  "Restaurante (Alimentacion)": {
    idTipo: 3,
    titulo: "Demanda de Servicio de Restaurante [Alimentación]",
    prestadores: "Prestadores del Servicio de Restaurantes [Alimentación]",
    aplicaA: "Esta demanda de servicios de restaurantes se dirige a",
    clausulaI: {
      intro:
        "Se reclama el incumplimiento de los compromisos del servicio de alimentación, incluyendo:",
      items: [
        "Deficiencias en el suministro de alimentos y bebidas.",
        "Falta de higiene y limpieza en las áreas del restaurante.",
        "Deficiencias en la atención al cliente.",
        "Falta de garantía de seguridad alimentaria y sanitaria.",
      ],
    },
    clausulaII: {
      intro:
        "Las pretensiones esperadas en esta demanda de restaurante de alimentación son:",
      items: [
        "Calidad de los alimentos: Exigir alimentos en buen estado y bajo normas sanitarias.",
        "Variedad de opciones: Exigir el cumplimiento de lo ofertado y dietas especiales acordadas.",
        "Servicio al cliente: Exigir trato diligente y resolución de reclamos.",
        "Ambiente y limpieza: Exigir condiciones higiénicas y seguras en las instalaciones.",
      ],
    },
    clausulaIII:
      "Este servicio indica una cantidad máxima de personas en el restaurante de:",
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

const estiloFirma = {
  borderRadius: "0.5rem",
  boxShadow: "#eeeeee17 0.5rem 0.5rem 1rem, #eeeeee17 -0.5em -0.5rem 1rem",
  marginBottom: "10px",
  maxWidth: "100%",
  height: "auto",
};

const estiloTextoFirma = {
  textAlign: "center",
  fontSize: "1.1rem",
  overflowWrap: "anywhere",
};

const estiloInputNegro = {
  backgroundColor: "#000000",
  color: "#ffffff",
};

/* -------------------------------------------------------------------------- */
/*  Subcomponentes                                                            */
/* -------------------------------------------------------------------------- */
const Clausula = ({ titulo, children, style }) => (
  <section
    className={stylesContrato.sectionParteUno}
    style={{
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      overflowWrap: "anywhere",
      ...style,
    }}
  >
    <h2 className={stylesContrato.tituloHeader} style={{ marginBottom: "0" }}>
      {titulo}
    </h2>
    {children}
  </section>
);

const ErrorCampo = ({ error }) =>
  error ? <p className={stylesContrato.errorInput}>{error.message}</p> : null;

/* -------------------------------------------------------------------------- */
/*  Componente principal                                                      */
/* -------------------------------------------------------------------------- */
const DemandaServicio = ({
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
    defaultValues: { tipo_empresa: "", firma_representante_legal: "" },
  });

  const config = SERVICIOS_DEMANDA[opcionServicio];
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
    (r) => r.nombre === representanteSeleccionado,
  );

  useEffect(() => {
    let cancelado = false;

    reset({ tipo_empresa: "", firma_representante_legal: "" });
    setServicios([]);
    setRepresentantes([]);
    setFirmaArchivo(null);
    setErrorFirma("");
    setErrorEnvio("");

    if (!config) return;

    const cargar = async () => {
      const [resEmpresas, resRepresentantes] = await Promise.allSettled([
        axios.get(`/API/ctss_tipos_servicios/${config.idTipo}`),
        axios.get(`/API/ctss_representantes_legales/${config.idTipo}`),
      ]);

      if (cancelado) return;

      if (resEmpresas.status === "fulfilled") {
        setServicios(resEmpresas.value.data ?? []);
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
  }, [opcionServicio]);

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
      setOpcionServicio("Tipo de Servicio");
    }
    cerrarFormulario();
  };

  const onSubmit = async (datos) => {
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

      await axios.post("/API/ctss_contratos_imagenes", formularioImagen, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await axios.post("/API/ctss_demandas", {
        ...datos,
        firma_paquete_turistico: `/${firmaArchivo.name}`,
        tipo_contrato: opcionServicio,
      });

      if (typeof setOpcionServicio === "function") {
        setOpcionServicio("Tipo de Servicio");
      }
      cerrarFormulario();
      if (typeof loadingData === "function") {
        loadingData(true);
      }
    } catch (error) {
      console.error(error);
      setErrorEnvio(
        "No se pudo registrar la demanda. Revise los datos e inténtelo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  };

  if (!config) return null;

  const { clausulaI, clausulaII } = config;
  const nombreEmpresa = empresaSeleccionada || SIN_SERVICIO;

  return (
    <section
      className={`contratoServicio ${stylesContrato.contenedorInformacion}`}
      style={{
        boxSizing: "border-box",
        minWidth: 0,
        maxWidth: "100%",
        overflowWrap: "anywhere",
      }}
    >
      <NotificacionCreacion
        weaActivaCreacion={enviando}
        estatusActivo={enviando}
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        style={{
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
        }}
      >
        <section className={stylesContrato.contenedorTitulo}>
          <h1
            className={stylesContrato.tituloHeader}
            style={{ marginTop: "0px" }}
          >
            {config.titulo}
          </h1>
        </section>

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
              {servicios.map((s, i) => (
                <option key={s.id_empresa ?? i} value={s.razon_social}>
                  {s.razon_social}
                </option>
              ))}
            </select>
          </p>
          <ErrorCampo error={errors.tipo_empresa} />

          <p className={stylesContrato.p}>Tipo de Servicio: {opcionServicio}</p>

          <p className={stylesContrato.p}>
            Representante Legal:
            <select
              className={stylesContrato.opciones}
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

          <p className={stylesContrato.p}>
            Parte Demandante: Paquetes Turísticos
          </p>
        </Clausula>

        {representanteSeleccionado && (
          <>
            <Clausula titulo="Cláusula I: Hechos y Motivos de la Demanda">
              <p className={stylesContrato.p}>{clausulaI.intro}</p>
              <ul
                style={{
                  margin: "0",
                  overflowWrap: "anywhere",
                  paddingLeft: "1.25rem",
                }}
              >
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

            <Clausula titulo="Cláusula II: Alcance y Pretensiones Esperadas">
              <p className={stylesContrato.p}>{clausulaII.intro}</p>
              <ul
                style={{
                  margin: "0",
                  overflowWrap: "anywhere",
                  paddingLeft: "1.25rem",
                }}
              >
                {clausulaII.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Clausula>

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
                    min: {
                      value: 1,
                      message: "La cantidad debe ser mayor a 0",
                    },
                    pattern: {
                      value: /^[0-9]+$/,
                      message: "Solo se permiten números enteros",
                    },
                  })}
                />
                .
              </p>
              <ErrorCampo error={errors.cantidad_persona} />
            </Clausula>

            <Clausula titulo="Cláusula IV: Obligaciones de las Partes">
              <p className={stylesContrato.p}>
                Ambas partes deben responder conforme a las obligaciones
                descritas en el acuerdo objeto de esta demanda.
              </p>
            </Clausula>

            <Clausula titulo="Cláusula V: Monto y Forma de Pago">
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <section className={stylesContrato.p}>
                  <span>El Servicio contempla pagos registrados mediante </span>
                  <select
                    className={stylesContrato.opciones}
                    {...register("id_metodo_pago", { required: true })}
                  >
                    <option value="Transferencia">Transferencia</option>
                    <option value="sectionisas">sectionisas</option>
                  </select>
                </section>

                <section className={stylesContrato.p}>
                  <span>por un monto de </span>
                  <input
                    min="0"
                    step="0.01"
                    className={stylesContrato.inputTexto}
                    style={estiloInputNegro}
                    type="number"
                    placeholder="Monto Reclamado"
                    {...register("costo", {
                      required: "Introduzca el monto del servicio",
                      min: {
                        value: 0,
                        message: "El monto no puede ser negativo",
                      },
                    })}
                  />{" "}
                  <span>$</span>
                  <ErrorCampo error={errors.costo} />
                </section>
              </section>
            </Clausula>

            <Clausula titulo="Cláusula VI: Vigencia del Servicio Reclamado">
              <section
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
                <section className={stylesContrato.p}>
                  <section
                    style={{
                      display: "flex",
                      gap: "1rem",
                      alignItems: "center",
                    }}
                  >
                    <span>
                      Este reclamo sobre {opcionServicio} corresponde al período
                      desde el{" "}
                    </span>
                    <span
                      style={{
                        display: "inline-flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        verticalAlign: "top",
                      }}
                    >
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
                    </span>
                  </section>
                </section>

                <section className={stylesContrato.p}>
                  <span>hasta el </span>
                  <span
                    style={{
                      display: "inline-flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      verticalAlign: "top",
                    }}
                  >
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
                    <ErrorCampo error={errors.fecha_fin} />
                  </span>
                  <span>.</span>
                </section>
              </section>
            </Clausula>

            <Clausula titulo={`Cláusula VII: ${config.tituloIncumplimiento}`}>
              <p className={stylesContrato.p}>
                Ante el incumplimiento del servicio por parte del Prestador, se
                formaliza esta demanda para exigir el cumplimiento y las
                responsabilidades correspondientes.
              </p>
            </Clausula>

            <Clausula titulo="Firmas:" />

            <section
              className={stylesContrato.contenedorFirma}
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1.5rem 2rem",
                maxWidth: "100%",
                minWidth: 0,
              }}
            >
              <section
                className={stylesContrato.contenedorFirmaInterno}
                style={{ minWidth: 0, maxWidth: "100%", flex: "1 1 16rem" }}
              >
                {representanteActual?.firma_representante_legal && (
                  <Image
                    src={representanteActual.firma_representante_legal}
                    alt={`Firma de ${representanteActual.nombre}`}
                    title={representanteActual.nombre}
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

              <section
                className={stylesContrato.contenedorFirmaInterno}
                style={{ minWidth: 0, maxWidth: "100%", flex: "1 1 16rem" }}
              >
                {firmaPreview && (
                  <Image
                    src={firmaPreview}
                    alt={firmaArchivo?.name ?? "Firma de Paquetes Turísticos"}
                    title={firmaArchivo?.name ?? "Firma de Paquetes Turísticos"}
                    width={250}
                    height={250}
                    unoptimized
                    style={estiloFirma}
                  />
                )}

                <input
                  id="firmaPaquetesTuristicosDemandaServicio"
                  type="file"
                  accept=".png, .jpg, .jpeg"
                  onChange={manejarArchivoFirma}
                  style={{ display: "none" }}
                />
                <label
                  className={stylesContrato.boton}
                  htmlFor="firmaPaquetesTuristicosDemandaServicio"
                  style={{
                    width: "100%",
                    maxWidth: "18rem",
                    boxShadow: "0px 0px 0.7rem 0 #eeeeee86",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    textAlign: "center",
                    overflowWrap: "anywhere",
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

            <section
              className={stylesContrato.sectionParteUno}
              style={{
                marginTop: "2rem",
                display: "grid",
                placeItems: "center",
                maxWidth: "100%",
                minWidth: 0,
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
                  maxWidth: "100%",
                  minWidth: 0,
                }}
              >
                <section
                  className={stylesContrato.contenedorFirmaInterno}
                  style={{ width: "auto" }}
                >
                  <button
                    className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                    style={{ textAlign: "center", width: "14rem" }}
                    type="submit"
                    disabled={enviando}
                  >
                    {enviando ? "Registrando..." : "Registrar Demanda"}
                  </button>
                </section>
                <section
                  className={stylesContrato.contenedorFirmaInterno}
                  style={{ width: "auto" }}
                >
                  <button
                    className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                    style={{ textAlign: "center", width: "14rem" }}
                    type="button"
                    onClick={cancelar}
                    disabled={enviando}
                  >
                    Cancelar Demanda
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

export default DemandaServicio;
