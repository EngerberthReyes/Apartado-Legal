import { NextResponse } from "next/server";
import { conexion, ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const GET = async (request, context) => {
  try {
    const { id } = await context.params;
    const idEmpresa = esEnteroPositivo(id);

    if (!idEmpresa) {
      return NextResponse.json(
        { error: "ID de empresa no válido." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      "SELECT * FROM ctss_empresas WHERE id_empresa = ?;",
      [idEmpresa],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET:", error);
    return NextResponse.json(
      { error: "Error al consultar la empresa." },
      { status: 500 },
    );
  }
};

export const PUT = async (request, context) => {
  try {
    const { id } = await context.params;
    const idContrato = esEnteroPositivo(id);

    if (!idContrato) {
      return NextResponse.json(
        { error: "ID de contrato no válido." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const nombreServicio =
      body.servicio_contratado ?? body.nombre_de_contrato ?? "";

    if (typeof nombreServicio !== "string" || !nombreServicio.trim()) {
      return NextResponse.json(
        { error: "Debe indicar el nombre del servicio o contrato." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      "UPDATE ctss_contratos SET servicio_contratado = ? WHERE id_contrato = ?;",
      [nombreServicio.trim(), idContrato],
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: "No se encontró el contrato para actualizar." },
        { status: 404 },
      );
    }

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en PUT:", error);
    return NextResponse.json(
      { error: "Error al actualizar el contrato." },
      { status: 500 },
    );
  }
};

export const DELETE = async (request, context) => {
  try {
    const { id } = await context.params;
    const idEmpresa = esEnteroPositivo(id);

    if (!idEmpresa) {
      return NextResponse.json(
        { error: "ID de empresa no válido." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      "DELETE FROM ctss_empresas WHERE id_empresa = ?;",
      [idEmpresa],
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: "No se encontró la empresa para eliminar." },
        { status: 404 },
      );
    }

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en DELETE:", error);
    return NextResponse.json(
      { error: "Error al eliminar la empresa." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  const conn = await conexion.getConnection();

  try {
    const contratos = await request.json();

    if (!Array.isArray(contratos) || contratos.length === 0) {
      return NextResponse.json(
        { error: "Debe enviar un arreglo de contratos no vacío." },
        { status: 400 },
      );
    }

    let totalAffectedRows = 0;
    let ultimoIdContrato = null;
    let ultimoNombreContrato = null;
    const insertados = [];

    await conn.beginTransaction();

    for (const contrato of contratos) {
      const nombreDeContrato =
        typeof contrato === "object" && contrato !== null
          ? contrato.nombre_de_contrato
          : contrato;

      if (typeof nombreDeContrato !== "string" || !nombreDeContrato.trim()) {
        throw new Error("Cada contrato debe tener un nombre válido.");
      }

      const [meta] = await conn.execute(
        "INSERT INTO ctss_contratos (nombre_de_contrato) VALUES (?);",
        [nombreDeContrato.trim()],
      );

      ultimoIdContrato = meta.insertId;
      ultimoNombreContrato = nombreDeContrato.trim();
      totalAffectedRows += meta.affectedRows;
      insertados.push({
        id_contrato: meta.insertId,
        nombre_de_contrato: ultimoNombreContrato,
      });
    }

    await conn.commit();

    return NextResponse.json({
      ok: true,
      id_contrato: ultimoIdContrato,
      nombre_de_contrato: ultimoNombreContrato,
      affectedRows: totalAffectedRows,
      insertados,
    });
  } catch (error) {
    try {
      await conn.rollback();
    } catch (rollbackError) {
      console.error("Error en rollback:", rollbackError);
    }
    console.error("Error en POST:", error);
    return NextResponse.json(
      { error: error.message || "Error al insertar los contratos." },
      { status: 500 },
    );
  } finally {
    conn.release();
  }
};
