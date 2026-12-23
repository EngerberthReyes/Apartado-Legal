import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

export const GET = async () => {
  try {
    const resultado = await ejecutarConsulta(
      `SELECT p.nombre, p.apellido
       FROM ctss_representantes_legales AS re
       JOIN ctss_personas AS p
         ON p.id_persona = re.id_persona
       JOIN ctss_empresas AS e
         ON e.id_empresa = re.id_empresa
       WHERE e.id_tipo_empresa = 1;`,
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET representantes legales:", error);
    return NextResponse.json(
      { error: "Error al obtener los representantes legales." },
      { status: 500 },
    );
  }
};
