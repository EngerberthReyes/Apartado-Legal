import { NextResponse } from "next/server";
import * as libreria from "@/libreria/libreria.js";

const { ejecutarConsulta, ejecutarTransaccion } = libreria;

const METODOS_PAGO_ID = {
  Divisa: 1,
  Transferencia: 2,
};

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function esFechaIsoValida(fechaStr) {
  if (typeof fechaStr !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaStr.trim());
  if (!match) return false;

  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
}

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
         CONCAT_WS(' ', p.nombre, p.apellido) AS nombre,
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
    const inicioStr = (fecha_inicio ?? "").toString().trim();
    const finStr = (fecha_fin ?? "").toString().trim();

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

    if (!esFechaIsoValida(inicioStr) || !esFechaIsoValida(finStr)) {
      return NextResponse.json(
        { error: "Debe indicar fechas válidas (AAAA-MM-DD) de vigencia." },
        { status: 400 },
      );
    }

    if (finStr < inicioStr) {
      return NextResponse.json(
        { error: "La fecha de fin no puede ser menor que la fecha de inicio." },
        { status: 400 },
      );
    }

    const filasMetodo = await ejecutarConsulta(
      "SELECT id_metodo_pago FROM ctss_metodos_pagos WHERE id_metodo_pago = ? LIMIT 1;",
      [metodoPagoNum],
    );

    if (!Array.isArray(filasMetodo) || filasMetodo.length === 0) {
      return NextResponse.json(
        { error: "El método de pago indicado no existe." },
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

    const actualizarEnBd = async (consultarFn) => {
      if (idPaquete) {
        await consultarFn(
          `UPDATE ctss_paquetes_turisticos
           SET cantidad_persona = ?, costo = ?, fecha_inicio = ?, fecha_fin = ?
           WHERE id_paquete_turistico = ?;`,
          [cantidadNum, costoNum, inicioStr, finStr, idPaquete],
        );
      }

      const resContrato = await consultarFn(
        `UPDATE ctss_contratos
         SET id_metodo_pago = ?
         WHERE id_contrato = ?;`,
        [metodoPagoNum, idContrato],
      );

      if (!resContrato?.affectedRows) {
        throw new Error("NO_ACTUALIZADO");
      }

      return resContrato.affectedRows;
    };

    const affectedRows =
      typeof ejecutarTransaccion === "function"
        ? await ejecutarTransaccion(actualizarEnBd)
        : await actualizarEnBd(ejecutarConsulta);

    return NextResponse.json({
      ok: true,
      id_contrato: idContrato,
      affectedRows,
    });
  } catch (error) {
    if (error?.message === "NO_ACTUALIZADO") {
      return NextResponse.json(
        { error: "No se pudo actualizar el contrato." },
        { status: 404 },
      );
    }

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

    const eliminarEnBd = async (consultarFn) => {
      const resEliminar = await consultarFn(
        "DELETE FROM ctss_contratos WHERE id_contrato = ?;",
        [idContrato],
      );

      if (!resEliminar?.affectedRows) {
        throw new Error("NO_ELIMINADO");
      }

      if (idPaquete) {
        const filasUso = await consultarFn(
          "SELECT COUNT(*) AS total FROM ctss_contratos WHERE id_paquete_turistico = ?;",
          [idPaquete],
        );
        const totalUso = Number(filasUso?.[0]?.total ?? 0);

        if (totalUso === 0) {
          await consultarFn(
            "DELETE FROM ctss_paquetes_turisticos WHERE id_paquete_turistico = ?;",
            [idPaquete],
          );
        }
      }

      return resEliminar.affectedRows;
    };

    const affectedRows =
      typeof ejecutarTransaccion === "function"
        ? await ejecutarTransaccion(eliminarEnBd)
        : await eliminarEnBd(ejecutarConsulta);

    return NextResponse.json({
      ok: true,
      id_contrato: idContrato,
      affectedRows,
    });
  } catch (error) {
    if (error?.message === "NO_ELIMINADO") {
      return NextResponse.json(
        { error: "No se pudo eliminar el contrato." },
        { status: 404 },
      );
    }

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
