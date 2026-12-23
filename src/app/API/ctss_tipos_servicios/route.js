import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

function esEnteroPositivo(valor) {
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const GET = async (request, context) => {
  try {
    const { idHospedaje } = await context.params;
    const idTipoEmpresa = esEnteroPositivo(idHospedaje);

    if (!idTipoEmpresa) {
      return NextResponse.json(
        { error: "El parámetro idHospedaje debe ser un entero positivo." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      `SELECT e.razon_social, te.categoria_empresa
       FROM ctss_empresas AS e
       JOIN ctss_tipos_de_empresas AS te
         ON te.id_tipo_empresa = e.id_tipo_empresa
       WHERE te.id_tipo_empresa = ?;`,
      [idTipoEmpresa],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET empresas de hospedaje:", error);
    return NextResponse.json(
      { error: "Error al obtener las empresas de hospedaje." },
      { status: 500 },
    );
  }
};
