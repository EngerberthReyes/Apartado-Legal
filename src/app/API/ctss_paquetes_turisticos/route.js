import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

export const GET = async () => {
  try {
    const resultado = await ejecutarConsulta(
      `SELECT pt.costo
       FROM ctss_paquetes_turisticos AS pt
       INNER JOIN ctss_tipos_servicios AS ts
         ON pt.id_paquete_turistico = ts.id_paquete_turistico`,
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET costo:", error);
    return NextResponse.json(
      { error: "Error al obtener el costo de los paquetes turísticos." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const body = await request.json().catch(() => ({}));

    // Reemplaza este SELECT por el INSERT/UPDATE correspondiente si este POST debe crear o modificar datos
    const resultado = await ejecutarConsulta(
      `SELECT pt.capacidad
       FROM ctss_paquetes_turisticos AS pt
       INNER JOIN ctss_tipos_servicios AS ts
         ON pt.id_paquete_turistico = ts.id_paquete_turistico`,
    );

    return NextResponse.json({
      ok: true,
      datosRecibidos: body,
      resultado,
    });
  } catch (error) {
    console.error("Error en POST capacidad:", error);
    return NextResponse.json(
      { error: "Error al procesar la solicitud de capacidad." },
      { status: 500 },
    );
  }
};
