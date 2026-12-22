"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import axios from "axios";
import { useForm } from "react-hook-form";
import stylesContrato from "./styles-nuevademanda.module.css";
import { NotificacionCreacion } from "./notificaciones/notificaciones-amarillas.jsx";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "API";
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
      setOpcionServicio("Tipo de Seguro");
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

      await axios.post(`/API/ctss_contratos_imagenes`, formularioImagen, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await axios.post(`/API/ctss_demandas`, {
        ...datos,
        firma_paquete_turistico: `${API_URL}/${firmaArchivo.name}`,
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
      console.error(error);
      setErrorEnvio(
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
                required: "Seleccione el prestador del seguro",
                onChange: (e) => {
                  reset({ ...getValues(), firma_representante_legal: "" });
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

          <p className={stylesContrato.p}>
            Tipo de Seguro: {config.etiquetaTipo}
          </p>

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
            <Clausula titulo={`Cláusula I: ${clausulaI.titulo}`}>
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

            <Clausula titulo={`Cláusula II: ${clausulaII.titulo}`}>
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

            <Clausula titulo={`Cláusula III: ${clausulaIII.titulo}`}>
              <p className={stylesContrato.p}>
                {clausulaIII.texto}{" "}
                <input
                  placeholder="Cantidad Máxima de Personas"
                  className={stylesContrato.inputTexto}
                  style={estiloInputNegro}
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
                .
              </p>
              <ErrorCampo error={errors.cantidad_persona} />
            </Clausula>

            <Clausula titulo="Cláusula IV: Obligaciones de las Partes">
              <p className={stylesContrato.p}>
                Ambas partes deben responder conforme a los términos y
                obligaciones establecidos en el acuerdo.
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
                  <span>
                    {config.sujetoPago} contempla pagos registrados
                    mediante{" "}
                  </span>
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
                      required: "Introduzca el monto del seguro",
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

            <Clausula titulo={`Cláusula VII: ${config.tituloIncumplimiento}`}>
              <p className={stylesContrato.p}>
                Ante el incumplimiento de lo pactado, se formaliza la presente
                demanda para exigir el cumplimiento y las responsabilidades
                correspondientes.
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
                  id="firmaPaquetesTuristicosDemanda"
                  type="file"
                  accept=".png, .jpg, .jpeg"
                  onChange={manejarArchivoFirma}
                  style={{ display: "none" }}
                />
                <label
                  className={stylesContrato.boton}
                  htmlFor="firmaPaquetesTuristicosDemanda"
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

export default DemandaSeguro;
