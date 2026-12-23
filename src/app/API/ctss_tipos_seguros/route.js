import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

export const GET = async () => {
  try {
    const resultado = await ejecutarConsulta(
      "SELECT * FROM ctss_tipos_seguros;",
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET tipos de seguros:", error);
    return NextResponse.json(
      { error: "Error al obtener los tipos de seguros." },
      { status: 500 },
    );
  }
};
