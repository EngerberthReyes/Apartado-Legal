import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

export const GET = async () => {
  try {
    const resultado = await ejecutarConsulta("SELECT * FROM ctss_empresas;");
    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET empresas:", error);
    return NextResponse.json(
      { error: "Error al obtener las empresas." },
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

    if (!servicio_contratado || !tipo_de_servicio) {
      return NextResponse.json(
        { error: "Faltan datos obligatorios para el registro." },
        { status: 400 },
      );
    }

    // Revisa si estos campos corresponden a ctss_contratos o a las columnas reales de ctss_empresas
    const resultadosIngresados = await ejecutarConsulta(
      `INSERT INTO ctss_empresas (
        id_contrato,
        servicio_contratado,
        tipo_de_servicio,
        fecha_de_inicio,
        fecha_de_fin,
        firma_paquetes_turisticos,
        firma_representante_servicio
      ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [
        id_contrato ?? null,
        servicio_contratado,
        tipo_de_servicio,
        fecha_de_inicio ?? null,
        fecha_de_fin ?? null,
        firma_paquetes_turisticos ?? null,
        firma_representante_servicio ?? null,
      ],
    );

    const totalAffectedRows = resultadosIngresados?.affectedRows ?? 0;

    return NextResponse.json({
      ok: true,
      id_contrato: id_contrato ?? null,
      insertId: resultadosIngresados?.insertId ?? null,
      totalAffectedRows,
    });
  } catch (error) {
    console.error("Error en POST empresas:", error);
    return NextResponse.json(
      { error: error.message || "Error al insertar el registro." },
      { status: 500 },
    );
  }
};
