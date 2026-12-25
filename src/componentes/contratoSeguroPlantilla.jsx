"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import stylesContrato from "./styles-nuevocontrato.module.css";

const CARPETA_FIRMAS = "/Firmas_de_Representantes_Subidos";
const IDS_SEGURO_VALIDOS = new Set([4, 5, 6]);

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

const resolverTipoSeguroId = (contrato) => {
  if (!contrato || typeof contrato !== "object") return null;

  if (
    contrato?.id_tipo_contrato !== undefined &&
    contrato?.id_tipo_contrato !== null &&
    String(contrato.id_tipo_contrato).trim() !== ""
  ) {
    const idNum = Number(contrato.id_tipo_contrato);
    if (Number.isInteger(idNum) && IDS_SEGURO_VALIDOS.has(idNum)) {
      return idNum;
    }
  }

  const texto = String(
    contrato?.tipo_contrato ?? contrato?.categoria_empresa ?? "",
  )
    .toLowerCase()
    .trim();

  if (texto.includes("vida")) return 4;
  if (texto.includes("mortuor") || texto.includes("funerar")) return 6;
  if (texto.includes("seguro") && texto.includes("transporte")) return 5;

  return null;
};

const FirmaBox = ({ valorFirma, alt, title, placeholderStyle }) => {
  const [errorCarga, setErrorCarga] = useState(false);
  const src = resolverUrlFirma(valorFirma);

  useEffect(() => {
    setErrorCarga(false);
  }, [src]);

  if (!src || errorCarga) {
    return <span style={placeholderStyle}>Firma no disponible</span>;
  }

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      title={title}
      width={260}
      height={130}
      unoptimized
      style={{ objectFit: "contain", maxHeight: "130px", width: "auto" }}
      onError={() => setErrorCarga(true)}
    />
  );
};

const ui = {
  documento: {
    maxWidth: "920px",
    margin: "0 auto",
    padding: "1.35rem",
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
    padding: "1.45rem",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #172554 0%, #0f172a 100%)",
    border: "1px solid #2563eb55",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
  },
  title: {
    margin: 0,
    fontSize: "1.55rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  subtitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: 600,
    color: "#93c5fd",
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
    margin: 0,
    lineHeight: 1.6,
    color: "#e2e8f0",
    wordBreak: "break-word",
  },
  list: {
    margin: 0,
    padding: 0,
    listStylePosition: "inside",
    display: "flex",
    flexDirection: "column",
    gap: "0.45rem",
    color: "#cbd5e1",
    lineHeight: 1.55,
  },
  signaturesRow: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    justifyContent: "space-around",
    gap: "1.2rem",
    width: "100%",
  },
  sigCol: {
    flex: "1 1 240px",
    maxWidth: "380px",
    padding: "1.1rem",
    borderRadius: "12px",
    backgroundColor: "#0b1120",
    border: "1px solid #1e293b",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.85rem",
    textAlign: "center",
  },
  sigBox: {
    width: "100%",
    minHeight: "140px",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    padding: "0.65rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  sigPlaceholder: {
    color: "#64748b",
    fontSize: "0.88rem",
  },
  sigLabel: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#e2e8f0",
    textAlign: "center",
  },
  actions: {
    maxWidth: "920px",
    margin: "1.25rem auto 0",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: "0.9rem",
  },
  btnClose: {
    padding: "0.7rem 1.35rem",
    borderRadius: "10px",
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    border: "1px solid #475569",
    fontWeight: 600,
    cursor: "pointer",
  },
  btnPrint: {
    padding: "0.7rem 1.5rem",
    borderRadius: "10px",
    backgroundColor: "#1d4ed8",
    color: "#ffffff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer",
  },
};

