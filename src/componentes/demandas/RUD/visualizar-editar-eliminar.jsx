"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Image from "next/image";
import styleContenedorFixed from "@/componentes/informacionModal.module.css";
import stylesContrato from "@/componentes/demandas/styles-nuevademanda.module.css";
import { ContratoServicioPlantilla } from "@/componentes/demandas/contratoServicioPlantilla.jsx";

const VisualizarContrato = ({
  visualizar,
  elementoSeleccionado = [],
  especialActivo,
  handleClick,
}) => {
  const teclaEscapeVisualizar = useCallback(
    (event) => {
      if (event.key === "Escape") {
        handleClick?.();
      }
    },
    [handleClick],
  );

  useEffect(() => {
    if (!visualizar) return;
    document.addEventListener("keyup", teclaEscapeVisualizar);
    return () => {
      document.removeEventListener("keyup", teclaEscapeVisualizar);
    };
  }, [visualizar, teclaEscapeVisualizar]);

  if (!visualizar || !Array.isArray(elementoSeleccionado)) {
    return null;
  }

  return (
    <>
      {elementoSeleccionado.map((datosGet, index) => (
        <section
          key={datosGet?.id_contrato ?? index}
          className={`animate__animated ${
            especialActivo
              ? styleContenedorFixed.sectionFixed
              : "animate__fadeInUp"
          }`}
          style={{ display: "flex", flexDirection: "column" }}
        >
          <section
            style={{
              position: "relative",
              height: "90vh",
              maxWidth: "100%",
              overflow: "auto",
            }}
            className={`${styleContenedorFixed.sectionDisplay} ${
              especialActivo
                ? styleContenedorFixed.imagenCentro
                : stylesContrato.desaparecerContenedor
            } animate__animated ${
              especialActivo ? "animate__fadeInDown" : "animate__fadeInUp"
            }`}
          >
            <div
              style={{
                position: "absolute",
                zIndex: 20,
                top: "1rem",
                right: "1rem",
              }}
            >
              <button
                type="button"
                onClick={() => handleClick?.()}
                aria-label="Cerrar visualización de contratos"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                <Image
                  title="Cerrar Visualizacion de Contratos [Atajo: Esc o Escape]"
                  src="/IMG/Banner/x.png"
                  width={46}
                  height={46}
                  alt="Cerrar Visualizacion de Contratos"
                />
              </button>
            </div>

            <section
              className={`${
                especialActivo
                  ? `${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`
                  : styleContenedorFixed.informContenedor
              }`}
            >
              <section
                className={`${
                  styleContenedorFixed.contenedor
                } animate__animated ${
                  especialActivo ? "animate__fadeInDown" : "animate__fadeInUp"
                }`}
              >
                <ContratoServicioPlantilla
                  servicios={elementoSeleccionado}
                  especialActivo={especialActivo}
                  handleClick={handleClick}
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
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const [id, setId] = useState(null);

  useEffect(() => {
    if (Array.isArray(editar) && editar.length > 0) {
      setId(editar[0].id_contrato ?? null);
      reset({
        descripcion_incidente: editar[0].descripcion_incidente ?? "",
        fecha_incidente: editar[0].fecha_incidente
          ? String(editar[0].fecha_incidente).split("T")[0]
          : "",
      });
    }
  }, [editar, reset]);

  const onSubmit = async (datosEditados) => {
    if (!id) return;
    try {
      await axios.put(`/API/ctss_demandas/${id}`, datosEditados);
      handleClick?.();
      await loadingData?.();
      alert("Cambios Guardados Correctamente");
    } catch (error) {
      console.error("Error al editar demanda:", error);
    } finally {
      reset();
    }
  };

  const teclaEscapeEditar = useCallback(
    (event) => {
      if (event.key === "Escape") {
        handleClick?.();
      }
    },
    [handleClick],
  );

  useEffect(() => {
    if (!Array.isArray(editar) || editar.length === 0) return;
    document.addEventListener("keyup", teclaEscapeEditar);
    return () => {
      document.removeEventListener("keyup", teclaEscapeEditar);
    };
  }, [editar, teclaEscapeEditar]);

  if (!Array.isArray(editar) || editar.length === 0) {
    return null;
  }

  return (
    <>
      {editar.map((datosGet, index) => (
        <section
          key={datosGet?.id_contrato ?? index}
          className={`animate__animated ${
            especialActivo
              ? styleContenedorFixed.sectionFixed
              : "animate__fadeInUp"
          }`}
          style={{ display: especialActivo ? "flex" : "none" }}
        >
          <section
            style={{
              position: "relative",
              height: "94vh",
              maxWidth: "100%",
              overflow: "auto",
            }}
            className={`${styleContenedorFixed.sectionDisplay} ${
              especialActivo ? styleContenedorFixed.imagenCentro : ""
            } animate__animated ${
              especialActivo ? "animate__fadeInUp" : "animate__fadeInDown"
            }`}
          >
            <div
              style={{
                position: "absolute",
                zIndex: 20,
                top: "1rem",
                right: "1rem",
              }}
            >
              <button
                type="button"
                onClick={() => handleClick?.()}
                aria-label="Cerrar edición de demanda"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                }}
              >
                <Image
                  title="Cerrar Edición de Demanda"
                  src="/IMG/Banner/x.png"
                  width={46}
                  height={46}
                  alt="Cerrar Edición de Demanda"
                />
              </button>
            </div>

            <section
              className={`${
                especialActivo
                  ? `${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`
                  : styleContenedorFixed.informContenedor
              }`}
            >
              <section
                style={{ width: "100%" }}
                className={`${
                  styleContenedorFixed.contenedor
                } animate__animated ${
                  especialActivo ? "animate__fadeInUp" : "animate__fadeInDown"
                }`}
              >
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div>
                    <h2 style={{ marginBottom: "0.75rem" }}>
                      Edición de Demandas ➡ {datosGet.razon_social}
                    </h2>
                    <h2 style={{ marginBottom: "1rem" }}>
                      Servicio Demandado ➡ {datosGet.tipo_contrato}
                    </h2>

                    <section className={stylesContrato.sectionParteUno}>
                      <h1 className={stylesContrato.tituloHeader}>
                        Motivo de la Demanda [Explicación de lo Ocurrido]:
                      </h1>
                      <textarea
                        {...register("descripcion_incidente", {
                          required: {
                            value: true,
                            message:
                              "Introduzca la Nueva Descripción del Incidente",
                          },
                        })}
                        className={stylesContrato.inputTexto}
                        style={{
                          width: "100%",
                          resize: "vertical",
                          padding: "0.75rem",
                          caretColor: "#0000ff",
                          fontSize: "clamp(1rem, 1.5vw, 1.375rem)",
                          minHeight: "10rem",
                          outline: "none",
                        }}
                      />
                      {errors.descripcion_incidente && (
                        <p className={stylesContrato.errorInput}>
                          {errors.descripcion_incidente.message}
                        </p>
                      )}
                    </section>

                    <section className={stylesContrato.sectionParteUno}>
                      <h1 className={stylesContrato.tituloHeader}>
                        Fecha en el Cual Ocurrio el Incidente
                      </h1>
                      <input
                        {...register("fecha_incidente", {
                          required: {
                            value: true,
                            message: "Introduzca la Nueva Fecha del Incidente",
                          },
                        })}
                        className={stylesContrato.inputTexto}
                        type="date"
                        style={{
                          width: "min(100%, 18rem)",
                          minHeight: "3.5rem",
                          fontSize: "clamp(1.1rem, 2vw, 1.75rem)",
                          padding: "0.4rem 0.75rem",
                        }}
                      />
                      {errors.fecha_incidente && (
                        <p className={stylesContrato.errorInput}>
                          {errors.fecha_incidente.message}
                        </p>
                      )}
                    </section>

                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: "1.25rem",
                        marginTop: "2rem",
                        justifyContent: "center",
                      }}
                    >
                      <button
                        className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                        style={{
                          textAlign: "center",
                          width: "min(100%, 15rem)",
                        }}
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                      </button>
                      <button
                        type="button"
                        className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                        style={{
                          textAlign: "center",
                          width: "min(100%, 15rem)",
                        }}
                        onClick={() => handleClick?.()}
                      >
                        Cancelar Cambios
                      </button>
                    </div>
                  </div>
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
  if (!especialActivo || !Array.isArray(eliminar) || eliminar.length === 0) {
    return null;
  }

  return (
    <>
      {eliminar.map((datosGet, index) => (
        <section
          key={datosGet?.id_contrato ?? index}
          style={{
            width:
              (datosGet?.razon_social ?? "").length < 16
                ? "auto"
                : "min(100%, 34rem)",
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
                {datosGet?.razon_social} Se Ha Eliminado Exitosamente.
              </h2>
            </section>
          </section>
        </section>
      ))}
    </>
  );
};

export { VisualizarContrato, EditarContrato, EliminarContrato };
