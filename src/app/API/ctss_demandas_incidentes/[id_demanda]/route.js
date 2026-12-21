import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async (request, context) => {
  const { id_demanda } = await context.params;

  const consulta = `
SELECT 
    c.id_contrato,
    e.razon_social,
    tc.tipo_contrato, 
    pt.fecha_inicio,
    pt.fecha_fin,
    ct.descripcion_incidente,
    ct.fecha_incidente,
    cd.fecha_emision,
    te.categoria_empresa,
    tc.id_tipo_contrato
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
LEFT JOIN
    ctss_incidentes as ct on ct.id_contrato = c.id_contrato
LEFT JOIN
    ctss_demandas as cd on ct.id_incidente = cd.id_incidente
WHERE
    ct.id_incidente = ?;
`;

  const resultado = await ejecutarConsulta(consulta, [Number(id_demanda)]);

  console.log(resultado);

  return NextResponse.json(resultado);
};

export const PUT = async (request, context) => {
  try {
    const { id } = await context.params;

    const antiInyeccioneSql = (valor) => {
      if (typeof valor !== "string") return "";
      return valor.replace(/[<>;():{}'"`=]/g, "").replace(/[\W]+/g, " ");
    };

    const { descripcion_incidente, fecha_incidente } = await request.json();

    const resultado = await ejecutarConsulta(
      `UPDATE ctss_demandas AS cd
       JOIN ctss_incidentes AS ci ON ci.id_incidente = cd.id_incidente
       JOIN ctss_contratos AS c ON c.id_contrato = ci.id_contrato
       SET
           ci.descripcion_incidente = ?,
           ci.fecha_incidente = ?
       WHERE ci.id_contrato = ?`,
      [
        antiInyeccioneSql(descripcion_incidente),
        antiInyeccioneSql(fecha_incidente),
        Number(id),
      ],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al actualizar la empresa." },
      { status: 500 },
    );
  }
};

export const DELETE = async (request, context) => {
  try {
    const { id } = await context.params;
    const resultadoId = await ejecutarConsulta(
      `SELECT ct.id_incidente
    FROM 
        ctss_contratos AS c
    LEFT JOIN 
        ctss_tipos_contratos tc ON c.id_tipo_contrato = tc.id_tipo_contrato
    LEFT JOIN 
        ctss_empresas e ON c.id_empresa = e.id_empresa
    LEFT JOIN
        ctss_paquetes_turisticos pt ON pt.id_paquete_turistico = c.id_paquete_turistico
    LEFT JOIN
        ctss_tipos_de_empresas te ON te.id_tipo_empresa = e.id_tipo_empresa
    LEFT JOIN
        ctss_incidentes as ct ON ct.id_contrato = c.id_contrato
    JOIN
        ctss_demandas as cd ON cd.id_incidente = ct.id_incidente
    WHERE ct.id_contrato = ?;
    `,
      [Number(id)],
    );

    const filas = Array.isArray(resultadoId)
      ? Array.isArray(resultadoId[0])
        ? resultadoId[0]
        : resultadoId
      : [];

    if (!filas.length) {
      return NextResponse.json(
        { error: "No se encontró el incidente asociado." },
        { status: 404 },
      );
    }

    const [{ id_incidente }] = filas;

    const resultado = await ejecutarConsulta(
      `DELETE ct, cd
    FROM 
        ctss_contratos AS c
    LEFT JOIN 
        ctss_tipos_contratos tc ON c.id_tipo_contrato = tc.id_tipo_contrato
    LEFT JOIN 
        ctss_empresas e ON c.id_empresa = e.id_empresa
    LEFT JOIN
        ctss_paquetes_turisticos pt ON pt.id_paquete_turistico = c.id_paquete_turistico
    LEFT JOIN
        ctss_tipos_de_empresas te ON te.id_tipo_empresa = e.id_tipo_empresa
    LEFT JOIN
        ctss_incidentes as ct ON ct.id_contrato = c.id_contrato
    JOIN
        ctss_demandas as cd ON cd.id_incidente = ct.id_incidente
    WHERE cd.id_incidente = ?;
    `,
      [Number(id_incidente)],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al eliminar la empresa." },
      { status: 500 },
    );
  }
};
