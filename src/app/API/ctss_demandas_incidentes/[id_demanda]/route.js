import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const GET = async (request, context) => {
  try {
    const params = await context.params;
    const idParam = params.id_demanda ?? params.id;
    const idIncidente = esEnteroPositivo(idParam);

    if (!idIncidente) {
      return NextResponse.json({ error: "ID no válido." }, { status: 400 });
    }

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
        ctss_incidentes AS ct ON ct.id_contrato = c.id_contrato
      LEFT JOIN
        ctss_demandas AS cd ON ct.id_incidente = cd.id_incidente
      WHERE
        ct.id_incidente = ?
    `;

    const resultado = await ejecutarConsulta(consulta, [idIncidente]);
    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET:", error);
    return NextResponse.json(
      { error: "Error al obtener los datos de la base de datos." },
      { status: 500 },
    );
  }
};

export const PUT = async (request, context) => {
  try {
    const params = await context.params;
    const idParam = params.id ?? params.id_demanda;
    const idContrato = esEnteroPositivo(idParam);

    if (!idContrato) {
      return NextResponse.json(
        { error: "ID de contrato no válido." },
        { status: 400 },
      );
    }

    const { descripcion_incidente, fecha_incidente } = await request.json();

    if (
      typeof descripcion_incidente !== "string" ||
      !descripcion_incidente.trim()
    ) {
      return NextResponse.json(
        { error: "La descripción del incidente es obligatoria." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      `UPDATE ctss_incidentes AS ci
       SET
         ci.descripcion_incidente = ?,
         ci.fecha_incidente = ?
       WHERE ci.id_contrato = ?`,
      [descripcion_incidente.trim(), fecha_incidente, idContrato],
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: "No se encontró el incidente para actualizar." },
        { status: 404 },
      );
    }

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en PUT:", error);
    return NextResponse.json(
      { error: "Error al actualizar el incidente." },
      { status: 500 },
    );
  }
};

export const DELETE = async (request, context) => {
  try {
    const params = await context.params;
    const idParam = params.id ?? params.id_demanda;
    const idContrato = esEnteroPositivo(idParam);

    if (!idContrato) {
      return NextResponse.json(
        { error: "ID de contrato no válido." },
        { status: 400 },
      );
    }

    const filas = await ejecutarConsulta(
      `SELECT id_incidente
       FROM ctss_incidentes
       WHERE id_contrato = ?`,
      [idContrato],
    );

    if (!Array.isArray(filas) || filas.length === 0) {
      return NextResponse.json(
        { error: "No se encontró el incidente asociado." },
        { status: 404 },
      );
    }

    const idIncidente = filas[0].id_incidente;

    const resultado = await ejecutarConsulta(
      `DELETE cd, ct
       FROM ctss_incidentes AS ct
       LEFT JOIN ctss_demandas AS cd ON cd.id_incidente = ct.id_incidente
       WHERE ct.id_incidente = ?`,
      [idIncidente],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en DELETE:", error);
    return NextResponse.json(
      { error: "Error al eliminar el incidente y sus demandas." },
      { status: 500 },
    );
  }
};
