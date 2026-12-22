"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import stylesContrato from "./styles-nuevademanda.module.css";

const obtenerFechaCorta = (fecha) => {
  if (!fecha) return "No especificada";
  return String(fecha).split("T")[0];
};

const ContratoSeguroPlantilla = ({
  servicios = [],
  especialActivo,
  handleClick,
}) => {
  const [tipoContratoId, setTipoContratoId] = useState(null);

  const listaServicios = Array.isArray(servicios) ? servicios : [];
  const contratoPrincipal = listaServicios[0] ?? {};

  useEffect(() => {
    const idContrato = listaServicios[0]?.id_tipo_contrato ?? null;
    setTipoContratoId(idContrato);
  }, [listaServicios]);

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
        id="imprimirContratoSeguro"
      >
        <section className={stylesContrato.contenedorTitulo}>
          <h1
            className={stylesContrato.tituloHeader}
            style={{ marginTop: "0px", textAlign: "center", width: "100%" }}
          >
            Contrato de Seguro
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
            Prestador de Seguros:{" "}
            {contratoPrincipal.razon_social || "No especificado"}
          </p>
          <p className={stylesContrato.p}>
            Tipo de Seguro:{" "}
            {contratoPrincipal.categoria_empresa || "No especificado"}
          </p>
          <p className={stylesContrato.p}>
            Representante Legal: {contratoPrincipal.nombre || "No especificado"}
          </p>
          <p className={stylesContrato.p}>
            Empresa que optará por el Seguro: Paquetes Turísticos
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          {tipoContratoId === 4 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula I: Cobertura del Seguro de Vida
              </h2>
              <p className={stylesContrato.p}>
                El Prestador se compromete a proporcionar seguros de vida
                integrales para los beneficiarios designados. La cobertura del
                seguro de vida incluye:
              </p>
              <ul>
                <li>Beneficio por fallecimiento.</li>
                <li>Beneficios adicionales por accidentes.</li>
                <li>Beneficios por enfermedades graves.</li>
              </ul>
            </>
          )}

          {tipoContratoId === 5 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula I: Cobertura y Compromisos del Seguro de Transporte
              </h2>
              <p className={stylesContrato.p}>
                El asegurador se compromete a proporcionar seguros de transporte
                seguros y eficientes para los pasajeros. Los seguros de
                transporte incluyen:
              </p>
              <ul>
                <li>Asistencia en caso de necesidades en el transporte.</li>
              </ul>
            </>
          )}

          {tipoContratoId === 6 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula I: Cobertura y Compromisos del Seguro Mortuorio
              </h2>
              <p className={stylesContrato.p}>
                El Asegurador se compromete a proporcionar servicios de alta
                calidad para los clientes en el marco del seguro mortuorio. Los
                servicios incluyen:
              </p>
              <ul>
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

          <p className={stylesContrato.p}>
            Este contrato de seguro se aplica a{" "}
            <strong>
              {contratoPrincipal.categoria_empresa || "la categoría acordada"}
            </strong>
            .
          </p>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          {tipoContratoId === 4 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula II: Cobertura y Beneficios Esperados
              </h2>
              <p className={stylesContrato.p}>
                Los beneficios que se esperan del seguro de vida son:
              </p>
              <ul>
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
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p}>
                Los resultados esperados del seguro de transporte son:
              </p>
              <ul>
                <li>
                  Atención a cualquier inconveniente con el transporte durante
                  el viaje.
                </li>
              </ul>
            </>
          )}

          {tipoContratoId === 6 && (
            <>
              <h2 className={stylesContrato.tituloHeader}>
                Cláusula II: Alcance y Resultados Esperados
              </h2>
              <p className={stylesContrato.p}>
                Los resultados que se esperan del seguro de atención funeraria
                son:
              </p>
              <ul
                style={{
                  margin: "0",
                }}
              >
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
          <section>
            <p className={stylesContrato.p} style={{ wordBreak: "break-word" }}>
              El contrato acuerda realizar los pagos a través de{" "}
              {contratoPrincipal.tipo_pago || "medio no especificado"} con un
              costo de ${contratoPrincipal.costo ?? "0"}.
            </p>
          </section>
        </section>

        <section className={stylesContrato.sectionParteUno}>
          <h2 className={stylesContrato.tituloHeader}>
            Cláusula VI: Vigencia del Servicio
          </h2>
          <p className={stylesContrato.p}>
            Este contrato destinado a{" "}
            {contratoPrincipal.tipo_contrato || "seguro"} tendrá una duración de
            vigencia desde el{" "}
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
            style={{ columnGap: "2rem", wordBreak: "break-word" }}
          >
            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={{ width: "100%", textAlign: "center" }}
            >
              {contratoPrincipal.firma_representante_legal && (
                <Image
                  src={contratoPrincipal.firma_representante_legal}
                  alt="Firma del Representante Legal"
                  title="Firma del Representante Legal"
                  width={240}
                  height={240}
                  style={{
                    borderRadius: "0.5rem",
                    boxShadow:
                      "#eeeeee17 0.5rem 0.5rem 1rem, #eeeeee17 -0.5em -0.5rem 1rem",
                    marginBottom: "10px",
                  }}
                />
              )}
              <p className={stylesContrato.p} style={{ fontSize: "20px" }}>
                Firma del Representante Legal
              </p>
            </section>

            <section
              className={stylesContrato.contenedorFirmaInterno}
              style={{ width: "100%", textAlign: "center" }}
            >
              {contratoPrincipal.firma_paquete_turistico && (
                <Image
                  src={contratoPrincipal.firma_paquete_turistico}
                  alt="Firma de Nuestra Empresa Turística"
                  title="Firma de Nuestra Empresa Turística"
                  width={240}
                  height={240}
                  style={{
                    borderRadius: "0.5rem",
                    boxShadow:
                      "#eeeeee17 0.5rem 0.5rem 1rem, #eeeeee17 -0.5em -0.5rem 1rem",
                    marginBottom: "10px",
                  }}
                />
              )}
              <p className={stylesContrato.p} style={{ fontSize: "20px" }}>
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
