import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

export const GET = async () => {
  try {
    const resultado = await ejecutarConsulta(
      `SELECT mp.tipo_pago
       FROM ctss_metodos_pagos AS mp
       INNER JOIN ctss_contratos AS c
         ON c.id_metodo_pago = mp.id_metodo_pago`,
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET métodos de pago:", error);
    return NextResponse.json(
      { error: "Error al obtener los métodos de pago." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const body = await request.json().catch(() => ({}));

    // Si este endpoint debe insertar un registro, reemplaza este SELECT por su INSERT correspondiente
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
    console.error("Error en POST:", error);
    return NextResponse.json(
      { error: "Error al procesar la solicitud." },
      { status: 500 },
    );
  }
};
