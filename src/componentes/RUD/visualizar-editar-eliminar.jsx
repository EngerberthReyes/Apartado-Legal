"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Image from "next/image";
import styleContenedorFixed from "../informacionModal.module.css";
import stylesContrato from "../styles-nuevocontrato.module.css";
import { ContratoSeguroPlantilla } from "../contratoSeguroPlantilla.jsx";

const formatearFechaCorta = (fecha) => {
  if (!fecha) return "";
  return String(fecha).split("T")[0];
};

const VisualizarContrato = ({
  visualizar,
  elementoSeleccionado = [],
  especialActivo,
  handleClick,
}) => {
  const listaSeleccionados = Array.isArray(elementoSeleccionado)
    ? elementoSeleccionado
    : [];
  const estaActivo = Boolean(visualizar && especialActivo);

  useEffect(() => {
    if (!estaActivo || listaSeleccionados.length === 0) return;

    const teclaEscapeVisualizar = (event) => {
      if (event.key === "Escape" && typeof handleClick === "function") {
        handleClick();
      }
    };

    document.addEventListener("keyup", teclaEscapeVisualizar);
    return () => {
      document.removeEventListener("keyup", teclaEscapeVisualizar);
    };
  }, [estaActivo, listaSeleccionados.length, handleClick]);

  if (!estaActivo || listaSeleccionados.length === 0) {
    return null;
  }

  return (
    <>
      {listaSeleccionados.map((datosGet, index) => (
        <section
          key={datosGet.id_contrato ?? `vis-${index}`}
          className={`animate__animated ${styleContenedorFixed.sectionFixed} animate__fadeInUp`}
          style={{ display: "flex", flexDirection: "column" }}
        >
          <section
            style={{
              position: "relative",
              height: "90vh",
              overflow: "auto",
            }}
            className={`${styleContenedorFixed.sectionDisplay} ${styleContenedorFixed.imagenCentro} animate__animated animate__fadeInDown`}
          >
            <section
              style={{
                position: "absolute",
                zIndex: 20,
                top: "1rem",
                right: "1rem",
              }}
            >
              <Image
                title="Cerrar Visualización de Contratos [Atajo: Esc o Escape]"
                src="/IMG/Banner/x.png"
                width={46}
                height={46}
                style={{ cursor: "pointer" }}
                alt="Cerrar Visualización de Contratos"
                onClick={handleClick}
              />
            </section>

            <section
              className={`${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`}
            >
              <section
                className={`${styleContenedorFixed.contenedor} animate__animated animate__fadeInDown`}
              >
                <ContratoSeguroPlantilla
                  handleClick={handleClick}
                  servicios={listaSeleccionados}
                  especialActivo={especialActivo}
                />
              </section>
            </section>
          </section>
        </section>
      ))}
    </>
  );
};

