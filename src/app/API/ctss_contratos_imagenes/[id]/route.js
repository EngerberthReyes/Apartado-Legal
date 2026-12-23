import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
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
         c.*,
         e.razon_social,
         pt.cantidad_persona,
         pt.costo,
         pt.fecha_inicio,
         pt.fecha_fin,
         mp.tipo_pago
       FROM ctss_contratos AS c
       LEFT JOIN ctss_empresas AS e
         ON e.id_empresa = c.id_empresa
       LEFT JOIN ctss_paquetes_turisticos AS pt
         ON pt.id_contrato = c.id_contrato
       LEFT JOIN ctss_metodos_pago AS mp
         ON mp.id_metodo_pago = c.id_metodo_pago
       WHERE c.id_contrato = ?;`,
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