const ContratoSeguroPlantilla = ({
  servicios = [],
  especialActivo,
  handleClick,
}) => {
  const listaServicios = Array.isArray(servicios) ? servicios : [];
  const contratoPrincipal = listaServicios[0] ?? {};
  const tipoContratoId = resolverTipoSeguroId(contratoPrincipal);

  const etiquetaSeguro =
    tipoContratoId === 4
      ? "Seguro de Vida"
      : tipoContratoId === 5
        ? "Seguro de Transporte"
        : tipoContratoId === 6
          ? "Seguro Mortuorio"
          : contratoPrincipal.tipo_contrato || "Seguro";

  const tipoSeguroTexto =
    contratoPrincipal.categoria_empresa ||
    (tipoContratoId !== null ? etiquetaSeguro : "No especificado");

  const imprimirContratoSeguro = useCallback(() => {
    const elemento = document.getElementById("imprimirContratoSeguro");
    if (!elemento) return;

    const ventanaImpresion = window.open("", "_blank", "width=900,height=700");
    if (!ventanaImpresion) return;

    ventanaImpresion.document.open();
    ventanaImpresion.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Imprimir Contrato de Seguro</title>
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
              max-width: 260px;
              max-height: 130px;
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
        style={ui.documento}
        id="imprimirContratoSeguro"
      >
        <header className={stylesContrato.contenedorTitulo} style={ui.hero}>
          <h1 className={stylesContrato.tituloHeader} style={ui.title}>
            Contrato de Seguro
          </h1>
          <h2 style={ui.subtitle}>
            {contratoPrincipal.razon_social || "Razón social no disponible"}
          </h2>
        </header>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Identificación de las Partes
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            <span>Prestador de Seguros: </span>
            <strong>
              {contratoPrincipal.razon_social || "No especificado"}
            </strong>
          </p>
          <p className={stylesContrato.p} style={ui.row}>
            <span>Tipo de Seguro: </span>
            <strong>{tipoSeguroTexto}</strong>
          </p>
          <p className={stylesContrato.p} style={ui.row}>
            <span>Representante Legal: </span>
            <strong>{contratoPrincipal.nombre || "No especificado"}</strong>
          </p>
          <p className={stylesContrato.p} style={ui.row}>
            <span>Empresa que optará por el Seguro: </span>
            <strong>Paquetes Turísticos</strong>
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          {tipoContratoId === 4 && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula I: Cobertura del Seguro de Vida
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                El Prestador se compromete a proporcionar seguros de vida
                integrales para los beneficiarios designados. La cobertura del
                seguro de vida incluye:
              </p>
              <ul style={ui.list}>
                <li>Beneficio por fallecimiento.</li>
                <li>Beneficios adicionales por accidentes.</li>
                <li>Beneficios por enfermedades graves.</li>
              </ul>
            </>
          )}

          {tipoContratoId === 5 && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula I: Cobertura y Compromisos del Seguro de Transporte
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                El asegurador se compromete a proporcionar seguros de transporte
                seguros y eficientes para los pasajeros. Los seguros de
                transporte incluyen:
              </p>
              <ul style={ui.list}>
                <li>Asistencia en caso de necesidades en el transporte.</li>
              </ul>
            </>
          )}

          {tipoContratoId === 6 && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula I: Cobertura y Compromisos del Seguro Mortuorio
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                El Asegurador se compromete a proporcionar servicios de alta
                calidad para los clientes en el marco del seguro mortuorio. Los
                servicios incluyen:
              </p>
              <ul style={ui.list}>
                <li>
                  Suministro de ataúdes y urnas de calidad para eventos
                  conmemorativos.
                </li>
                <li>
                  Mantenimiento de la limpieza y la higiene en todas las áreas
                  destinadas a los servicios funerarios.
                </li>
                <li>
                  Atención al cliente profesional y cortés durante el proceso de
                  organización y ejecución de los servicios funerarios.
                </li>
                <li>
                  Garantía de seguridad en todos los aspectos relacionados con
                  la manipulación y el transporte de los restos mortales.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === null && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula I: Cobertura y Compromisos del Seguro
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                El Prestador se compromete a proporcionar la cobertura de seguro
                acordada conforme a los términos del presente contrato.
              </p>
            </>
          )}

          <p className={stylesContrato.p} style={ui.row}>
            Este contrato de seguro se aplica a{" "}
            <strong>
              {contratoPrincipal.categoria_empresa || etiquetaSeguro}
            </strong>
            .
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          {tipoContratoId === 4 && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula II: Cobertura y Beneficios Esperados
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                Los beneficios que se esperan del seguro de vida son:
              </p>
              <ul style={ui.list}>
                <li>
                  Cobertura de Fallecimiento: El asegurador proporcionará una
                  suma asegurada en caso de fallecimiento del asegurado,
                  destinada a beneficiarios designados para ayudar a cubrir
                  gastos y proporcionar apoyo financiero en momentos difíciles.
                </li>
                <li>
                  Beneficios Adicionales: Además de la cobertura básica, el
                  contrato de seguro puede incluir beneficios adicionales como
                  cobertura por fallecimiento accidental, enfermedades críticas
                  o invalidez total y permanente, según los términos acordados.
                </li>
                <li>
                  Asistencia en Vida: El asegurador puede ofrecer servicios de
                  asistencia en vida, como asesoramiento médico telefónico,
                  programas de bienestar y descuentos en servicios de salud,
                  para promover el bienestar general del asegurado.
                </li>
                <li>
                  Flexibilidad en Pago de Primas: El contrato puede permitir
                  flexibilidad en el pago de primas, como opciones de pago
                  mensual, trimestral o anual, para adaptarse a las necesidades
                  financieras del asegurado.
                </li>
                <li>
                  Proceso de Reclamación: El asegurador se compromete a
                  facilitar un proceso de reclamación ágil y eficiente para que
                  los beneficiarios puedan recibir los beneficios en caso de
                  fallecimiento del asegurado, con un servicio al cliente
                  dedicado para atender cualquier pregunta o inquietud.
                </li>
                <li>
                  Protección y Seguridad Financiera: El seguro de vida
                  proporciona una capa adicional de protección y seguridad
                  financiera para el asegurado y sus seres queridos, asegurando
                  que estén preparados financieramente para hacer frente a
                  circunstancias adversas.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === 5 && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                Los resultados esperados del seguro de transporte son:
              </p>
              <ul style={ui.list}>
                <li>
                  Atención a cualquier inconveniente con el transporte durante
                  el viaje.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === 6 && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                Los resultados que se esperan del seguro de atención funeraria
                son:
              </p>
              <ul style={ui.list}>
                <li>
                  Calidad en la preparación: El seguro funerario se compromete a
                  proporcionar una preparación de alta calidad para los restos
                  mortales, asegurando el respeto y la dignidad en todo momento.
                </li>
                <li>
                  Variedad de opciones: El seguro funerario ofrecerá una amplia
                  gama de opciones y paquetes para los servicios conmemorativos,
                  permitiendo a los clientes personalizar y adaptar los arreglos
                  según sus preferencias y necesidades.
                </li>
                <li>
                  Atención al cliente: El seguro funerario proporcionará una
                  atención compasiva y profesional, brindando apoyo emocional y
                  ayudando a los clientes a navegar por el proceso de
                  organización de los servicios funerarios.
                </li>
                <li>
                  Ambiente y cuidado: El seguro funerario mantendrá un ambiente
                  tranquilo, sereno y respetuoso en todas las instalaciones,
                  garantizando un entorno adecuado para que los familiares y
                  amigos puedan despedirse y honrar a sus seres queridos.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === null && (
            <>
              <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p} style={ui.row}>
                Los resultados esperados corresponden a la atención oportuna y
                cobertura conforme a las condiciones pactadas.
              </p>
            </>
          )}
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula III: Capacidad Máxima de Personas en el Servicio
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            Este servicio ofrece una capacidad máxima de personas de:{" "}
            <strong>
              {contratoPrincipal.cantidad_persona ?? "No especificada"}
            </strong>
            .
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula IV: Obligaciones de las Partes
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            Ambas partes se comprometen a cumplir con las obligaciones descritas
            en el presente contrato.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula V: Forma de Pago
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            El contrato acuerda realizar los pagos a través de{" "}
            <strong>
              {contratoPrincipal.tipo_pago || "medio no especificado"}
            </strong>{" "}
            con un costo de <strong>${contratoPrincipal.costo ?? "0"}</strong>.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Cláusula VI: Vigencia del Servicio
          </h2>
          <p className={stylesContrato.p} style={ui.row}>
            Este contrato destinado a <strong>{etiquetaSeguro}</strong> tendrá
            una duración de vigencia desde el{" "}
            <strong>{obtenerFechaCorta(contratoPrincipal.fecha_inicio)}</strong>{" "}
            hasta el{" "}
            <strong>{obtenerFechaCorta(contratoPrincipal.fecha_fin)}</strong>.
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno} style={ui.card}>
          <h2 className={stylesContrato.tituloHeader} style={ui.cardTitle}>
            Firmas
          </h2>

          <div
            className={stylesContrato.contenedorFirma}
            style={ui.signaturesRow}
          >
            <div
              className={stylesContrato.contenedorFirmaInterno}
              style={ui.sigCol}
            >
              <div style={ui.sigBox}>
                <FirmaBox
                  valorFirma={contratoPrincipal.firma_representante_legal}
                  alt="Firma del Representante Legal"
                  title="Firma del Representante Legal"
                  placeholderStyle={ui.sigPlaceholder}
                />
              </div>
              <p className={stylesContrato.p} style={ui.sigLabel}>
                Firma del Representante Legal
              </p>
            </div>

            <div
              className={stylesContrato.contenedorFirmaInterno}
              style={ui.sigCol}
            >
              <div style={ui.sigBox}>
                <FirmaBox
                  valorFirma={contratoPrincipal.firma_paquete_turistico}
                  alt="Firma de Nuestra Empresa Turística"
                  title="Firma de Nuestra Empresa Turística"
                  placeholderStyle={ui.sigPlaceholder}
                />
              </div>
              <p className={stylesContrato.p} style={ui.sigLabel}>
                Firma del Representante de Paquetes Turísticos
              </p>
            </div>
          </div>
        </section>
      </section>

      <section style={ui.actions}>
        <button
          type="button"
          className={`${stylesContrato.boton} ${stylesContrato.botonHoverRojo}`}
          style={ui.btnClose}
          onClick={handleClick}
        >
          Cerrar Visualización
        </button>

        <button
          type="button"
          className={stylesContrato.boton}
          style={ui.btnPrint}
          title="Imprimir Contrato de Seguro"
          onClick={imprimirContratoSeguro}
        >
          Imprimir Contrato
        </button>
      </section>
    </>
  );
};

export { ContratoSeguroPlantilla };
