"use client";

import styles from "@/app/contratos/styles-contratos.module.css";
import styleContenedorFixed from "../../informacionModal.module.css";
import stylesContrato from "../../styles-nuevocontrato.module.css";
import { ContratoServicioPlantilla } from "../contratoServicioPlantilla.jsx";
import { useForm } from "react-hook-form";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Image from "next/image";

const formatearFechaCorta = (fecha) => {
  if (!fecha) return "";
  return String(fecha).split("T")[0];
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
    border: "1px solid #334155",
    backgroundColor: "#111827ee",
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
  currentLabel: {
    margin: 0,
    fontSize: "0.9rem",
    color: "#94a3b8",
  },
  currentValue: {
    color: "#e2e8f0",
    fontWeight: 600,
  },
  input: {
    backgroundColor: "#060913",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: "8px",
    padding: "0.5rem 0.75rem",
    fontSize: "0.95rem",
    width: "min(100%, 24rem)",
    outline: "none",
  },
  gridTwo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "1rem",
  },
  fieldCol: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  error: {
    margin: 0,
    fontSize: "0.85rem",
    color: "#fca5a5",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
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
    maxWidth: "520px",
    margin: "auto",
    padding: "1.35rem 1.6rem",
    borderRadius: "14px",
    backgroundColor: "#111827",
    border: "1px solid #22c55e66",
    boxShadow: "0 18px 40px rgba(0, 0, 0, 0.5)",
    textAlign: "center",
  },
  deleteTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: 600,
    color: "#bbf7d0",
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
      if (event.key === "Escape" && typeof handleClick === "function") {
        handleClick();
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
          key={datosGet.id_contrato ?? `vis-${index}`}
          className={`animate__animated ${styleContenedorFixed.sectionFixed} animate__fadeInUp`}
          style={ui.backdrop}
        >
          <section
            style={ui.modalShell}
            className={`${styleContenedorFixed.sectionDisplay} ${styleContenedorFixed.imagenCentro} animate__animated animate__fadeInUp`}
          >
            <button
              type="button"
              onClick={handleClick}
              style={ui.closeBtn}
              title="Cerrar Visualizacion de Contratos [Atajo: Esc o Escape]"
              aria-label="Cerrar Visualizacion de Contratos"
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
    const fechaHoy = new Date().toISOString().split("T")[0];
    setFechaActual(fechaHoy);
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

  const onSubmit = async (datosEditados) => {
    const contratoId = id ?? contratoActual?.id_contrato;
    if (!contratoId) return;
    try {
      await axios.put(`/API/ctss_contratos/${contratoId}`, datosEditados);
      alert("Cambios Guardados Correctamente");
      if (typeof handleClick === "function") {
        handleClick();
      }
      loadingData?.();
      reset();
    } catch (error) {
      console.error(error);
    }
  };

  const teclaEscapeEditar = useCallback(
    (event) => {
      if (event.key === "Escape" && typeof handleClick === "function") {
        handleClick();
      }
    },
    [handleClick],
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
          key={datosGet.id_contrato ?? `edit-${index}`}
          className={`animate__animated ${styleContenedorFixed.sectionFixed} animate__fadeInUp`}
          style={ui.backdrop}
        >
          <section
            style={ui.modalShell}
            className={`${styleContenedorFixed.sectionDisplay} ${styleContenedorFixed.imagenCentro} animate__animated animate__fadeInUp`}
          >
            <button
              type="button"
              onClick={handleClick}
              style={ui.closeBtn}
              title="Cerrar Visualizacion de Contratos"
              aria-label="Cerrar Visualizacion de Contratos"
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
                className={`${styleContenedorFixed.contenedor} animate__animated animate__fadeInUp`}
              >
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                  <header style={ui.headerBox}>
                    <h2 style={ui.title}>Edición de Contrato</h2>
                    <div style={ui.metaRow}>
                      <span style={ui.metaBadge}>
                        Empresa: {datosGet.razon_social ?? "No especificada"}
                      </span>
                      <span style={ui.metaBadge}>
                        Tipo: {datosGet.tipo_contrato ?? "No especificado"}
                      </span>
                    </div>
                  </header>

                  <section style={ui.card}>
                    <h3 style={ui.cardTitle}>Capacidad</h3>
                    <p className={stylesContrato.p} style={ui.currentLabel}>
                      Cantidad actual:{" "}
                      <span style={ui.currentValue}>
                        {datosGet.cantidad_persona ?? "No especificada"}
                      </span>
                    </p>
                    <input
                      style={ui.input}
                      placeholder="Introduzca una Nueva Cantidad de Personas"
                      className={stylesContrato.inputTexto}
                      type="number"
                      min="0"
                      {...register("cantidad_persona", {
                        required: {
                          value: true,
                          message: "Introduzca la Cantidad de Personas",
                        },
                      })}
                    />
                    {errors.cantidad_persona && (
                      <p className={stylesContrato.errorInput} style={ui.error}>
                        {errors.cantidad_persona.message}
                      </p>
                    )}
                  </section>

                  <section style={ui.card}>
                    <h3 style={ui.cardTitle}>Forma de Pago y Costo</h3>
                    <div style={ui.gridTwo}>
                      <div style={ui.fieldCol}>
                        <p className={stylesContrato.p} style={ui.currentLabel}>
                          Método actual:{" "}
                          <span style={ui.currentValue}>
                            {datosGet.tipo_pago ?? "No especificado"}
                          </span>
                        </p>
                        <select
                          style={ui.input}
                          {...register("id_metodo_pago", {
                            required: {
                              value: true,
                            },
                          })}
                          className={stylesContrato.opciones}
                        >
                          <option value={2}>Transferencia</option>
                          <option value={1}>Divisas</option>
                        </select>
                      </div>

                      <div style={ui.fieldCol}>
                        <p className={stylesContrato.p} style={ui.currentLabel}>
                          Costo actual:{" "}
                          <span style={ui.currentValue}>
                            {datosGet.costo ?? "0"} $
                          </span>
                        </p>
                        <input
                          placeholder="Introduzca un Nuevo Valor del Costo del Servicio"
                          className={stylesContrato.inputTexto}
                          type="number"
                          min="0"
                          step="0.01"
                          style={ui.input}
                          {...register("costo", {
                            required: {
                              value: true,
                              message: "Introduzca El Costo del Servicio",
                            },
                          })}
                        />
                        {errors.costo && (
                          <p
                            className={stylesContrato.errorInput}
                            style={ui.error}
                          >
                            {errors.costo.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  <section style={ui.card}>
                    <h3 style={ui.cardTitle}>Vigencia</h3>
                    <div style={ui.gridTwo}>
                      <div style={ui.fieldCol}>
                        <p className={stylesContrato.p} style={ui.currentLabel}>
                          Inicio actual:{" "}
                          <span style={ui.currentValue}>
                            {formatearFechaCorta(datosGet.fecha_inicio) ||
                              "No especificada"}
                          </span>
                        </p>
                        <input
                          id="fecha_inicio"
                          style={ui.input}
                          className={stylesContrato.inputTexto}
                          {...register("fecha_inicio", {
                            required: "Introduzca La Fecha de Inicio",
                            validate: {
                              fechaMenor: (valor) => {
                                const inicio = new Date(valor);
                                if (!fechaFin) return true;
                                return (
                                  inicio <= new Date(fechaFin) ||
                                  "La fecha de inicio no puede ser mayor que la fecha de fin"
                                );
                              },
                            },
                          })}
                          min={fechaActual || undefined}
                          type="date"
                        />
                        {errors.fecha_inicio && (
                          <p
                            className={stylesContrato.errorInput}
                            style={ui.error}
                          >
                            {errors.fecha_inicio.message}
                          </p>
                        )}
                      </div>

                      <div style={ui.fieldCol}>
                        <p className={stylesContrato.p} style={ui.currentLabel}>
                          Fin actual:{" "}
                          <span style={ui.currentValue}>
                            {formatearFechaCorta(datosGet.fecha_fin) ||
                              "No especificada"}
                          </span>
                        </p>
                        <input
                          id="fecha_fin"
                          style={ui.input}
                          className={stylesContrato.inputTexto}
                          {...register("fecha_fin", {
                            required: "Introduzca La Fecha de Fin",
                            validate: {
                              fechaMayor: (valor) => {
                                const fin = new Date(valor);
                                if (!fechaInicio) return true;
                                return (
                                  fin >= new Date(fechaInicio) ||
                                  "La fecha de fin no puede ser menor que la fecha de inicio"
                                );
                              },
                            },
                          })}
                          min={fechaActual || undefined}
                          type="date"
                        />
                        {errors.fecha_fin && (
                          <p
                            className={stylesContrato.errorInput}
                            style={ui.error}
                          >
                            {errors.fecha_fin.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  <div style={ui.actions}>
                    <button
                      type="button"
                      className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
                      style={ui.btnCancel}
                      onClick={handleClick}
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
            style={{ zIndex: 400 }}
            className={`animate__animated ${styleContenedorFixed.sectionEliminar} animate__fadeInUp`}
          >
            <section
              className={`${styleContenedorFixed.sectionInformacionEliminar} ${styleContenedorFixed.especialMente}`}
            >
              <section
                style={ui.deleteBox}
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
