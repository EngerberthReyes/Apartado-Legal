"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import stylesContrato from "./styles-nuevocontrato.module.css";

const CARPETA_FIRMAS = "/Firmas_de_Representantes_Subidos";

const obtenerFechaCorta = (fecha) => {
  if (!fecha) return "No especificada";

  if (fecha instanceof Date && !Number.isNaN(fecha.getTime())) {
    const dia = String(fecha.getDate()).padStart(2, "0");
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const anio = fecha.getFullYear();
    return `${dia}-${mes}-${anio}`;
  }

  const texto = String(fecha).trim();
  const matchIso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    const [, anio, mes, dia] = matchIso;
    return `${dia}-${mes}-${anio}`;
  }

  const matchLatam = texto.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
  if (matchLatam) {
    const [, dia, mes, anio] = matchLatam;
    return `${dia}-${mes}-${anio}`;
  }

  const parsed = new Date(texto);
  if (!Number.isNaN(parsed.getTime())) {
    const dia = String(parsed.getDate()).padStart(2, "0");
    const mes = String(parsed.getMonth() + 1).padStart(2, "0");
    const anio = parsed.getFullYear();
    return `${dia}-${mes}-${anio}`;
  }

  return texto.split("T")[0];
};

const resolverUrlFirma = (valorFirma) => {
  if (!valorFirma || typeof valorFirma !== "string") return "";
  const limpio = valorFirma.trim();
  if (!limpio) return "";

  if (limpio.startsWith("http://") || limpio.startsWith("https://")) {
    return limpio;
  }

  const sinPrefijoPublic = limpio.replace(/^\/?public\//i, "");
  const partes = sinPrefijoPublic.split(/[/\\]/).filter(Boolean);
  const nombreArchivo = partes[partes.length - 1];

  if (!nombreArchivo) return "";
  return `${CARPETA_FIRMAS}/${encodeURIComponent(nombreArchivo)}`;
};

const FirmaImagen = ({ valorFirma, alt, title, style }) => {
  const [errorCarga, setErrorCarga] = useState(false);
  const src = resolverUrlFirma(valorFirma);

  if (!src || errorCarga) {
    return (
      <span
        style={{
          color: "#64748b",
          fontSize: "0.9rem",
          display: "inline-block",
          marginBottom: "10px",
        }}
      >
        Firma no disponible
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      title={title}
      width={240}
      height={240}
      unoptimized
      style={style}
      onError={() => setErrorCarga(true)}
    />
  );
};

const ContratoServicioPlantilla = ({
  servicios = [],
  especialActivo,
  handleClick,
}) => {
  const [tipoContratoId, setTipoContratoId] = useState(null);

  const listaServicios = Array.isArray(servicios) ? servicios : [];
  const contratoPrincipal = listaServicios[0] ?? {};

  useEffect(() => {
    const idContrato = listaServicios[0]?.id_tipo_contrato ?? null;
    setTipoContratoId(idContrato != null ? Number(idContrato) : null);
  }, [listaServicios]);

  const imprimirContratoServicio = useCallback(() => {
    const elemento = document.getElementById("imprimirContratoServicio");
    if (!elemento) return;

    const ventanaImpresion = window.open("", "_blank", "width=900,height=700");
    if (!ventanaImpresion) return;

    ventanaImpresion.document.open();
    ventanaImpresion.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Imprimir Contrato de Servicio</title>
          <style>
            @media print {
              @page {
                size: legal;
                margin: 1rem;
              }
              body {
                font-family: "Proxima Nova", Arial, sans-serif;
                margin: 0;
                padding: 0;
              }
            }
            body {
              font-family: "Proxima Nova", Arial, sans-serif;
              color: #111111;
              padding: 1rem;
            }
            img {
              max-width: 240px;
              max-height: 240px;
              object-fit: contain;
            }
          </style>
        </head>
        <body>
          ${elemento.innerHTML}
        </body>
      </html>
    `);
    ventanaImpresion.document.close();
    ventanaImpresion.focus();
    ventanaImpresion.print();
  }, []);

  const estiloFirma = {
    borderRadius: "0.5rem",
    boxShadow: "#eeeeee17 0.5rem 0.5rem 1rem, #eeeeee17 -0.5em -0.5rem 1rem",
    marginBottom: "10px",
    objectFit: "contain",
    maxHeight: "240px",
    width: "auto",
  };

  return (
    <>
      <section
        className={`contratoServicio ${stylesContrato.contenedorInformacion} ${
          especialActivo ? "" : stylesContrato.desaparecerContenedor
        }`}
        id="imprimirContratoServicio"
      >
        <section className={stylesContrato.contenedorTitulo}>
          <h1
            className={stylesContrato.tituloHeader}
            style={{ marginTop: "0px", textAlign: "center", width: "100%" }}
          >
            Contrato de Servicio
          </h1>
        </section>

        <section className={stylesContrato.contenedorTitulo}>
          <h2 style={{ textAlign: "center", width: "100%" }}>
            {contratoPrincipal.razon_social || "Razón social no disponible"}
          </h2>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Identificación de las Partes
          </h2>
          <p className={stylesContrato.p}>
            Prestador de Servicios:{" "}
            {contratoPrincipal.razon_social || "No especificado"}
          </p>
          <p className={stylesContrato.p}>
            Tipo de Servicio:{" "}
            {contratoPrincipal.categoria_empresa || "No especificado"}
          </p>
          <p className={stylesContrato.p}>
            Representante Legal: {contratoPrincipal.nombre || "No especificado"}
          </p>
          <p className={stylesContrato.p}>
            Empresa que optará por el Servicio: Paquetes Turísticos
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          {tipoContratoId === 1 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula I: Bases del Servicio
              </h2>
              <p className={stylesContrato.p}>
                El Prestador se compromete a proporcionar servicios de hospedaje
                de alta calidad para los huéspedes. Los servicios de hospedaje
                incluyen:
              </p>
              <ul>
                <li>Alojamiento.</li>
                <li>Limpieza.</li>
                <li>Servicio al cliente.</li>
                <li>Seguridad.</li>
              </ul>
            </>
          )}

          {tipoContratoId === 2 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula I: Bases del Servicio
              </h2>
              <p className={stylesContrato.p}>
                El Transportista se compromete a proporcionar servicios de
                transporte seguros y eficientes para los pasajeros. Los
                servicios de transporte incluyen:
              </p>
              <ul>
                <li>
                  Transporte terrestre, aéreo o marítimo (según corresponda).
                </li>
                <li>Seguridad durante el viaje.</li>
                <li>Comodidad para los pasajeros.</li>
                <li>Puntualidad en los horarios de salida y llegada.</li>
                <li>
                  Asistencia en caso de necesidades especiales de los pasajeros
                  (si aplica).
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === 3 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula I: Bases del Servicio
              </h2>
              <p className={stylesContrato.p}>
                El Prestador se compromete a proporcionar servicios de
                restauración de alta calidad para los clientes. Los servicios de
                restauración incluyen:
              </p>
              <ul>
                <li>Suministro de alimentos y bebidas de calidad.</li>
                <li>
                  Mantenimiento de la higiene y limpieza en todas las áreas del
                  restaurante.
                </li>
                <li>Atención al cliente profesional y cortés.</li>
                <li>Garantía de seguridad alimentaria y sanitaria.</li>
              </ul>
            </>
          )}

          <p className={stylesContrato.p}>
            Este contrato de servicio se aplica a{" "}
            <strong>
              {contratoPrincipal.categoria_empresa || "la categoría acordada"}
            </strong>
            .
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          {tipoContratoId === 1 && (
            <>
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
                  equipadas con todas las comodidades necesarias, incluyendo
                  cama cómoda, televisión, aire acondicionado y Wifi gratuito.
                </li>
                <li>
                  Limpieza: El Prestador se compromete a mantener las
                  habitaciones y las áreas comunes del alojamiento limpias y
                  ordenadas.
                </li>
                <li>
                  Servicio al cliente: El Prestador proporcionará un servicio al
                  cliente amigable y eficiente para responder a cualquier
                  pregunta o inquietud que los huéspedes puedan tener.
                </li>
                <li>
                  Seguridad: El Prestador garantizará la seguridad de los
                  huéspedes y sus pertenencias durante su estadía.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === 2 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p}>
                Los resultados esperados del servicio de transporte son:
              </p>
              <ul>
                <li>
                  Transporte seguro: El Transportista proporcionará un
                  transporte seguro y confiable para los pasajeros, garantizando
                  condiciones óptimas de viaje y respetando las normas de
                  tráfico y seguridad.
                </li>
                <li>
                  Puntualidad: El Transportista se compromete a cumplir con los
                  horarios de salida y llegada establecidos, asegurando que los
                  pasajeros lleguen a su destino a tiempo.
                </li>
                <li>
                  Comodidad: Se ofrecerá un ambiente cómodo y agradable durante
                  el viaje, asegurando que los pasajeros viajen en condiciones
                  confortables y con acceso a servicios básicos como aire
                  acondicionado y asientos ergonómicos.
                </li>
                <li>
                  Atención al cliente: El Transportista proporcionará un
                  servicio al cliente profesional y cortés, atendiendo cualquier
                  consulta o necesidad que los pasajeros puedan tener durante el
                  viaje.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === 3 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p}>
                Los resultados que se esperan del servicio de restaurante de
                alimentación son:
              </p>
              <ul>
                <li>
                  Calidad de los alimentos: El Restaurante se compromete a
                  proporcionar alimentos de alta calidad, frescos y preparados
                  con los mejores estándares de higiene y seguridad alimentaria.
                </li>
                <li>
                  Variedad de opciones: El Restaurante ofrecerá una amplia
                  variedad de platos y menús que satisfagan los gustos y
                  necesidades de los clientes, incluyendo opciones para dietas
                  especiales y restricciones alimentarias.
                </li>
                <li>
                  Servicio al cliente: El Restaurante proporcionará un servicio
                  al cliente atento y profesional, asegurando una experiencia
                  gastronómica agradable y satisfactoria para todos los
                  comensales.
                </li>
                <li>
                  Ambiente y limpieza: El Restaurante mantendrá un ambiente
                  limpio, acogedor y seguro para los clientes, garantizando
                  condiciones óptimas para disfrutar de la comida en un entorno
                  agradable.
                </li>
              </ul>
            </>
          )}
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula III: Capacidad Máxima de Personas en el Servicio
          </h2>
          <p className={stylesContrato.p}>
            Este servicio ofrece una capacidad máxima de personas de:{" "}
            {contratoPrincipal.cantidad_persona ?? "No especificada"}.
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
            {contratoPrincipal.tipo_pago || "medio no especificado"} con un
            costo de ${contratoPrincipal.costo ?? "0"}.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula VI: Vigencia del Servicio
          </h2>
          <p className={stylesContrato.p} style={{ wordBreak: "break-word" }}>
            Este Servicio destinado a{" "}
            {contratoPrincipal.tipo_contrato || "servicio"} tendrá una duración
            de vigencia desde el{" "}
            {obtenerFechaCorta(contratoPrincipal.fecha_inicio)} hasta el{" "}
            {obtenerFechaCorta(contratoPrincipal.fecha_fin)}.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula VII: Cláusula de Incumplimiento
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
          <section
            className={stylesContrato.contenedorFirma}
            style={{
              columnGap: "2rem",
              wordBreak: "break-word",
              flexDirection: "column",
            }}
          >
            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={{ width: "50%" }}
            >
              <FirmaImagen
                valorFirma={contratoPrincipal.firma_representante_legal}
                alt="Firma del Representante Legal"
                title="Firma del Representante Legal"
                style={estiloFirma}
              />
              <p style={{ fontSize: "20px" }}>Firma del Representante Legal</p>
            </section>

            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={{ width: "100%", textAlign: "center" }}
            >
              <FirmaImagen
                valorFirma={contratoPrincipal.firma_paquete_turistico}
                alt="Firma de Nuestra Empresa Turística"
                title="Firma de Nuestra Empresa Turística"
                style={estiloFirma}
              />
              <p style={{ fontSize: "20px" }}>
                Firma del Representante de Paquetes Turísticos
              </p>
            </section>
          </section>
        </section>
      </section>

      <section
        className={stylesContrato.sectionParteUno}
        style={{
          margin: "2rem 0",
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "1.5rem",
        }}
      >
        <button
          type="button"
          className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
          style={{ textAlign: "center", width: "min(100%, 24rem)" }}
          onClick={handleClick}
        >
          Cerrar la Visualización del Contrato
        </button>

        <button
          type="button"
          className={stylesContrato.boton}
          style={{ textAlign: "center", width: "min(100%, 15rem)" }}
          title="Imprimir Contrato de Servicio"
          onClick={imprimirContratoServicio}
        >
          Imprimir Contrato
        </button>
      </section>
    </>
  );
};

export { ContratoServicioPlantilla };
