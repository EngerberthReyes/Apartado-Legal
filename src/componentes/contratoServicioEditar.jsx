"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import stylesContrato from "./styles-nuevocontrato.module.css";

const formatearInputFecha = (fecha) => {
  if (!fecha) return "";

  if (fecha instanceof Date && !Number.isNaN(fecha.getTime())) {
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const anio = fecha.getFullYear();
    return `${anio}-${mes}-${dia}`;
  }

  const texto = String(fecha).trim();

  // Si ya viene como yyyy-mm-dd o ISO (yyyy-mm-ddTHH:mm:ss...)
  const matchIso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    const [, anio, mes, dia] = matchIso;
    return `${anio}-${mes}-${dia}`;
  }

  // Si viene como dd-mm-yyyy o dd/mm/yyyy, lo invertimos a yyyy-mm-dd para <input type="date" />
  const matchLatam = texto.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (matchLatam) {
    const [, dia, mes, anio] = matchLatam;
    return `${anio}-${mes}-${dia}`;
  }

  const parsed = new Date(texto);
  if (!Number.isNaN(parsed.getTime())) {
    const dia = String(parsed.getDate()).padStart(2, "0");
    const mes = String(parsed.getMonth() + 1).padStart(2, "0");
    const anio = parsed.getFullYear();
    return `${anio}-${mes}-${dia}`;
  }

  return "";
};

const ui = {
  shell: {
    maxWidth: "920px",
    margin: "0 auto",
    padding: "1.35rem",
    maxHeight: "75vh",
    overflowY: "auto",
    borderRadius: "18px",
    backgroundColor: "#0c1220",
    color: "#f1f5f9",
    border: "1px solid #1e293b",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
    display: "flex",
    flexDirection: "column",
    gap: "1.15rem",
  },
  hero: {
    padding: "1.25rem 1.45rem",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #172554 0%, #0f172a 100%)",
    border: "1px solid #2563eb55",
  },
  title: {
    margin: 0,
    fontSize: "1.45rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  card: {
    padding: "1.2rem 1.35rem",
    borderRadius: "14px",
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.05rem",
    fontWeight: 600,
    color: "#f8fafc",
    paddingBottom: "0.5rem",
    borderBottom: "1px solid #1f2937",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.6rem",
    margin: 0,
    lineHeight: 1.55,
    color: "#e2e8f0",
  },
  input: {
    backgroundColor: "#060913",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: "8px",
    padding: "0.48rem 0.72rem",
    fontSize: "0.95rem",
    minWidth: "10rem",
    outline: "none",
  },
  list: {
    margin: 0,
    padding: 0,
    listStylePosition: "inside",
    display: "flex",
    flexDirection: "column",
    gap: "0.4rem",
    color: "#cbd5e1",
    lineHeight: 1.55,
  },
  pendingBadge: {
    backgroundColor: "#f59e0b22",
    color: "#fcd34d",
    border: "1px solid #f59e0b66",
    borderRadius: "6px",
    padding: "0.1rem 0.55rem",
    fontWeight: 600,
  },
  activeBadge: {
    color: "#ffffff",
    fontWeight: 700,
  },
  signaturesRow: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "stretch",
    gap: "1.1rem",
    width: "100%",
    overflowX: "auto",
  },
  sigCol: {
    flex: "1 1 0",
    minWidth: "220px",
    padding: "1.1rem",
    borderRadius: "12px",
    backgroundColor: "#0b1120",
    border: "1px solid #1e293b",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  sigValueBox: {
    width: "100%",
    minHeight: "54px",
    borderRadius: "8px",
    backgroundColor: "#111827",
    border: "1px dashed #334155",
    padding: "0.65rem 0.85rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    fontSize: "1.05rem",
    wordBreak: "break-word",
  },
  sigLabel: {
    margin: 0,
    fontSize: "0.92rem",
    fontWeight: 600,
    textAlign: "center",
    color: "#cbd5e1",
  },
  errorBanner: {
    margin: 0,
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    backgroundColor: "#f59e0b22",
    border: "1px solid #f59e0b66",
    color: "#fde68a",
    fontSize: "0.9rem",
  },
  footerActions: {
    display: "flex",
    justifyContent: "center",
    paddingTop: "0.25rem",
  },
  btnSave: {
    padding: "0.72rem 1.6rem",
    borderRadius: "10px",
    backgroundColor: "#16a34a",
    color: "#ffffff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
    minWidth: "14rem",
  },
};

