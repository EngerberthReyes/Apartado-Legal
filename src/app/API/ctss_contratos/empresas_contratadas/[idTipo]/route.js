import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const GET = async (_request, context) => {
  try {
    const { idTipo } = await context.params;
    const idTipoContrato = esEnteroPositivo(idTipo);

    if (!idTipoContrato) {
      return NextResponse.json(
        { error: "El parámetro idTipo debe ser un entero positivo." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      `SELECT DISTINCT
         e.id_empresa,
         e.razon_social,
         c.id_tipo_contrato
       FROM ctss_contratos AS c
       INNER JOIN ctss_empresas AS e
         ON e.id_empresa = c.id_empresa
       WHERE c.id_tipo_contrato = ?
         AND e.razon_social IS NOT NULL
         AND TRIM(e.razon_social) <> ''
       ORDER BY e.razon_social ASC;`,
      [idTipoContrato],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET empresas contratadas por tipo:", error);
    return NextResponse.json(
      { error: "Error al obtener las empresas contratadas." },
      { status: 500 },
    );
  }
};
