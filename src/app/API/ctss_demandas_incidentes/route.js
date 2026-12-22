import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

const extraerFilas = (resultado) => {
  if (!Array.isArray(resultado)) return [];
  return Array.isArray(resultado[0]) ? resultado[0] : resultado;
};

const fechaLocalHoy = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
};

const limpiarTexto = (valor) => {
  if (typeof valor !== "string") return "";
  return valor.replace(/[<>;():{}'"`=]/g, "").trim();
};

export const GET = async () => {
  try {
    const consulta = `
SELECT
    cd.id_incidente,
    c.id_contrato,
    e.razon_social,
    tc.tipo_contrato,
    cd.fecha_emision,
    te.categoria_empresa,
    tc.id_tipo_contrato,
    ct.descripcion_incidente,
    ct.fecha_incidente
FROM
    ctss_contratos c
LEFT JOIN
    ctss_tipos_contratos tc ON c.id_tipo_contrato = tc.id_tipo_contrato
LEFT JOIN
    ctss_empresas e ON c.id_empresa = e.id_empresa
LEFT JOIN
    ctss_paquetes_turisticos pt ON pt.id_paquete_turistico = c.id_paquete_turistico
LEFT JOIN
    ctss_tipos_de_empresas te ON te.id_tipo_empresa = e.id_tipo_empresa
JOIN
    ctss_incidentes AS ct ON ct.id_contrato = c.id_contrato
JOIN
    ctss_demandas AS cd ON cd.id_incidente = ct.id_incidente;
`;

    const resultado = await ejecutarConsulta(consulta);
    return NextResponse.json(extraerFilas(resultado));
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al obtener los datos de la base de datos." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const requestBody = await request.json();
    const empresaSolicitada = limpiarTexto(requestBody.tipo_empresa);

    if (!empresaSolicitada) {
      return NextResponse.json(
        { error: "Debe indicar la empresa." },
        { status: 400 },
      );
    }

    // 1. Verificar que la empresa exista y tenga un contrato asociado
    const queryEmpresa = `
SELECT
    c.id_contrato,
    c.id_tipo_contrato,
    e.razon_social
FROM
    ctss_contratos c
INNER JOIN
    ctss_empresas e ON c.id_empresa = e.id_empresa
WHERE
    e.razon_social = ?
ORDER BY
    c.id_contrato DESC
LIMIT 1;
`;
    const resultEmpresa = await ejecutarConsulta(queryEmpresa, [
      empresaSolicitada,
    ]);
    const filasEmpresa = extraerFilas(resultEmpresa);

    if (filasEmpresa.length === 0) {
      return NextResponse.json(
        { error: "No se encontró contrato para la empresa indicada." },
        { status: 404 },
      );
    }

    const idContrato = filasEmpresa[0].id_contrato;
    const hoy = fechaLocalHoy();

    const fechaIncidenteFinal =
      requestBody.fecha_incidente || requestBody.fecha_inicio || hoy;

    const fechaEmisionFinal = requestBody.fecha_emision || hoy;

    const descripcionFinal =
      limpiarTexto(requestBody.descripcion_incidente) ||
      `Demanda por ${limpiarTexto(requestBody.tipo_contrato) || "servicio"} contra ${empresaSolicitada}`;

    // 2. Insertar en ctss_incidentes
    const queryInsercionIncidentes = `
INSERT INTO ctss_incidentes
    (id_contrato, descripcion_incidente, fecha_incidente)
VALUES
    (?, ?, ?);
`;

    const insercionIncidentes = await ejecutarConsulta(
      queryInsercionIncidentes,
      [idContrato, descripcionFinal, fechaIncidenteFinal],
    );

    const idIncidente =
      insercionIncidentes?.insertId ??
      insercionIncidentes?.[0]?.insertId ??
      null;

    if (!idIncidente) {
      return NextResponse.json(
        { error: "No se pudo obtener el ID del incidente registrado." },
        { status: 500 },
      );
    }

    // 3. Insertar en ctss_demandas vinculado al incidente
    const queryDemandas = `
INSERT INTO ctss_demandas
    (id_incidente, fecha_emision)
VALUES
    (?, ?);
`;

    const insercionDemanda = await ejecutarConsulta(queryDemandas, [
      idIncidente,
      fechaEmisionFinal,
    ]);

    return NextResponse.json({
      ok: true,
      id_contrato: idContrato,
      id_incidente: idIncidente,
      id_demanda:
        insercionDemanda?.insertId ?? insercionDemanda?.[0]?.insertId ?? null,
    });
  } catch (error) {
    console.error("Error al insertar datos en la base de datos:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};
