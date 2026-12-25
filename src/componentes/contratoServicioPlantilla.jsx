"use client";

import { useState, useCallback, useEffect } from "react";
import stylesContrato from "./styles-nuevocontrato.module.css";

const CARPETA_FIRMAS = "/Firmas_de_Representantes_Subidos";
const IDS_SERVICIO_VALIDOS = new Set([1, 2, 3]);
const IDS_SEGURO_VALIDOS = new Set([4, 5, 6]);

const ui = {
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
    fontSize: "0.92rem",
    color: "#94a3b8",
    lineHeight: 1.55,
  },
  currentValue: {
    color: "#e2e8f0",
    fontWeight: 600,
  },
  listStyle: {
    margin: 0,
    paddingLeft: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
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
};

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

const resolverTipoServicioId = (contrato) => {
  if (!contrato || typeof contrato !== "object") return null;

  if (
    contrato?.id_tipo_contrato !== undefined &&
    contrato?.id_tipo_contrato !== null &&
    String(contrato.id_tipo_contrato).trim() !== ""
  ) {
    const idNum = Number(contrato.id_tipo_contrato);
    if (Number.isInteger(idNum)) {
      if (IDS_SEGURO_VALIDOS.has(idNum)) return null;
      if (IDS_SERVICIO_VALIDOS.has(idNum)) return idNum;
    }
  }

  const texto = String(
    contrato?.tipo_contrato ?? contrato?.categoria_empresa ?? "",
  )
    .toLowerCase()
    .trim();

  if (
    texto.includes("seguro") ||
    texto.includes("vida") ||
    texto.includes("mortuor")
  ) {
    return null;
  }
  if (texto.includes("hospedaje")) return 1;
  if (texto.includes("transporte")) return 2;
  if (texto.includes("aliment") || texto.includes("restaurante")) return 3;

  return null;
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
          fontSize: "0.85rem",
          display: "inline-block",
        }}
      >
        Firma no disponible
      </span>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      title={title}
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
  const listaServicios = Array.isArray(servicios) ? servicios : [];
  const contratoPrincipal = listaServicios[0] ?? {};
  const tipoContratoId = resolverTipoServicioId(contratoPrincipal);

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
              display: block;
              width: 190px;
              height: 85px;
              max-width: 190px;
              max-height: 85px;
              object-fit: contain;
              background-color: #ffffff;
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
    display: "block",
    width: "190px",
    height: "85px",
    maxWidth: "100%",
    objectFit: "contain",
    backgroundColor: "#ffffff",
    borderRadius: "0.375rem",
    padding: "0.25rem",
    boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)",
  };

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

  return (
    <>
      <section
        className={`contratoServicio ${
          especialActivo ? "" : stylesContrato.desaparecerContenedor
        }`}
        id="imprimirContratoServicio"
      >
        <header style={ui.headerBox}>
          <h1 style={ui.title}>Contrato de Servicio</h1>
          <section style={ui.metaRow}>
            <span style={ui.metaBadge}>
              Razón Social:{" "}
              {contratoPrincipal.razon_social || "Razón social no disponible"}
            </span>
            <span style={ui.metaBadge}>Tipo: {tipoServicioTexto}</span>
          </section>
        </header>

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>Identificación de las Partes</h2>
          <p style={ui.currentLabel}>
            Prestador de Servicios:{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.razon_social || "No especificado"}
            </span>
          </p>
          <p style={ui.currentLabel}>
            Tipo de Servicio:{" "}
            <span style={ui.currentValue}>{tipoServicioTexto}</span>
          </p>
          <p style={ui.currentLabel}>
            Representante Legal:{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.nombre || "No especificado"}
            </span>
          </p>
          <p style={ui.currentLabel}>
            Empresa que optará por el Servicio:{" "}
            <span style={ui.currentValue}>Paquetes Turísticos</span>
          </p>
        </section>

        <section style={ui.card}>
          {tipoContratoId === 1 && (
            <>
              <h2 style={ui.cardTitle}>Cláusula I: Bases del Servicio</h2>
              <p style={ui.currentLabel}>
                El Prestador se compromete a proporcionar servicios de hospedaje
                de alta calidad para los huéspedes. Los servicios de hospedaje
                incluyen:
              </p>
              <ul style={{ ...ui.currentLabel, ...ui.listStyle }}>
                <li>Alojamiento.</li>
                <li>Limpieza.</li>
                <li>Servicio al cliente.</li>
                <li>Seguridad.</li>
              </ul>
            </>
          )}

          {tipoContratoId === 2 && (
            <>
              <h2 style={ui.cardTitle}>Cláusula I: Bases del Servicio</h2>
              <p style={ui.currentLabel}>
                El Transportista se compromete a proporcionar servicios de
                transporte seguros y eficientes para los pasajeros. Los
                servicios de transporte incluyen:
              </p>
              <ul style={{ ...ui.currentLabel, ...ui.listStyle }}>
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
              <h2 style={ui.cardTitle}>Cláusula I: Bases del Servicio</h2>
              <p style={ui.currentLabel}>
                El Prestador se compromete a proporcionar servicios de
                restauración de alta calidad para los clientes. Los servicios de
                restauración incluyen:
              </p>
              <ul style={{ ...ui.currentLabel, ...ui.listStyle }}>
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

          {tipoContratoId === null && (
            <>
              <h2 style={ui.cardTitle}>Cláusula I: Bases del Servicio</h2>
              <p style={ui.currentLabel}>
                El Prestador se compromete a proporcionar el servicio contratado
                conforme a los términos acordados.
              </p>
            </>
          )}

          <p style={ui.currentLabel}>
            Este contrato de servicio se aplica a{" "}
            <strong style={ui.currentValue}>
              {contratoPrincipal.categoria_empresa || etiquetaVigencia}
            </strong>
            .
          </p>
        </section>

        <section style={ui.card}>
          {tipoContratoId === 1 && (
            <>
              <h2 style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p style={ui.currentLabel}>
                Los resultados que se esperan del servicio de hospedaje son:
              </p>
              <ul style={{ ...ui.currentLabel, ...ui.listStyle }}>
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
              <h2 style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p style={ui.currentLabel}>
                Los resultados esperados del servicio de transporte son:
              </p>
              <ul style={{ ...ui.currentLabel, ...ui.listStyle }}>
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
              <h2 style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p style={ui.currentLabel}>
                Los resultados que se esperan del servicio de restaurante de
                alimentación son:
              </p>
              <ul style={{ ...ui.currentLabel, ...ui.listStyle }}>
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

          {tipoContratoId === null && (
            <>
              <h2 style={ui.cardTitle}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p style={ui.currentLabel}>
                Los resultados esperados corresponden a la prestación oportuna y
                conforme a las condiciones pactadas.
              </p>
            </>
          )}
        </section>

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>
            Cláusula III: Capacidad Máxima de Personas en el Servicio
          </h2>
          <p style={ui.currentLabel}>
            Este servicio ofrece una capacidad máxima de personas de:{" "}
            <span style={ui.currentValue}>
              {contratoPrincipal.cantidad_persona ?? "No especificada"}
            </span>
            .
          </p>
        </section>

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>Cláusula IV: Obligaciones de las Partes</h2>
          <p style={ui.currentLabel}>
            Ambas partes se comprometen a cumplir con las obligaciones descritas
            en el presente contrato.
          </p>
        </section>

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>Cláusula V: Forma de Pago</h2>
          <p style={ui.currentLabel}>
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

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>Cláusula VI: Vigencia del Servicio</h2>
          <p style={{ ...ui.currentLabel, wordBreak: "break-word" }}>
            Este Servicio destinado a{" "}
            <span style={ui.currentValue}>{etiquetaVigencia}</span> tendrá una
            duración de vigencia desde el{" "}
            <span style={ui.currentValue}>
              {obtenerFechaCorta(contratoPrincipal.fecha_inicio)}
            </span>{" "}
            hasta el{" "}
            <span style={ui.currentValue}>
              {obtenerFechaCorta(contratoPrincipal.fecha_fin)}
            </span>
            .
          </p>
        </section>

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>Cláusula VII: Cláusula de Incumplimiento</h2>
          <p style={ui.currentLabel}>
            En caso de incumplimiento del contrato por parte del Prestador, se
            aplicarán las sanciones correspondientes por incumplimiento de las
            cláusulas establecidas.
          </p>
        </section>

        <section style={ui.card}>
          <h2 style={ui.cardTitle}>Firmas</h2>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: "1.5rem",
              marginTop: "0.5rem",
              width: "100%",
              wordBreak: "break-word",
            }}
          >
            <div
              style={{
                flex: "1 1 240px",
                minWidth: "220px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  minHeight: "95px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <FirmaImagen
                  valorFirma={contratoPrincipal.firma_representante_legal}
                  alt="Firma del Representante Legal"
                  title="Firma del Representante Legal"
                  style={estiloFirma}
                />
              </div>
              <p style={{ ...ui.currentLabel, fontSize: "1rem" }}>
                Firma del Representante Legal
              </p>
            </div>

            <div
              style={{
                flex: "1 1 240px",
                minWidth: "220px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  minHeight: "95px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <FirmaImagen
                  valorFirma={contratoPrincipal.firma_paquete_turistico}
                  alt="Firma de Nuestra Empresa Turística"
                  title="Firma de Nuestra Empresa Turística"
                  style={estiloFirma}
                />
              </div>
              <p style={{ ...ui.currentLabel, fontSize: "1rem" }}>
                Firma del Representante de Paquetes Turísticos
              </p>
            </div>
          </div>
        </section>
      </section>

      <section style={ui.actions}>
        <button type="button" style={ui.btnCancel} onClick={handleClick}>
          Cerrar Visualización
        </button>

        <button
          type="button"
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

export { ContratoServicioPlantilla };
