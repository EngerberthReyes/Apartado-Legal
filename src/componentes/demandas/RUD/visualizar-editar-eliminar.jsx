"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Image from "next/image";
import styleContenedorFixed from "@/componentes/informacionModal.module.css";
import stylesContrato from "@/componentes/demandas/styles-nuevademanda.module.css";
import { ContratoServicioPlantilla } from "@/componentes/demandas/contratoServicioPlantilla.jsx";

const formatearFechaInputIso = (fecha) => {
  if (!fecha) return "";

  if (fecha instanceof Date && !Number.isNaN(fecha.getTime())) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  const texto = String(fecha).trim();
  const matchIso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    const [, anio, mes, dia] = matchIso;
    return `${anio}-${mes}-${dia}`;
  }

  const matchLatam = texto.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (matchLatam) {
    const [, dia, mes, anio] = matchLatam;
    return `${anio}-${mes}-${dia}`;
  }

  const parsed = new Date(texto);
  if (!Number.isNaN(parsed.getTime())) {
    const anio = parsed.getFullYear();
    const mes = String(parsed.getMonth() + 1).padStart(2, "0");
    const dia = String(parsed.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  return "";
};

const ui = {
  backdrop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem",
  },
  modalShell: {
    position: "relative",
    width: "min(960px, 95vw)",
    maxHeight: "90vh",
    margin: "auto",
    overflow: "auto",
    borderRadius: "18px",
    backgroundColor: "#0c1220",
    color: "#f1f5f9",
    border: "1px solid #1e293b",
    boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
    padding: "1.5rem",
  },
  closeBtn: {
    position: "sticky",
    top: "0.25rem",
    float: "right",
    zIndex: 30,
    width: "42px",
    height: "42px",
    borderRadius: "999px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    padding: 0,
  },
  headerBox: {
    padding: "1.25rem 1.4rem",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #172554 0%, #0f172a 100%)",
    border: "1px solid #2563eb55",
    marginBottom: "1.25rem",
  },
  title: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  metaRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.6rem",
    marginTop: "0.65rem",
  },
  metaBadge: {
    padding: "0.25rem 0.7rem",
    borderRadius: "999px",
    fontSize: "0.8rem",
    fontWeight: 600,
    backgroundColor: "#1e293b",
    color: "#cbd5e1",
    border: "1px solid #334155",
  },
  card: {
    padding: "1.2rem 1.35rem",
    borderRadius: "14px",
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    marginBottom: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.02rem",
    fontWeight: 600,
    color: "#f8fafc",
    paddingBottom: "0.5rem",
    borderBottom: "1px solid #1f2937",
  },
  textarea: {
    width: "100%",
    resize: "vertical",
    padding: "0.75rem",
    backgroundColor: "#060913",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: "10px",
    caretColor: "#60a5fa",
    fontSize: "1rem",
    lineHeight: 1.55,
    minHeight: "10rem",
    outline: "none",
  },
  dateInput: {
    width: "min(100%, 18rem)",
    backgroundColor: "#060913",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: "8px",
    fontSize: "1rem",
    padding: "0.55rem 0.75rem",
    outline: "none",
  },
  error: {
    margin: 0,
    fontSize: "0.85rem",
    color: "#fca5a5",
  },
  errorBanner: {
    margin: "0.75rem 0 0",
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    backgroundColor: "#ef444422",
    border: "1px solid #ef444466",
    color: "#fecaca",
    fontSize: "0.9rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "0.9rem",
    marginTop: "1.25rem",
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
  btnSave: {
    padding: "0.7rem 1.5rem",
    borderRadius: "10px",
    backgroundColor: "#16a34a",
    color: "#ffffff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
  },
  deleteBox: {
    margin: "auto",
    borderRadius: "14px",
    textAlign: "center",
  },
  deleteTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: 600,
  },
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

  const teclaEscapeVisualizar = useCallback(
    (event) => {
      if (event.key === "Escape") {
        handleClick?.();
      }
    },
    [handleClick],
  );

  useEffect(() => {
    if (!estaActivo || listaSeleccionados.length === 0) return;
    document.addEventListener("keyup", teclaEscapeVisualizar);
    return () => {
      document.removeEventListener("keyup", teclaEscapeVisualizar);
    };
  }, [estaActivo, listaSeleccionados.length, teclaEscapeVisualizar]);

  if (!estaActivo || listaSeleccionados.length === 0) {
    return null;
  }

  return (
    <>
      {listaSeleccionados.map((datosGet, index) => (
        <section
          key={datosGet?.id_contrato ?? `vis-${index}`}
          className={`animate__animated ${styleContenedorFixed.sectionFixed}`}
          style={ui.backdrop}
        >
          <section
            style={ui.modalShell}
            className={`${styleContenedorFixed.sectionDisplay} ${styleContenedorFixed.imagenCentro} animate__animated animate__fadeInUp`}
          >
            <button
              type="button"
              onClick={() => handleClick?.()}
              aria-label="Cerrar visualización de contratos"
              style={ui.closeBtn}
              title="Cerrar Visualizacion de Contratos [Atajo: Esc o Escape]"
            >
              <Image
                src="/IMG/Banner/x.png"
                width={22}
                height={22}
                alt="Cerrar Visualizacion de Contratos"
              />
            </button>

            <section
              className={`${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`}
            >
              <section
                className={`${styleContenedorFixed.contenedor} animate__animated animate__fadeInDown`}
              >
                <ContratoServicioPlantilla
                  servicios={listaSeleccionados}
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
  const [errorGuardar, setErrorGuardar] = useState("");

  const listaEditar = Array.isArray(editar) ? editar : [];
  const demandaActual = listaEditar[0] ?? null;
  const estaActivo = Boolean(especialActivo && listaEditar.length > 0);

  useEffect(() => {
    if (demandaActual) {
      setErrorGuardar("");
      setId(demandaActual.id_contrato ?? null);
      reset({
        descripcion_incidente: demandaActual.descripcion_incidente ?? "",
        fecha_incidente: formatearFechaInputIso(demandaActual.fecha_incidente),
      });
    }
  }, [demandaActual, reset]);

  const onSubmit = async (datosEditados) => {
    const demandaId = id ?? demandaActual?.id_contrato;
    if (!demandaId) {
      setErrorGuardar("No se encontró el ID de la demanda a editar.");
      return;
    }

    setErrorGuardar("");

    try {
      await axios.put(`/API/ctss_demandas/${demandaId}`, {
        ...datosEditados,
        descripcion_incidente: (
          datosEditados.descripcion_incidente ?? ""
        ).trim(),
        fecha_incidente: formatearFechaInputIso(datosEditados.fecha_incidente),
      });
      handleClick?.();
      await loadingData?.();
      reset();
    } catch (error) {
      console.error("Error al editar demanda:", error);
      setErrorGuardar(
        error?.response?.data?.error ||
          error?.message ||
          "Error al actualizar la demanda.",
      );
    }
  };

  const teclaEscapeEditar = useCallback(
    (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        handleClick?.();
      }
    },
    [handleClick, isSubmitting],
  );

  useEffect(() => {
    if (!estaActivo) return;
    document.addEventListener("keyup", teclaEscapeEditar);
    return () => {
      document.removeEventListener("keyup", teclaEscapeEditar);
    };
  }, [estaActivo, teclaEscapeEditar]);

  if (!estaActivo) {
    return null;
  }

  return (
    <>
      {listaEditar.map((datosGet, index) => (
        <section
          key={datosGet?.id_contrato ?? `edit-${index}`}
          className={`animate__animated ${styleContenedorFixed.sectionFixed} animate__fadeInUp`}
          style={ui.backdrop}
        >
          <section
            style={ui.modalShell}
            className={`${styleContenedorFixed.sectionDisplay} ${styleContenedorFixed.imagenCentro} animate__animated animate__fadeInUp`}
          >
            <button
              type="button"
              onClick={() => handleClick?.()}
              aria-label="Cerrar edición de demanda"
              style={ui.closeBtn}
              title="Cerrar Edición de Demanda"
              disabled={isSubmitting}
            >
              <Image
                src="/IMG/Banner/x.png"
                width={22}
                height={22}
                alt="Cerrar Edición de Demanda"
              />
            </button>

            <section
              className={`${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`}
            >
              <section
                style={{ width: "100%" }}
                className={`${styleContenedorFixed.contenedor} animate__animated animate__fadeInUp`}
              >
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <header style={ui.headerBox}>
                    <h2 style={ui.title}>Edición de Demanda</h2>
                    <section style={ui.metaRow}>
                      <span style={ui.metaBadge}>
                        Empresa: {datosGet?.razon_social ?? "No especificada"}
                      </span>
                      <span style={ui.metaBadge}>
                        Servicio Demandado:{" "}
                        {datosGet?.tipo_contrato ?? "No especificado"}
                      </span>
                    </section>
                  </header>

                  <section
                    className={stylesContrato.sectionParteUno}
                    style={ui.card}
                  >
                    <h3
                      className={stylesContrato.tituloHeader}
                      style={ui.cardTitle}
                    >
                      Motivo de la Demanda (Explicación de lo Ocurrido)
                    </h3>
                    <textarea
                      {...register("descripcion_incidente", {
                        required: {
                          value: true,
                          message:
                            "Introduzca la Nueva Descripción del Incidente",
                        },
                      })}
                      className={stylesContrato.inputTexto}
                      style={ui.textarea}
                      placeholder="Describa los detalles del incidente..."
                    />
                    {errors.descripcion_incidente && (
                      <p className={stylesContrato.errorInput} style={ui.error}>
                        {errors.descripcion_incidente.message}
                      </p>
                    )}
                  </section>

                  <section
                    className={stylesContrato.sectionParteUno}
                    style={ui.card}
                  >
                    <h3
                      className={stylesContrato.tituloHeader}
                      style={ui.cardTitle}
                    >
                      Fecha en el Cual Ocurrió el Incidente
                    </h3>
                    <input
                      {...register("fecha_incidente", {
                        required: {
                          value: true,
                          message: "Introduzca la Nueva Fecha del Incidente",
                        },
                      })}
                      className={stylesContrato.inputTexto}
                      type="date"
                      style={ui.dateInput}
                    />
                    {errors.fecha_incidente && (
                      <p className={stylesContrato.errorInput} style={ui.error}>
                        {errors.fecha_incidente.message}
                      </p>
                    )}
                  </section>

                  {errorGuardar && (
                    <p
                      role="alert"
                      className={stylesContrato.errorInput}
                      style={ui.errorBanner}
                    >
                      {errorGuardar}
                    </p>
                  )}

                  <section style={ui.actions}>
                    <button
                      type="button"
                      className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                      style={ui.btnCancel}
                      onClick={() => handleClick?.()}
                      disabled={isSubmitting}
                    >
                      Cancelar Cambios
                    </button>
                    <button
                      className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
                      style={ui.btnSave}
                      type="submit"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                    </button>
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
        const nombreEmpresa = datosGet?.razon_social ?? "La demanda";
        return (
          <section
            key={datosGet?.id_contrato ?? `elim-${index}`}
            style={{ zIndex: 400 }}
            className={`animate__animated ${styleContenedorFixed.sectionEliminar} animate__fadeInUp`}
          >
            <section
              className={`${styleContenedorFixed.sectionInformacionEliminar} ${styleContenedorFixed.especialMente}`}
            >
              <section
                className={`${styleContenedorFixed.contenedor} animate__animated`}
              >
                <h2
                  className={styleContenedorFixed.tituloSection}
                  style={ui.deleteTitle}
                >
                  {nombreEmpresa} se ha eliminado exitosamente.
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