const ContratoServicioEditar = ({
  elementoSeleccionado = [],
  opcionServicio,
  editar = [],
  onClose,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const [representanteLegal, setRepresentanteLegal] = useState([]);
  const [metodoPago, setMetodoPago] = useState([]);
  const [servicioSeleccionado, setServicioSeleccionado] = useState(
    "Servicio No Seleccionado",
  );
  const [representanteSeleccionado, setRepresentanteSeleccionado] =
    useState("Sin Firmar");
  const [contratoId, setContratoId] = useState(null);

  const listaEmpresas = Array.isArray(elementoSeleccionado)
    ? elementoSeleccionado
    : [];
  const contratoActual = Array.isArray(editar) ? editar[0] : null;

  useEffect(() => {
    if (contratoActual) {
      setContratoId(contratoActual.id_contrato ?? null);
      if (contratoActual.razon_social) {
        setServicioSeleccionado(contratoActual.razon_social);
      }
      if (contratoActual.firma_representante_legal) {
        setRepresentanteSeleccionado(contratoActual.firma_representante_legal);
      }
      reset({
        tipo_empresa: contratoActual.razon_social ?? "",
        tipo_contrato: contratoActual.tipo_contrato ?? opcionServicio ?? "",
        firma_representante_legal:
          contratoActual.firma_representante_legal ?? "",
        cantidad_persona: contratoActual.cantidad_persona ?? "",
        id_metodo_pago: contratoActual.id_metodo_pago ?? "",
        costo: contratoActual.costo ?? "",
        fecha_inicio: formatearInputFecha(contratoActual.fecha_inicio),
        fecha_fin: formatearInputFecha(contratoActual.fecha_fin),
        firma_paquete_turistico: contratoActual.firma_paquete_turistico ?? "",
      });
    }
  }, [contratoActual, opcionServicio, reset]);

  const fetchData = useCallback(async (tipoServicioActual) => {
    try {
      const resMetodos = await axios.get("/API/ctss_metodo_pago");
      setMetodoPago(Array.isArray(resMetodos.data) ? resMetodos.data : []);

      if (tipoServicioActual === "Hospedaje") {
        await axios.get("/API/ctss_tipos_servicios/1");
      } else if (tipoServicioActual === "Transporte") {
        const [, resRepresentantes] = await Promise.all([
          axios.get("/API/ctss_tipos_servicios/2"),
          axios.get("/API/ctss_representantes_legales/2"),
        ]);
        setRepresentanteLegal(
          Array.isArray(resRepresentantes.data) ? resRepresentantes.data : [],
        );
      }
    } catch (error) {
      console.error("Error al cargar datos del contrato:", error);
    }
  }, []);

  useEffect(() => {
    fetchData(opcionServicio);
  }, [opcionServicio, fetchData]);

  const handleServiceChange = async (event) => {
    const valor = event.target.value;
    if (!valor || valor === "Seleccione") {
      setServicioSeleccionado("Servicio No Seleccionado");
      setRepresentanteLegal([]);
      return;
    }

    setServicioSeleccionado(valor);
    try {
      const response = await axios.get(
        `/API/ctss_representantes_legales/${encodeURIComponent(valor)}`,
      );
      setRepresentanteLegal(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error al cargar representantes legales:", error);
    }
  };

  const manejadorDeRepresentante = (event) => {
    const valor = event.target.value;
    setRepresentanteSeleccionado(
      !valor || valor === "Seleccione" ? "Sin Firmar" : valor,
    );
  };

  const onSubmit = async (datosEditados) => {
    if (!contratoId) {
      console.error("No se encontró el ID del contrato para actualizar.");
      return;
    }

    try {
      await axios.put(`/API/ctss_contratos/${contratoId}`, datosEditados);
      await fetchData(opcionServicio);
      if (typeof onClose === "function") {
        onClose();
      }
    } catch (error) {
      console.error("Error al guardar cambios del contrato:", error);
    }
  };

  const servicioSinSeleccionar =
    servicioSeleccionado === "Servicio No Seleccionado";
  const sinFirmaRepresentante = representanteSeleccionado === "Sin Firmar";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <section
        className={`contratoServicio ${stylesContrato.contenedorInformacion}`}
        style={ui.shell}
      >
        <header className={stylesContrato.contenedorTitulo} style={ui.hero}>
          <h1 className={stylesContrato.tituloHeader} style={ui.title}>
            Contrato de Servicio
          </h1>
        </header>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Identificación de las Partes
          </h2>

          <p className={stylesContrato.p} style={ui.row}>
            <span>Prestador de Servicios:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              {...register("tipo_empresa", { required: true })}
              value={servicioSeleccionado}
              onChange={handleServiceChange}
            >
              <option value="Servicio No Seleccionado">Seleccione</option>
              {listaEmpresas.map((empresa, index) => (
                <option
                  key={empresa.id_empresa ?? `empresa-${index}`}
                  value={empresa.razon_social}
                >
                  {empresa.razon_social}
                </option>
              ))}
            </select>
          </p>

          <p className={stylesContrato.p} style={ui.row}>
            <span>Tipo de Servicio:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              {...register("tipo_contrato", { required: true })}
            >
              {listaEmpresas.map((empresa, index) => (
                <option
                  key={empresa.id_empresa ?? `tipo-${index}`}
                  value={empresa.tipo_contrato}
                >
                  {empresa.tipo_contrato}
                </option>
              ))}
            </select>
          </p>

          <p className={stylesContrato.p} style={ui.row}>
            <span>Representante Legal:</span>
            <select
              className={stylesContrato.opciones}
              style={ui.input}
              {...register("firma_representante_legal", { required: true })}
              value={representanteSeleccionado}
              onChange={manejadorDeRepresentante}
            >
              <option value="Sin Firmar">Seleccione</option>
              {representanteLegal.map((rep, index) => (
                <option
                  key={rep.id_representante_legal ?? `rep-${index}`}
                  value={rep.nombre}
                >
                  {rep.nombre}
                </option>
              ))}
            </select>
          </p>

          <p className={stylesContrato.p} style={ui.row}>
            <span>Empresa que optará por el Servicio:</span>
            <strong>Paquetes Turísticos</strong>
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula I: Bases del Servicio
          </h2>
          <p className={stylesContrato.p} style={{ margin: 0 }}>
            El Prestador se compromete a proporcionar servicios de hospedaje de
            alta calidad para los huéspedes. Los servicios de hospedaje
            incluyen:
          </p>
          <ul style={ui.list}>
            <li>Alojamiento.</li>
            <li>Limpieza.</li>
            <li>Servicio al cliente.</li>
            <li>Seguridad.</li>
          </ul>
          <p className={stylesContrato.p} style={ui.row}>
            <span>Este contrato de servicios de hospedaje se aplica a:</span>
            <span
              style={servicioSinSeleccionar ? ui.pendingBadge : ui.activeBadge}
            >
              {servicioSeleccionado}
            </span>
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula II: Alcance y Resultados Esperados
          </h2>
          <p className={stylesContrato.p} style={{ margin: 0 }}>
            Los resultados que se esperan del servicio de hospedaje son:
          </p>
          <ul style={ui.list}>
            <li>
              Alojamiento: El Prestador proporcionará habitaciones limpias y
              bien mantenidas para los huéspedes. Las habitaciones estarán
              equipadas con todas las comodidades necesarias, incluyendo cama
              cómoda, televisión, aire acondicionado y Wifi gratuito.
            </li>
            <li>
              Limpieza: El Prestador se compromete a mantener las habitaciones y
              las áreas comunes del alojamiento limpias y ordenadas.
            </li>
            <li>
              Servicio al cliente: El Prestador proporcionará un servicio al
              cliente amigable y eficiente para responder a cualquier pregunta o
              inquietud que los huéspedes puedan tener.
            </li>
            <li>
              Seguridad: El Prestador garantizará la seguridad de los huéspedes
              y sus pertenencias durante su estadía.
            </li>
          </ul>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula III: Capacidad Máxima de Personas en el Servicio
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            <span>
              Este servicio ofrece una capacidad máxima de personas a alojar en
              el Hotel o Residencia de:
            </span>
            <input
              className={stylesContrato.inputTexto}
              style={{ ...ui.input, minWidth: "8rem" }}
              type="number"
              min="0"
              {...register("cantidad_persona", { required: true })}
            />
            <span>personas.</span>
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula IV: Obligaciones de las Partes
          </h2>
          <p className={stylesContrato.p} style={{ margin: 0 }}>
            Ambas partes se comprometen a cumplir con las obligaciones descritas
            en el presente contrato.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula V: Forma de Pago
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            <span>El Servicio acuerda realizar los pagos a través de:</span>
            <select
              {...register("id_metodo_pago", { required: true })}
              className={stylesContrato.opciones}
              style={ui.input}
            >
              <option value="">Métodos de Pago</option>
              {metodoPago.length > 0 ? (
                metodoPago.map((metodo, index) => (
                  <option
                    key={metodo.id_metodo_pago ?? `metodo-${index}`}
                    value={metodo.id_metodo_pago ?? metodo.nombre}
                  >
                    {metodo.nombre ?? metodo.tipo_pago ?? metodo.id_metodo_pago}
                  </option>
                ))
              ) : (
                <>
                  <option value="Transferencia">Transferencia</option>
                  <option value="Divisa">Divisa</option>
                </>
              )}
            </select>
            <span>con un costo de:</span>
            <input
              min="0"
              className={stylesContrato.inputTexto}
              style={{ ...ui.input, minWidth: "9rem" }}
              type="number"
              placeholder="Costo del Servicio"
              {...register("costo", { required: true })}
            />
            <strong>$</strong>
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula VI: Vigencia del Servicio
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            <span>
              Este Servicio destinado a{" "}
              <strong>{opcionServicio || "servicio"}</strong> tendrá una
              duración de vigencia desde el:
            </span>
            <input
              className={stylesContrato.inputTexto}
              style={ui.input}
              {...register("fecha_inicio", { required: true })}
              type="date"
            />
            <span>hasta el:</span>
            <input
              className={stylesContrato.inputTexto}
              style={ui.input}
              type="date"
              {...register("fecha_fin", { required: true })}
            />
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula VII: Cláusulas de Incumplimiento
          </h2>
          <p className={stylesContrato.p} style={{ margin: 0 }}>
            En caso de incumplimiento del contrato por parte del Prestador, se
            aplicarán las sanciones correspondientes por incumplimiento de las
            cláusulas establecidas.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Firmas
          </h2>
          <section
            className={stylesContrato.contenedorFirma}
            style={ui.signaturesRow}
          >
            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={ui.sigCol}
            >
              <section
                style={{
                  ...ui.sigValueBox,
                  ...(sinFirmaRepresentante ? ui.pendingBadge : ui.activeBadge),
                }}
              >
                {representanteSeleccionado}
              </section>
              <p className={stylesContrato.p} style={ui.sigLabel}>
                Firma del Representante Legal
              </p>
            </section>

            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={ui.sigCol}
            >
              <input
                className={stylesContrato.inputTexto}
                style={{ ...ui.input, width: "100%", textAlign: "center" }}
                type="text"
                placeholder="Firma de Paquetes Turísticos"
                {...register("firma_paquete_turistico", { required: true })}
              />
              <p className={stylesContrato.p} style={ui.sigLabel}>
                Firma del Representante de Paquetes Turísticos
              </p>
            </section>
          </section>
        </section>

        {Object.keys(errors).length > 0 && (
          <p className={stylesContrato.p} style={ui.errorBanner}>
            Completa todos los campos obligatorios antes de guardar.
          </p>
        )}

        <section style={ui.footerActions}>
          <button
            className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
            style={ui.btnSave}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Guardando..." : "Guardar Cambios"}
          </button>
        </section>
      </section>
    </form>
  );
};

export { ContratoServicioEditar };
