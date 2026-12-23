import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

export const GET = async (request, context) => {
  try {
    const { id } = await context.params;
    const razonSocial =
      typeof id === "string" ? decodeURIComponent(id).trim() : "";

    if (!razonSocial) {
      return NextResponse.json(
        { error: "Debe indicar una razón social válida." },
        { status: 400 },
      );
    }

    const resultado = await ejecutarConsulta(
      `SELECT
         r.id_representante_legal,
         r.firma_representante_legal,
         CONCAT(p.nombre, ' ', p.apellido) AS nombre,
         te.categoria_empresa,
         e.razon_social
       FROM ctss_representantes_legales r
       JOIN ctss_personas p ON r.id_persona = p.id_persona
       JOIN ctss_empresas e ON r.id_empresa = e.id_empresa
       JOIN ctss_tipos_de_empresas AS te ON e.id_tipo_empresa = te.id_tipo_empresa
       JOIN ctss_tipos_personas tp ON p.id_tipo_persona = tp.id_tipo_persona
       WHERE tp.tipo_persona = 'Jurídica'
         AND e.razon_social = ?`,
      [razonSocial],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET representante legal:", error);
    return NextResponse.json(
      { error: "Error al obtener los datos del representante legal." },
      { status: 500 },
    );
  }
};