const EditarContrato = ({
  editar = [],
  handleClick,
  especialActivo,
  loadingData,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const fechaInicio = watch("fecha_inicio");
  const fechaFin = watch("fecha_fin");

  const [fechaActual, setFechaActual] = useState("");
  const [id, setId] = useState(null);

  const listaEditar = Array.isArray(editar) ? editar : [];
  const contratoActual = listaEditar[0] ?? null;
  const estaActivo = Boolean(especialActivo && listaEditar.length > 0);

  useEffect(() => {
    setFechaActual(new Date().toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    if (contratoActual) {
      setId(contratoActual.id_contrato ?? null);
      reset({
        cantidad_persona: contratoActual.cantidad_persona ?? "",
        id_metodo_pago: contratoActual.id_metodo_pago ?? 2,
        costo: contratoActual.costo ?? "",
        fecha_inicio: formatearFechaCorta(contratoActual.fecha_inicio),
        fecha_fin: formatearFechaCorta(contratoActual.fecha_fin),
      });
    }
  }, [contratoActual, reset]);

  useEffect(() => {
    if (!estaActivo) return;

    const teclaEscapeEditar = (event) => {
      if (event.key === "Escape" && typeof handleClick === "function") {
        handleClick();
      }
    };

    document.addEventListener("keyup", teclaEscapeEditar);
    return () => {
      document.removeEventListener("keyup", teclaEscapeEditar);
    };
  }, [estaActivo, handleClick]);

  const onSubmit = async (datosEditados) => {
    const contratoId = id ?? contratoActual?.id_contrato;
    if (!contratoId) {
      console.error("No se encontró el ID del contrato a editar.");
      return;
    }

    try {
      await axios.put(`/API/ctss_contratos/${contratoId}`, datosEditados);
      if (typeof handleClick === "function") {
        handleClick();
      }
      if (typeof loadingData === "function") {
        loadingData();
      }
      reset();
    } catch (error) {
      console.error("Error al actualizar el contrato:", error);
    }
  };

  if (!estaActivo) {
    return null;
  }

  return (
    <>
      {listaEditar.map((datosGet, index) => (
        <section
          key={datosGet.id_contrato ?? `edit-${index}`}
          className={`animate__animated ${styleContenedorFixed.sectionFixed} animate__fadeInUp`}
          style={{ display: "flex" }}
        >
          <section
            style={{
              position: "relative",
              height: "94vh",
              overflow: "auto",
            }}
            className={`${styleContenedorFixed.sectionDisplay} ${styleContenedorFixed.imagenCentro} animate__animated animate__fadeInUp`}
          >
            <section
              style={{
                position: "absolute",
                zIndex: 20,
                top: "1rem",
                right: "1rem",
              }}
            >
              <Image
                title="Cerrar Edición de Contratos"
                src="/IMG/Banner/x.png"
                width={46}
                height={46}
                style={{ cursor: "pointer" }}
                alt="Cerrar Edición de Contratos"
                onClick={handleClick}
              />
            </section>

            <section
              className={`${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`}
            >
              <section
                style={{ width: "99%" }}
                className={`${styleContenedorFixed.contenedor} animate__animated animate__fadeInUp`}
              >
                <form onSubmit={handleSubmit(onSubmit)}>
                  <section>
                    <h2 style={{ marginBottom: "1rem" }}>
                      Edición de Contratos {`➡ ${datosGet.razon_social ?? ""}`}
                    </h2>
                    <h2 style={{ marginBottom: "1rem" }}>
                      Tipo de Contrato {`➡ ${datosGet.tipo_contrato ?? ""}`}
                    </h2>

                    <section>
                      <p className={stylesContrato.p}>
                        Cantidad de Personas Estipulada en el Contrato Actual:{" "}
                        {datosGet.cantidad_persona ?? "No especificada"}
                      </p>
                      <input
                        style={{ width: "min(100%, 30rem)" }}
                        placeholder="Introduzca una Nueva Cantidad de Personas"
                        className={stylesContrato.inputTexto}
                        type="number"
                        min="0"
                        {...register("cantidad_persona", {
                          required: "Introduzca la Cantidad de Personas",
                        })}
                      />
                      {errors.cantidad_persona && (
                        <p className={stylesContrato.errorInput}>
                          {errors.cantidad_persona.message}
                        </p>
                      )}
                    </section>

                    <section
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        rowGap: "1rem",
                        margin: "1rem 0",
                      }}
                    >
                      <p className={stylesContrato.p}>
                        Tipo de Método de Pago y Costo del Servicio Estipulados
                        en el Contrato Actualmente:
                      </p>
                      <p className={stylesContrato.p}>
                        Tipo de Método de Pago Actual:{" "}
                        {datosGet.tipo_pago ?? "No especificado"}
                      </p>
                      <select
                        style={{ width: "min(100%, 16rem)" }}
                        {...register("id_metodo_pago", { required: true })}
                        className={stylesContrato.opciones}
                      >
                        <option value={2}>Transferencia</option>
                        <option value={1}>Divisas</option>
                      </select>

                      <p className={stylesContrato.p}>
                        Costo del Servicio Actual: {datosGet.costo ?? "0"}
                      </p>
                      <input
                        placeholder="Introduzca un Nuevo Valor del Costo del Servicio"
                        className={stylesContrato.inputTexto}
                        type="number"
                        min="0"
                        style={{ width: "min(100%, 34rem)" }}
                        {...register("costo", {
                          required: "Introduzca el Costo del Servicio",
                        })}
                      />
                      {errors.costo && (
                        <p className={stylesContrato.errorInput}>
                          {errors.costo.message}
                        </p>
                      )}
                    </section>

                    <section style={{ marginBottom: "1rem" }}>
                      <p className={stylesContrato.p}>
                        Fecha de Inicio Estipulada en el Contrato Actual:{" "}
                        {formatearFechaCorta(datosGet.fecha_inicio) ||
                          "No especificada"}
                      </p>
                      <input
                        id="fecha_inicio"
                        className={stylesContrato.inputTexto}
                        {...register("fecha_inicio", {
                          required: "Introduzca la Fecha de Inicio",
                          validate: {
                            fechaMenor: (valor) => {
                              if (!fechaFin || !valor) return true;
                              return (
                                new Date(valor) <= new Date(fechaFin) ||
                                "La fecha de inicio no puede ser mayor que la fecha de fin"
                              );
                            },
                          },
                        })}
                        min={fechaActual || undefined}
                        type="date"
                      />
                      {errors.fecha_inicio && (
                        <p className={stylesContrato.errorInput}>
                          {errors.fecha_inicio.message}
                        </p>
                      )}

                      <p className={stylesContrato.p}>
                        Fecha de Fin Estipulado en el Contrato Actual:{" "}
                        {formatearFechaCorta(datosGet.fecha_fin) ||
                          "No especificada"}
                      </p>
                      <input
                        id="fecha_fin"
                        className={stylesContrato.inputTexto}
                        {...register("fecha_fin", {
                          required: "Introduzca la Fecha de Fin",
                          validate: {
                            fechaMayor: (valor) => {
                              if (!fechaInicio || !valor) return true;
                              return (
                                new Date(valor) >= new Date(fechaInicio) ||
                                "La fecha de fin no puede ser menor que la fecha de inicio"
                              );
                            },
                          },
                        })}
                        min={fechaActual || undefined}
                        type="date"
                      />
                      {errors.fecha_fin && (
                        <p className={stylesContrato.errorInput}>
                          {errors.fecha_fin.message}
                        </p>
                      )}
                    </section>

                    <section
                      style={{
                        width: "100%",
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: "2rem",
                        marginTop: "2rem",
                        justifyContent: "center",
                      }}
                    >
                      <button
                        className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                        style={{ textAlign: "center", width: "14rem" }}
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                      </button>
                      <button
                        type="button"
                        className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                        style={{ textAlign: "center", width: "14rem" }}
                        onClick={handleClick}
                      >
                        Cancelar Cambios
                      </button>
                    </section>
                  </section>
                </form>
              </section>
            </section>
          </section>
        </section>
      ))}
    </>
  );
};

const EliminarContrato = ({ eliminar = [], especialActivo }) => {
  const listaEliminar = Array.isArray(eliminar) ? eliminar : [];

  if (!especialActivo || listaEliminar.length === 0) {
    return null;
  }

  return (
    <>
      {listaEliminar.map((datosGet, index) => {
        const nombreEmpresa = datosGet?.razon_social ?? "El contrato";
        return (
          <section
            key={datosGet?.id_contrato ?? `elim-${index}`}
            style={{
              width: nombreEmpresa.length < 16 ? "auto" : undefined,
              zIndex: 400,
            }}
            className={`animate__animated ${styleContenedorFixed.sectionEliminar} animate__fadeInUp`}
          >
            <section
              className={`${styleContenedorFixed.sectionInformacionEliminar} ${styleContenedorFixed.especialMente}`}
            >
              <section
                className={`${styleContenedorFixed.contenedor} animate__animated`}
              >
                <h2 className={styleContenedorFixed.tituloSection}>
                  {nombreEmpresa} Se Ha Eliminado Exitosamente.
                </h2>
              </section>
            </section>
          </section>
        );
      })}
    </>
  );
};

export { VisualizarContrato, EditarContrato, EliminarContrato };
