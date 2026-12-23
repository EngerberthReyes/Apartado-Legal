import { NextResponse } from "next/server";
import { conexion, ejecutarConsulta } from "@/libreria/libreria.js";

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
        ctss_demandas AS cd ON cd.id_incidente = ct.id_incidente
    `;

    const resultado = await ejecutarConsulta(consulta);
    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET demandas/incidentes:", error);
    return NextResponse.json(
      { error: "Error al obtener los datos de la base de datos." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  const conn = await conexion.getConnection();

  try {
    const requestBody = await request.json();
    const {
      tipo_empresa,
      descripcion_incidente,
      fecha_incidente,
      fecha_emision,
      id_incidente = null,
    } = requestBody;

    if (typeof tipo_empresa !== "string" || !tipo_empresa.trim()) {
      return NextResponse.json(
        { error: "Debe indicar la razón social de la empresa." },
        { status: 400 },
      );
    }

    if (
      typeof descripcion_incidente !== "string" ||
      !descripcion_incidente.trim()
    ) {
      return NextResponse.json(
        { error: "La descripción del incidente es obligatoria." },
        { status: 400 },
      );
    }

    const [filasEmpresa] = await conn.query(
      `SELECT c.id_contrato, e.razon_social
       FROM ctss_contratos c
       JOIN ctss_empresas e ON c.id_empresa = e.id_empresa
       WHERE e.razon_social = ?
       LIMIT 1`,
      [tipo_empresa.trim()],
    );

    if (!filasEmpresa?.length) {
      return NextResponse.json(
        { error: "No se encontró contrato para la empresa indicada." },
        { status: 404 },
      );
    }

    const idContrato = filasEmpresa[0].id_contrato;

    await conn.beginTransaction();

    const [metaIncidente] = await conn.query(
      `INSERT INTO ctss_incidentes
        (id_incidente, id_contrato, descripcion_incidente, fecha_incidente)
       VALUES (?, ?, ?, ?)`,
      [id_incidente, idContrato, descripcion_incidente.trim(), fecha_incidente],
    );

    const idIncidenteCreado = id_incidente ?? metaIncidente.insertId;

    if (!idIncidenteCreado) {
      throw new Error("No se pudo obtener el ID del incidente insertado.");
    }

    const [metaDemanda] = await conn.query(
      `INSERT INTO ctss_demandas
        (id_demanda, id_incidente, fecha_emision)
       VALUES (?, ?, ?)`,
      [null, idIncidenteCreado, fecha_emision],
    );

    await conn.commit();

    return NextResponse.json({
      ok: true,
      id_contrato: idContrato,
      id_incidente: idIncidenteCreado,
      id_demanda: metaDemanda.insertId,
      affectedRows: metaIncidente.affectedRows,
    });
  } catch (error) {
    try {
      await conn.rollback();
    } catch (rollbackError) {
      console.error("Error en rollback:", rollbackError);
    }
    console.error("Error al insertar datos en la base de datos:", error);
    return NextResponse.json(
      {
        error: error.message || "Error al insertar datos en la base de datos.",
      },
      { status: 500 },
    );
  } finally {
    conn.release();
  }
};
