import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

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
    ctss_incidentes as ct ON ct.id_contrato = c.id_contrato
JOIN
    ctss_demandas as cd ON cd.id_incidente = ct.id_incidente;
`;

    const resultado = await ejecutarConsulta(consulta);

    return NextResponse.json(resultado);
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
    const antiInyeccioneSql = (valor) => {
      if (typeof valor !== "string") return "";
      return valor.replace(/[<>;():{}'"`=]/g, "").replace(/[\W]+/g, " ");
    };

    const requestBody = await request.json();

    const queryEmpresa = `
SELECT 
    c.id_contrato,
    e.razon_social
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
WHERE
    e.razon_social = ?;
`;
    const resultEmpresa = await ejecutarConsulta(queryEmpresa, [
      requestBody.tipo_empresa,
    ]);
    const filasEmpresa = Array.isArray(resultEmpresa)
      ? Array.isArray(resultEmpresa[0])
        ? resultEmpresa[0]
        : resultEmpresa
      : [];

    if (filasEmpresa.length === 0) {
      return NextResponse.json(
        { error: "No se encontró contrato para la empresa indicada." },
        { status: 404 },
      );
    }

    const idContrato = filasEmpresa[0].id_contrato;

    const queryInsercionIncidentes = `
            INSERT INTO ctss_incidentes
            (id_incidente, id_contrato, descripcion_incidente, fecha_incidente)   
            VALUES (?, ?, ?, ?);
        `;

    const insercionIncidentes = await ejecutarConsulta(
      queryInsercionIncidentes,
      [
        requestBody.id_incidente ?? null,
        idContrato,
        antiInyeccioneSql(requestBody.descripcion_incidente),
        requestBody.fecha_incidente,
      ],
    );

    const queryIncidente = `
    SELECT 
        ci.id_incidente
    FROM 
        ctss_incidentes as ci
    RIGHT JOIN
        ctss_contratos as c ON ci.id_contrato = c.id_contrato
    WHERE
        ci.id_contrato = ?
    ORDER BY
        ci.id_incidente DESC
    LIMIT 1;
`;

    const incidenteContrato = await ejecutarConsulta(queryIncidente, [
      idContrato,
    ]);
    const filasIncidente = Array.isArray(incidenteContrato)
      ? Array.isArray(incidenteContrato[0])
        ? incidenteContrato[0]
        : incidenteContrato
      : [];

    if (filasIncidente.length > 0) {
      const { id_incidente } = filasIncidente[0];

      const queryDemandas = `
            INSERT INTO ctss_demandas
            (id_demanda, id_incidente, fecha_emision)   
            VALUES (?, ?, ?);
        `;

      await ejecutarConsulta(queryDemandas, [
        null,
        id_incidente,
        requestBody.fecha_emision,
      ]);
    }

    return NextResponse.json(insercionIncidentes);
  } catch (error) {
    console.error("Error al insertar datos en la base de datos:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};
