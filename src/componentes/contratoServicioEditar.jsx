"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import stylesContrato from "./styles-nuevocontrato.module.css";

const formatearInputFecha = (fecha) => {
  if (!fecha) return "";
  return String(fecha).split("T")[0];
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

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <section
        className={`contratoServicio ${stylesContrato.contenedorInformacion}`}
        style={{ maxHeight: "70vh", overflowY: "auto" }}
      >
        <section className={stylesContrato.contenedorTitulo}>
          <h1
            className={stylesContrato.tituloHeader}
            style={{ marginTop: "0px" }}
          >
            Contrato de Servicio
          </h1>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Identificación de las Partes
          </h2>

          <p className={stylesContrato.p}>
            Prestador de Servicios:{" "}
            <select
              className={stylesContrato.opciones}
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

          <p className={stylesContrato.p}>
            Tipo de Servicio:{" "}
            <select
              className={stylesContrato.opciones}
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

          <p className={stylesContrato.p}>
            Representante Legal:{" "}
            <select
              className={stylesContrato.opciones}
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

          <p className={stylesContrato.p}>
            Empresa que optará por el Servicio: Paquetes Turísticos
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula I: Bases del Servicio
          </h2>
          <p className={stylesContrato.p}>
            El Prestador se compromete a proporcionar servicios de hospedaje de
            alta calidad para los huéspedes. Los servicios de hospedaje
            incluyen:
          </p>
          <ul>
            <li>Alojamiento.</li>
            <li>Limpieza.</li>
            <li>Servicio al cliente.</li>
            <li>Seguridad.</li>
          </ul>
          <p className={stylesContrato.p}>
            Este contrato de servicios de hospedaje se aplica a{" "}
            <span
              className={stylesContrato.p}
              style={{
                display: "inline-block",
                margin: "0 .5rem",
                ...(servicioSeleccionado === "Servicio No Seleccionado"
                  ? {
                      color: "red",
                      background: "yellow",
                      borderRadius: "10px",
                      padding: "0 5px",
                    }
                  : {}),
              }}
            >
              {servicioSeleccionado}
            </span>
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula II: Alcance y Resultados Esperados
          </h2>
          <p className={stylesContrato.p}>
            Los resultados que se esperan del servicio de hospedaje son:
          </p>
          <ul>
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

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula III: Capacidad Máxima de Personas en el Servicio
          </h2>
          <p className={stylesContrato.p}>
            Este servicio ofrece una capacidad máxima de personas a alojar en el
            Hotel o Residencia de:{" "}
            <input
              className={stylesContrato.inputTexto}
              type="number"
              min="0"
              {...register("cantidad_persona", { required: true })}
            />
            .
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula IV: Obligaciones de las Partes
          </h2>
          <p className={stylesContrato.p}>
            Ambas partes se comprometen a cumplir con las obligaciones descritas
            en el presente contrato.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula V: Forma de Pago
          </h2>
          <p className={stylesContrato.p}>
            El Servicio acuerda realizar los pagos a través de{" "}
            <select
              {...register("id_metodo_pago", { required: true })}
              className={stylesContrato.opciones}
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
                  <option value="Divisas">Divisas</option>
                </>
              )}
            </select>{" "}
            con un costo de{" "}
            <input
              min="0"
              className={stylesContrato.inputTexto}
              type="number"
              placeholder="Costo del Servicio"
              {...register("costo", { required: true })}
            />{" "}
            $.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula VI: Vigencia del Servicio
          </h2>
          <p className={stylesContrato.p}>
            Este Servicio destinado a {opcionServicio || "servicio"} tendrá una
            duración de vigencia desde el{" "}
            <input
              className={stylesContrato.inputTexto}
              {...register("fecha_inicio", { required: true })}
              type="date"
            />{" "}
            hasta el{" "}
            <input
              className={stylesContrato.inputTexto}
              type="date"
              {...register("fecha_fin", { required: true })}
            />
            .
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula VII: Cláusulas de Incumplimiento
          </h2>
          <p className={stylesContrato.p}>
            En caso de incumplimiento del contrato por parte del Prestador, se
            aplicarán las sanciones correspondientes por incumplimiento de las
            cláusulas establecidas.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2
            className={stylesContrato.tituloHeader}
            style={{ marginBottom: "1rem" }}
          >
            Firmas:
          </h2>
          <div
            className={stylesContrato.contenedorFirma}
            style={{ columnGap: "2rem", wordBreak: "break-word" }}
          >
            <div className={stylesContrato.contenedorFirmaInterno}>
              <p
                className={stylesContrato.p}
                style={{
                  fontSize: "24px",
                  textAlign: "center",
                  ...(representanteSeleccionado === "Sin Firmar"
                    ? {
                        color: "red",
                        background: "yellow",
                        borderRadius: "10px",
                        padding: "0 5px",
                      }
                    : {}),
                }}
              >
                {representanteSeleccionado}
              </p>
              <p
                className={stylesContrato.p}
                style={{ textAlign: "center", fontSize: "23px" }}
              >
                Firma del Representante Legal
              </p>
            </div>

            <div className={stylesContrato.contenedorFirmaInterno}>
              <input
                className={stylesContrato.inputTexto}
                style={{ textAlign: "center" }}
                type="text"
                {...register("firma_paquete_turistico", { required: true })}
              />
              <p
                className={stylesContrato.p}
                style={{ textAlign: "center", fontSize: "23px" }}
              >
                Firma del Representante de Paquetes Turísticos
              </p>
            </div>
          </div>
        </section>

        {Object.keys(errors).length > 0 && (
          <p className={stylesContrato.p} style={{ color: "#ffeb3b" }}>
            Completa todos los campos obligatorios antes de guardar.
          </p>
        )}

        <section
          className={stylesContrato.sectionParteUno}
          style={{
            marginTop: "2rem",
            display: "grid",
            placeItems: "center",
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
        </section>
      </section>
    </form>
  );
};

export { ContratoServicioEditar };
