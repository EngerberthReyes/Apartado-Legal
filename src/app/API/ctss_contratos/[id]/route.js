import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

const METODOS_PAGO_ID = {
  Divisa: 1,
  Transferencia: 2,
};

export const GET = async (_request, context) => {
  try {
    const { id } = await context.params;
    const idContrato = esEnteroPositivo(id);

    if (!idContrato) {
      return NextResponse.json(
        { error: "El parámetro id debe ser un entero positivo." },
        { status: 400 },
      );
    }

    const filas = await ejecutarConsulta(
      `SELECT
         c.id_contrato,
         c.id_empresa,
         c.id_paquete_turistico,
         c.id_representante_legal,
         c.id_metodo_pago,
         c.id_tipo_contrato,
         c.firma_paquete_turistico,
         c.fecha_firma_contrato,
         e.razon_social,
         tc.tipo_contrato,
         te.categoria_empresa,
         pt.cantidad_persona,
         pt.costo,
         pt.fecha_inicio,
         pt.fecha_fin,
         mp.tipo_pago,
         CONCAT(p.nombre, ' ', p.apellido) AS nombre,
         rl.firma_representante_legal
       FROM ctss_contratos AS c
       LEFT JOIN ctss_empresas AS e
         ON e.id_empresa = c.id_empresa
       LEFT JOIN ctss_paquetes_turisticos AS pt
         ON pt.id_paquete_turistico = c.id_paquete_turistico
       LEFT JOIN ctss_tipos_contratos AS tc
         ON tc.id_tipo_contrato = c.id_tipo_contrato
       LEFT JOIN ctss_tipos_de_empresas AS te
         ON te.id_tipo_empresa = e.id_tipo_empresa
       LEFT JOIN ctss_metodos_pagos AS mp
         ON mp.id_metodo_pago = c.id_metodo_pago
       LEFT JOIN ctss_representantes_legales AS rl
         ON rl.id_representante_legal = c.id_representante_legal
       LEFT JOIN ctss_personas AS p
         ON p.id_persona = rl.id_persona
       WHERE c.id_contrato = ?
       LIMIT 1;`,
      [idContrato],
    );

    if (!Array.isArray(filas) || filas.length === 0) {
      return NextResponse.json(
        { error: "Contrato no encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(filas[0]);
  } catch (error) {
    console.error("Error en GET /API/ctss_contratos/[id]:", error);
    return NextResponse.json(
      { error: "Error al obtener el contrato." },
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
        { error: "El parámetro id debe ser un entero positivo." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { cantidad_persona, id_metodo_pago, costo, fecha_inicio, fecha_fin } =
      body ?? {};

    const cantidadNum = Number(cantidad_persona);
    const costoNum = Number(costo);
    const metodoPagoNum =
      METODOS_PAGO_ID[id_metodo_pago] ?? Number(id_metodo_pago);

    if (!Number.isInteger(cantidadNum) || cantidadNum <= 0) {
      return NextResponse.json(
        { error: "La cantidad de personas debe ser un entero mayor a 0." },
        { status: 400 },
      );
    }

    if (!Number.isFinite(costoNum) || costoNum < 0) {
      return NextResponse.json(
        { error: "El costo debe ser un número válido mayor o igual a 0." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(metodoPagoNum) || metodoPagoNum <= 0) {
      return NextResponse.json(
        { error: "El método de pago no es válido." },
        { status: 400 },
      );
    }

    if (
      !fecha_inicio ||
      !fecha_fin ||
      String(fecha_inicio) > String(fecha_fin)
    ) {
      return NextResponse.json(
        { error: "Las fechas de vigencia no son válidas." },
        { status: 400 },
      );
    }

    const filasContrato = await ejecutarConsulta(
      "SELECT id_contrato, id_paquete_turistico FROM ctss_contratos WHERE id_contrato = ? LIMIT 1;",
      [idContrato],
    );

    if (!Array.isArray(filasContrato) || filasContrato.length === 0) {
      return NextResponse.json(
        { error: "Contrato no encontrado." },
        { status: 404 },
      );
    }

    const idPaquete = filasContrato[0].id_paquete_turistico;

    if (idPaquete) {
      await ejecutarConsulta(
        `UPDATE ctss_paquetes_turisticos
         SET cantidad_persona = ?, costo = ?, fecha_inicio = ?, fecha_fin = ?
         WHERE id_paquete_turistico = ?;`,
        [cantidadNum, costoNum, fecha_inicio, fecha_fin, idPaquete],
      );
    }

    const resContrato = await ejecutarConsulta(
      `UPDATE ctss_contratos
       SET id_metodo_pago = ?
       WHERE id_contrato = ?;`,
      [metodoPagoNum, idContrato],
    );

    if (!resContrato?.affectedRows) {
      return NextResponse.json(
        { error: "No se pudo actualizar el contrato." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      id_contrato: idContrato,
      affectedRows: resContrato.affectedRows,
    });
  } catch (error) {
    console.error("Error en PUT /API/ctss_contratos/[id]:", error);
    return NextResponse.json(
      { error: "Error al actualizar el contrato." },
      { status: 500 },
    );
  }
};

export const DELETE = async (_request, context) => {
  try {
    const { id } = await context.params;
    const idContrato = esEnteroPositivo(id);

    if (!idContrato) {
      return NextResponse.json(
        { error: "El parámetro id debe ser un entero positivo." },
        { status: 400 },
      );
    }

    const filasContrato = await ejecutarConsulta(
      "SELECT id_contrato, id_paquete_turistico FROM ctss_contratos WHERE id_contrato = ? LIMIT 1;",
      [idContrato],
    );

    if (!Array.isArray(filasContrato) || filasContrato.length === 0) {
      return NextResponse.json(
        { error: "Contrato no encontrado." },
        { status: 404 },
      );
    }

    const idPaquete = filasContrato[0].id_paquete_turistico;

    const resEliminar = await ejecutarConsulta(
      "DELETE FROM ctss_contratos WHERE id_contrato = ?;",
      [idContrato],
    );

    if (!resEliminar?.affectedRows) {
      return NextResponse.json(
        { error: "No se pudo eliminar el contrato." },
        { status: 404 },
      );
    }

    if (idPaquete) {
      try {
        await ejecutarConsulta(
          "DELETE FROM ctss_paquetes_turisticos WHERE id_paquete_turistico = ?;",
          [idPaquete],
        );
      } catch (errPaquete) {
        console.warn(
          "No se eliminó el paquete turístico asociado:",
          errPaquete?.message,
        );
      }
    }

    return NextResponse.json({
      ok: true,
      id_contrato: idContrato,
      affectedRows: resEliminar.affectedRows,
    });
  } catch (error) {
    if (error?.code === "ER_ROW_IS_REFERENCED_2" || error?.errno === 1451) {
      return NextResponse.json(
        {
          error:
            "No se puede eliminar el contrato porque tiene incidentes o demandas asociadas.",
        },
        { status: 409 },
      );
    }

    console.error("Error en DELETE /API/ctss_contratos/[id]:", error);
    return NextResponse.json(
      {
        error:
          error?.sqlMessage ||
          error?.message ||
          "Error al eliminar el contrato.",
      },
      { status: 500 },
    );
  }
};
