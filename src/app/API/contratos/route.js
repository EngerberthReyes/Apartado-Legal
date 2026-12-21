import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async () => {
  try {
    const resultado = await ejecutarConsulta("select * from contratos;");

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al obtener los contratos." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const {
      id_contrato,
      servicio_contratado,
      tipo_de_servicio,
      fecha_de_inicio,
      fecha_de_fin,
      firma_paquetes_turisticos,
      firma_representante_servicio,
    } = await request.json();

    const resultadosIngresados = await ejecutarConsulta(
      "INSERT INTO contratos SET ?",
      {
        id_contrato,
        servicio_contratado,
        tipo_de_servicio,
        fecha_de_inicio,
        fecha_de_fin,
        firma_paquetes_turisticos,
        firma_representante_servicio,
      },
    );

    const totalAffectedRows = resultadosIngresados?.affectedRows ?? 0;

    return NextResponse.json({
      id_contrato: id_contrato ?? resultadosIngresados?.insertId ?? null,
      servicio_contratado,
      totalAffectedRows,
    });
  } catch (error) {
    console.error("Error al insertar el contrato:", error);
    return NextResponse.json(
      { error: "Error al guardar el contrato." },
      { status: 500 },
    );
  }
};
