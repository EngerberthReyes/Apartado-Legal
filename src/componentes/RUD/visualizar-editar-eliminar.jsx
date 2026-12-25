"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Image from "next/image";
import styleContenedorFixed from "../informacionModal.module.css";
import stylesContrato from "../styles-nuevocontrato.module.css";
import { ContratoSeguroPlantilla } from "../contratoSeguroPlantilla";

const CARPETA_FIRMAS = "/Firmas_de_Representantes_Subidos";
const IDS_SERVICIO_VALIDOS = new Set([1, 2, 3]);
const IDS_SEGURO_VALIDOS = new Set([4, 5, 6]);

const ESTILO_FIRMA = {
  borderRadius: "0.5rem",
  boxShadow: "#eeeeee17 0.5rem 0.5rem 1rem, #eeeeee17 -0.5em -0.5rem 1rem",
  marginBottom: "10px",
  objectFit: "contain",
  maxHeight: "240px",
  width: "auto",
};

const formatearFechaCorta = (fecha) => {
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

const resolverUrlFirma = (valorFirma) => {
  if (!valorFirma || typeof valorFirma !== "string") return "";
  const limpio = valorFirma.trim();
  if (!limpio) return "";

  if (
    limpio.startsWith("http://") ||
    limpio.startsWith("https://") ||
    limpio.startsWith("data:image/")
  ) {
    return limpio;
  }

  const sinPrefijoPublic = limpio.replace(/^\/?public\//i, "");
  const partes = sinPrefijoPublic.split(/[/\\]/).filter(Boolean);
  const nombreArchivo = partes[partes.length - 1];

  if (!nombreArchivo) return "";

  let decodificado = nombreArchivo;
  try {
    decodificado = decodeURIComponent(nombreArchivo);
  } catch {
    decodificado = nombreArchivo;
  }

  return `${CARPETA_FIRMAS}/${encodeURIComponent(decodificado)}`;
};

const resolverTipoContratoId = (contrato) => {
  const rawId = contrato?.id_tipo_contrato;
  if (rawId !== undefined && rawId !== null && String(rawId).trim() !== "") {
    const idNum = Number(rawId);
    if (
      Number.isInteger(idNum) &&
      (IDS_SERVICIO_VALIDOS.has(idNum) || IDS_SEGURO_VALIDOS.has(idNum))
    ) {
      return idNum;
    }
  }

  const textoTipo = String(
    contrato?.tipo_contrato ?? contrato?.categoria_empresa ?? "",
  )
    .toLowerCase()
    .trim();

  if (textoTipo.includes("vida")) return 4;
  if (textoTipo.includes("mortuor") || textoTipo.includes("funerar")) return 6;
  if (textoTipo.includes("seguro") && textoTipo.includes("transporte"))
    return 5;
  if (textoTipo.includes("hospedaje")) return 1;
  if (textoTipo.includes("transporte")) return 2;
  if (textoTipo.includes("aliment") || textoTipo.includes("restaurante")) {
    return 3;
  }

  return null;
};

const esContratoSeguro = (contrato) => {
  const idResuelto = resolverTipoContratoId(contrato);
  return idResuelto !== null && IDS_SEGURO_VALIDOS.has(idResuelto);
};

const resolverTipoServicioId = (contrato) => {
  const idResuelto = resolverTipoContratoId(contrato);
  return idResuelto !== null && IDS_SERVICIO_VALIDOS.has(idResuelto)
    ? idResuelto
    : null;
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
    width: "min(940px, 95vw)",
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
    width: "40px",
    height: "40px",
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
    marginBottom: "1.15rem",
  },
  title: {
    margin: 0,
    fontSize: "1.45rem",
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
    lineHeight: 1.5,
  },
  currentValue: {
    color: "#e2e8f0",
    fontWeight: 600,
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "0.65rem 1rem",
  },
  input: {
    backgroundColor: "#060913",
    color: "#ffffff",
    border: "1px solid #334155",
    borderRadius: "8px",
    padding: "0.5rem 0.75rem",
    fontSize: "0.95rem",
    width: "100%",
    boxSizing: "border-box",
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
    gap: "0.45rem",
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

const FirmaImagen = ({ valorFirma, alt, title, style }) => {
  const [errorCarga, setErrorCarga] = useState(false);
  const src = resolverUrlFirma(valorFirma);

  useEffect(() => {
    setErrorCarga(false);
  }, [src]);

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
      key={src}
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

const ClausulasPorTipo = ({ tipoContratoId }) => {
  if (tipoContratoId === 1) {
    return (
      <>
        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula I: Bases del Servicio
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            El Prestador se compromete a proporcionar servicios de hospedaje de
            alta calidad para los huéspedes. Los servicios de hospedaje
            incluyen:
          </p>
          <ul style={ui.currentLabel}>
            <li>Alojamiento.</li>
            <li>Limpieza.</li>
            <li>Servicio al cliente.</li>
            <li>Seguridad.</li>
          </ul>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Este contrato de servicio se aplica a{" "}
            <strong style={ui.currentValue}>Hospedaje</strong>.
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula II: Alcance y Resultados Esperados
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Los resultados que se esperan del servicio de hospedaje son:
          </p>
          <ul style={ui.currentLabel}>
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
      </>
    );
  }

  if (tipoContratoId === 2) {
    return (
      <>
        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula I: Bases del Servicio
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            El Transportista se compromete a proporcionar servicios de
            transporte seguros y eficientes para los pasajeros. Los servicios de
            transporte incluyen:
          </p>
          <ul style={ui.currentLabel}>
            <li>Transporte terrestre, aéreo o marítimo (según corresponda).</li>
            <li>Seguridad durante el viaje.</li>
            <li>Comodidad para los pasajeros.</li>
            <li>Puntualidad en los horarios de salida y llegada.</li>
            <li>
              Asistencia en caso de necesidades especiales de los pasajeros (si
              aplica).
            </li>
          </ul>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Este contrato de servicio se aplica a{" "}
            <strong style={ui.currentValue}>Transporte</strong>.
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula II: Alcance y Resultados Esperados
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Los resultados esperados del servicio de transporte son:
          </p>
          <ul style={ui.currentLabel}>
            <li>
              Transporte seguro: El Transportista proporcionará un transporte
              seguro y confiable para los pasajeros, garantizando condiciones
              óptimas de viaje y respetando las normas de tráfico y seguridad.
            </li>
            <li>
              Puntualidad: El Transportista se compromete a cumplir con los
              horarios de salida y llegada establecidos, asegurando que los
              pasajeros lleguen a su destino a tiempo.
            </li>
            <li>
              Comodidad: Se ofrecerá un ambiente cómodo y agradable durante el
              viaje, asegurando que los pasajeros viajen en condiciones
              confortables y con acceso a servicios básicos como aire
              acondicionado y asientos ergonómicos.
            </li>
            <li>
              Atención al cliente: El Transportista proporcionará un servicio al
              cliente profesional y cortés, atendiendo cualquier consulta o
              necesidad que los pasajeros puedan tener durante el viaje.
            </li>
          </ul>
        </section>
      </>
    );
  }

  if (tipoContratoId === 3) {
    return (
      <>
        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula I: Bases del Servicio
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            El Prestador se compromete a proporcionar servicios de restauración
            de alta calidad para los clientes. Los servicios de restauración
            incluyen:
          </p>
          <ul style={ui.currentLabel}>
            <li>Suministro de alimentos y bebidas de calidad.</li>
            <li>
              Mantenimiento de la higiene y limpieza en todas las áreas del
              restaurante.
            </li>
            <li>Atención al cliente profesional y cortés.</li>
            <li>Garantía de seguridad alimentaria y sanitaria.</li>
          </ul>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Este contrato de servicio se aplica a{" "}
            <strong style={ui.currentValue}>Alimentación</strong>.
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula II: Alcance y Resultados Esperados
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Los resultados que se esperan del servicio de restaurante de
            alimentación son:
          </p>
          <ul style={ui.currentLabel}>
            <li>
              Calidad de los alimentos: El Restaurante se compromete a
              proporcionar alimentos de alta calidad, frescos y preparados con
              los mejores estándares de higiene y seguridad alimentaria.
            </li>
            <li>
              Variedad de opciones: El Restaurante ofrecerá una amplia variedad
              de platos y menús que satisfagan los gustos y necesidades de los
              clientes, incluyendo opciones para dietas especiales y
              restricciones alimentarias.
            </li>
            <li>
              Servicio al cliente: El Restaurante proporcionará un servicio al
              cliente atento y profesional, asegurando una experiencia
              gastronómica agradable y satisfactoria para todos los comensales.
            </li>
            <li>
              Ambiente y limpieza: El Restaurante mantendrá un ambiente limpio,
              acogedor y seguro para los clientes, garantizando condiciones
              óptimas para disfrutar de la comida en un entorno agradable.
            </li>
          </ul>
        </section>
      </>
    );
  }

  return (
    <>
      <section style={ui.card} className={stylesContrato.sectionParteUno}>
        <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
          Cláusula I: Bases del Servicio
        </h3>
        <p className={stylesContrato.p} style={ui.currentLabel}>
          El Prestador se compromete a proporcionar el servicio contratado
          conforme a los términos acordados.
        </p>
      </section>

      <section style={ui.card} className={stylesContrato.sectionParteUno}>
        <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
          Cláusula II: Alcance y Resultados Esperados
        </h3>
        <p className={stylesContrato.p} style={ui.currentLabel}>
          Los resultados esperados corresponden a la prestación oportuna y
          conforme a las condiciones pactadas.
        </p>
      </section>
    </>
  );
};

const ContenidoContratoServicio = ({
  servicios = [],
  especialActivo,
  handleClick,
}) => {
  const listaServicios = Array.isArray(servicios) ? servicios : [];
  const contratoPrincipal = listaServicios[0] ?? {};
  const tipoContratoId = resolverTipoServicioId(contratoPrincipal);

  const etiquetaVigencia =
    tipoContratoId === 1
      ? "Hospedaje"
      : tipoContratoId === 2
        ? "Transporte"
        : tipoContratoId === 3
          ? "Alimentación"
          : "Servicio";

  const tipoServicioTexto =
    etiquetaVigencia !== "Servicio"
      ? etiquetaVigencia
      : contratoPrincipal.categoria_empresa ||
        contratoPrincipal.tipo_contrato ||
        "No especificado";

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

  return (
    <>
      <section
        className={`contratoServicio ${stylesContrato.contenedorInformacion} ${
          especialActivo ? "" : stylesContrato.desaparecerContenedor
        }`}
        id="imprimirContratoServicio"
      >
        <header
          style={ui.headerBox}
          className={stylesContrato.contenedorTitulo}
        >
          <h2 style={ui.title} className={stylesContrato.tituloHeader}>
            Contrato de Servicio
          </h2>
          <section style={ui.metaRow}>
            <span style={ui.metaBadge}>
              Razón Social:{" "}
              {contratoPrincipal.razon_social || "Razón social no disponible"}
            </span>
            <span style={ui.metaBadge}>Tipo: {tipoServicioTexto}</span>
          </section>
        </header>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Identificación de las Partes
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Prestador de Servicios:{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.razon_social || "No especificado"}
            </span>
          </p>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Tipo de Servicio:{" "}
            <span style={ui.currentValue}>{tipoServicioTexto}</span>
          </p>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Representante Legal:{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.nombre || "No especificado"}
            </span>
          </p>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Empresa que optará por el Servicio:{" "}
            <span style={ui.currentValue}>Paquetes Turísticos</span>
          </p>
        </section>

        <ClausulasPorTipo tipoContratoId={tipoContratoId} />

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula III: Capacidad Máxima de Personas en el Servicio
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Este servicio ofrece una capacidad máxima de personas de:{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.cantidad_persona ?? "No especificada"}
            </span>
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula IV: Obligaciones de las Partes
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            Ambas partes se comprometen a cumplir con las obligaciones descritas
            en el presente contrato.
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula V: Forma de Pago
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            El Servicio acuerda realizar los pagos a través de{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.tipo_pago || "medio no especificado"}
            </span>{" "}
            con un costo de{" "}
            <span style={ui.currentValue}>
              ${contratoPrincipal.costo ?? "0"}
            </span>
            .
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula VI: Vigencia del Servicio
          </h3>
          <p
            className={stylesContrato.p}
            style={{ ...ui.currentLabel, wordBreak: "break-word" }}
          >
            Este Servicio destinado a{" "}
            <span style={ui.currentValue}>{etiquetaVigencia}</span> tendrá una
            duración de vigencia desde el{" "}
            <span style={ui.currentValue}>
              {formatearFechaCorta(contratoPrincipal.fecha_inicio)}
            </span>{" "}
            hasta el{" "}
            <span style={ui.currentValue}>
              {formatearFechaCorta(contratoPrincipal.fecha_fin)}
            </span>
            .
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Cláusula VII: Cláusula de Incumplimiento
          </h3>
          <p className={stylesContrato.p} style={ui.currentLabel}>
            En caso de incumplimiento del contrato por parte del Prestador, se
            aplicarán las sanciones correspondientes por incumplimiento de las
            cláusulas establecidas.
          </p>
        </section>

        <section style={ui.card} className={stylesContrato.sectionParteUno}>
          <h3 style={ui.cardTitle} className={stylesContrato.tituloHeader}>
            Firmas
          </h3>
          <section
            className={stylesContrato.contenedorFirma}
            style={{
              columnGap: "2rem",
              display: "flex",
              wordBreak: "break-word",
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={{ width: "30%" }}
            >
              <FirmaImagen
                valorFirma={contratoPrincipal.firma_representante_legal}
                alt="Firma del Representante Legal"
                title="Firma del Representante Legal"
                style={ESTILO_FIRMA}
              />
              <p style={{ ...ui.currentLabel, fontSize: "1rem" }}>
                Firma del Representante Legal
              </p>
            </section>

            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={{ width: "30%", textAlign: "center" }}
            >
              <FirmaImagen
                valorFirma={contratoPrincipal.firma_paquete_turistico}
                alt="Firma de Nuestra Empresa Turística"
                title="Firma de Nuestra Empresa Turística"
                style={ESTILO_FIRMA}
              />
              <p style={{ ...ui.currentLabel, fontSize: "1rem" }}>
                Firma del Representante de Paquetes Turísticos
              </p>
            </section>
          </section>
        </section>
      </section>

      <section
        className={stylesContrato.sectionParteUno}
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0.9rem",
          alignItems: "center",
          marginTop: "1.25rem",
          flexDirection: "row",
        }}
      >
        <button
          type="button"
          className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
          style={ui.btnCancel}
          onClick={handleClick}
        >
          Cerrar la Visualización del Contrato
        </button>

        <button
          type="button"
          className={`${stylesContrato.boton} ${stylesContrato.botonHoverVerde}`}
          style={ui.btnSave}
          title="Imprimir Contrato de Servicio"
          onClick={imprimirContratoServicio}
        >
          Imprimir Contrato
        </button>
      </section>
    </>
  );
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
      {listaSeleccionados.map((datosGet, index) => {
        const contratoConTipo = {
          ...datosGet,
          id_tipo_contrato: resolverTipoContratoId(datosGet),
        };

        return (
          <section
            key={datosGet.id_contrato ?? `vis-${index}`}
            className={`animate__animated ${styleContenedorFixed.sectionFixed}`}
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
                title="Cerrar Visualización de Contratos [Atajo: Esc o Escape]"
                aria-label="Cerrar Visualización de Contratos"
              >
                <Image
                  src="/IMG/Banner/x.png"
                  width={20}
                  height={20}
                  alt="Cerrar"
                />
              </button>

              <section
                className={`${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`}
              >
                <section
                  className={`${styleContenedorFixed.contenedor} animate__animated animate__fadeInDown`}
                >
                  {esContratoSeguro(contratoConTipo) ? (
                    <ContratoSeguroPlantilla
                      servicios={[contratoConTipo]}
                      especialActivo={especialActivo}
                      handleClick={handleClick}
                    />
                  ) : (
                    <ContenidoContratoServicio
                      handleClick={handleClick}
                      servicios={[contratoConTipo]}
                      especialActivo={especialActivo}
                    />
                  )}
                </section>
              </section>
            </section>
          </section>
        );
      })}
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
  const [errorGuardar, setErrorGuardar] = useState("");

  const listaEditar = Array.isArray(editar) ? editar : [];
  const contratoActual = listaEditar[0] ?? null;
  const estaActivo = Boolean(especialActivo && listaEditar.length > 0);

  useEffect(() => {
    setFechaActual(new Date().toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    if (contratoActual) {
      setErrorGuardar("");
      setId(contratoActual.id_contrato ?? null);
      reset({
        cantidad_persona: contratoActual.cantidad_persona ?? "",
        id_metodo_pago: contratoActual.id_metodo_pago ?? 2,
        costo: contratoActual.costo ?? "",
        fecha_inicio: formatearFechaInputIso(contratoActual.fecha_inicio),
        fecha_fin: formatearFechaInputIso(contratoActual.fecha_fin),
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
      setErrorGuardar("No se encontró el ID del contrato a editar.");
      return;
    }

    setErrorGuardar("");

    try {
      await axios.put(`/API/ctss_contratos/${contratoId}`, {
        ...datosEditados,
        fecha_inicio: formatearFechaInputIso(datosEditados.fecha_inicio),
        fecha_fin: formatearFechaInputIso(datosEditados.fecha_fin),
      });
      if (typeof handleClick === "function") {
        handleClick();
      }
      if (typeof loadingData === "function") {
        loadingData();
      }
      reset();
    } catch (error) {
      console.error("Error al actualizar el contrato:", error);
      setErrorGuardar(
        error?.response?.data?.error ||
          error?.message ||
          "Error al actualizar el contrato.",
      );
    }
  };

  if (!estaActivo) {
    return null;
  }

  return (
    <>
      {listaEditar.map((datosGet, index) => {
        const tipoResuelto = resolverTipoContratoId(datosGet);
        const clasificacionTexto = esContratoSeguro(datosGet)
          ? "Seguro"
          : "Servicio";

        return (
          <section
            key={datosGet.id_contrato ?? `edit-${index}`}
            className={`animate__animated ${styleContenedorFixed.sectionFixed}`}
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
                title="Cerrar Edición [Atajo: Esc o Escape]"
                aria-label="Cerrar Edición"
              >
                <Image
                  src="/IMG/Banner/x.png"
                  width={20}
                  height={20}
                  alt="Cerrar"
                />
              </button>

              <section
                className={`${styleContenedorFixed.informContenedor} ${styleContenedorFixed.especialMente}`}
              >
                <header style={ui.headerBox}>
                  <h2 style={ui.title}>Editar Contrato</h2>
                  <section style={ui.metaRow}>
                    <span style={ui.metaBadge}>
                      Razón Social: {datosGet.razon_social || "No especificada"}
                    </span>
                    <span style={ui.metaBadge}>
                      Clasificación: {clasificacionTexto}
                    </span>
                    {tipoResuelto !== null && (
                      <span style={ui.metaBadge}>Tipo ID: {tipoResuelto}</span>
                    )}
                  </section>
                </header>

                <section style={ui.card}>
                  <h3 style={ui.cardTitle}>Información Actual del Contrato</h3>
                  <div style={ui.infoGrid}>
                    <p style={ui.currentLabel}>
                      Prestador:{" "}
                      <span style={ui.currentValue}>
                        {datosGet.razon_social || "No especificado"}
                      </span>
                    </p>
                    <p style={ui.currentLabel}>
                      Representante Legal:{" "}
                      <span style={ui.currentValue}>
                        {datosGet.nombre || "No especificado"}
                      </span>
                    </p>
                    <p style={ui.currentLabel}>
                      Categoría / Tipo:{" "}
                      <span style={ui.currentValue}>
                        {datosGet.categoria_empresa ||
                          datosGet.tipo_contrato ||
                          "No especificado"}
                      </span>
                    </p>
                    <p style={ui.currentLabel}>
                      Método de Pago Actual:{" "}
                      <span style={ui.currentValue}>
                        {datosGet.tipo_pago ||
                          (datosGet.id_metodo_pago
                            ? `Método #${datosGet.id_metodo_pago}`
                            : "No especificado")}
                      </span>
                    </p>
                    <p style={ui.currentLabel}>
                      Capacidad Actual:{" "}
                      <span style={ui.currentValue}>
                        {datosGet.cantidad_persona ?? "No especificada"}
                      </span>
                    </p>
                    <p style={ui.currentLabel}>
                      Costo Actual:{" "}
                      <span style={ui.currentValue}>
                        ${datosGet.costo ?? "0"}
                      </span>
                    </p>
                    <p style={ui.currentLabel}>
                      Vigencia Actual:{" "}
                      <span style={ui.currentValue}>
                        {formatearFechaCorta(datosGet.fecha_inicio)} al{" "}
                        {formatearFechaCorta(datosGet.fecha_fin)}
                      </span>
                    </p>
                  </div>
                </section>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  style={ui.card}
                  className={stylesContrato.sectionParteUno}
                >
                  <h3 style={ui.cardTitle}>Modificar Datos del Contrato</h3>

                  <div style={ui.gridTwo}>
                    <div style={ui.fieldCol}>
                      <label htmlFor="cantidad_persona" style={ui.currentLabel}>
                        Capacidad de personas
                      </label>
                      <input
                        id="cantidad_persona"
                        type="number"
                        min="1"
                        style={ui.input}
                        {...register("cantidad_persona", {
                          required: "La capacidad es obligatoria",
                          min: { value: 1, message: "Debe ser al menos 1" },
                        })}
                      />
                      {errors.cantidad_persona && (
                        <p style={ui.error}>
                          {errors.cantidad_persona.message}
                        </p>
                      )}
                    </div>

                    <div style={ui.fieldCol}>
                      <label htmlFor="costo" style={ui.currentLabel}>
                        Costo
                      </label>
                      <input
                        id="costo"
                        type="number"
                        step="0.01"
                        min="0"
                        style={ui.input}
                        {...register("costo", {
                          required: "El costo es obligatorio",
                        })}
                      />
                      {errors.costo && (
                        <p style={ui.error}>{errors.costo.message}</p>
                      )}
                    </div>

                    <div style={ui.fieldCol}>
                      <label htmlFor="fecha_inicio" style={ui.currentLabel}>
                        Fecha de inicio
                      </label>
                      <input
                        id="fecha_inicio"
                        type="date"
                        max={fechaFin || undefined}
                        style={ui.input}
                        {...register("fecha_inicio", {
                          required: "La fecha de inicio es obligatoria",
                        })}
                      />
                      {errors.fecha_inicio && (
                        <p style={ui.error}>{errors.fecha_inicio.message}</p>
                      )}
                    </div>

                    <div style={ui.fieldCol}>
                      <label htmlFor="fecha_fin" style={ui.currentLabel}>
                        Fecha de fin
                      </label>
                      <input
                        id="fecha_fin"
                        type="date"
                        min={fechaInicio || fechaActual || undefined}
                        style={ui.input}
                        {...register("fecha_fin", {
                          required: "La fecha de fin es obligatoria",
                        })}
                      />
                      {errors.fecha_fin && (
                        <p style={ui.error}>{errors.fecha_fin.message}</p>
                      )}
                    </div>
                  </div>

                  {errorGuardar && <p style={ui.errorBanner}>{errorGuardar}</p>}

                  <div style={ui.actions}>
                    <button
                      type="button"
                      style={ui.btnCancel}
                      onClick={handleClick}
                      disabled={isSubmitting}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      style={ui.btnSave}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Guardando..." : "Guardar cambios"}
                    </button>
                  </div>
                </form>
              </section>
            </section>
          </section>
        );
      })}
    </>
  );
};

const EliminarContrato = ({ eliminar = [], especialActivo }) => {
  const listaEliminar = Array.isArray(eliminar) ? eliminar : [];
  if (!especialActivo || listaEliminar.length === 0) {
    return null;
  }

  return (
    <section style={ui.deleteBox}>
      <p style={ui.deleteTitle}>
        Confirmando acción sobre {listaEliminar.length}{" "}
        {listaEliminar.length === 1 ? "contrato" : "contratos"}...
      </p>
    </section>
  );
};

export { VisualizarContrato, EditarContrato, EliminarContrato };
