import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async (request, context) => {
  try {
    const { id } = await context.params;

    const resultado = await ejecutarConsulta(
      "select * from contratos where id_contrato = ?;",
      [Number(id)],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al obtener el contrato." },
      { status: 500 },
    );
  }
};

export const PUT = async (request, context) => {
  try {
    const { id } = await context.params;
    const body = await request.json();

    console.log(body);

    const {
      servicio_contratado,
      tipo_de_servicio,
      fecha_de_inicio,
      fecha_de_fin,
      firma_paquetes_turisticos,
      firma_representante_servicio,
    } = body;

    const resultado = await ejecutarConsulta(
      "UPDATE contratos SET servicio_contratado = ?, tipo_de_servicio = ?, fecha_de_inicio = ?, fecha_de_fin = ?, firma_paquetes_turisticos = ?, firma_representante_servicio = ? WHERE id_contrato = ?",
      [
        servicio_contratado,
        tipo_de_servicio,
        fecha_de_inicio,
        fecha_de_fin,
        firma_paquetes_turisticos,
        firma_representante_servicio,
        Number(id),
      ],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error al actualizar el contrato:", error);
    return NextResponse.json(
      { error: "Error al actualizar el contrato." },
      { status: 500 },
    );
  }
};

export const DELETE = async (request, context) => {
  try {
    const { id } = await context.params;

    const resultado = await ejecutarConsulta(
      "DELETE FROM contratos where id_contrato = ?;",
      [Number(id)],
    );

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error al eliminar el contrato:", error);
    return NextResponse.json(
      { error: "Error al eliminar el contrato." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const contratos = await request.json();

    let totalAffectedRows = 0;
    let ultimoIdContrato = null;
    let ultimoNombreContrato = null;

    for (let contrato of contratos) {
      const nombreDeContrato =
        typeof contrato === "object" && contrato !== null
          ? contrato.nombre_de_contrato
          : contrato;

      const resultadosIngresados = await ejecutarConsulta(
        "INSERT INTO contratos SET ?",
        {
          id_contrato: null,
          nombre_de_contrato: nombreDeContrato,
        },
      );

      ultimoIdContrato = resultadosIngresados?.insertId ?? null;
      ultimoNombreContrato = nombreDeContrato;
      totalAffectedRows += resultadosIngresados?.insertId ?? 0;
    }

    return NextResponse.json(
      ` Id_Contrato ${ultimoIdContrato}, Nombre de Contrato: ${ultimoNombreContrato}. Celdas Afectadas: ${totalAffectedRows}`,
    );
  } catch (error) {
    console.error("Error al insertar contratos:", error);
    return NextResponse.json(
      { error: "Error al guardar los contratos." },
      { status: 500 },
    );
  }
};
