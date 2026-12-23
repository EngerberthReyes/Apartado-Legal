import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const GET = async (request, context) => {
  try {
    const { id } = await context.params;
    const idTipoEmpresa = esEnteroPositivo(id);

    if (!idTipoEmpresa) {
      return NextResponse.json(
        { error: "ID de tipo de empresa no válido." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      `SELECT e.razon_social
       FROM ctss_empresas AS e
       JOIN ctss_tipos_de_empresas AS te
         ON te.id_tipo_empresa = e.id_tipo_empresa
       WHERE te.id_tipo_empresa = ?;`,
      [idTipoEmpresa],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET empresas por tipo:", error);
    return NextResponse.json(
      { error: "Error al obtener las empresas." },
      { status: 500 },
    );
  }
};
