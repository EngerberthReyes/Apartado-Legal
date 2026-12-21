import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async (request, context) => {
  const { id } = await context.params;

  const resultado = await ejecutarConsulta(
    "select * from contratos where id = ?;",
    [id],
  );

  return NextResponse.json({ message: resultado });
};

export const POST = async (request) => {
  const contratos = await request.json();

  let totalAffectedRows = 0;

  for (let contrato of contratos) {
    const resultadosIngresados = await ejecutarConsulta(
      "INSERT INTO contratos SET ?",
      {
        id_contrato: null,
        nombre_de_contrato: contrato,
      },
    );

    totalAffectedRows += resultadosIngresados.insertId;
  }

  return NextResponse.json(`Celdas Afectadas: ${totalAffectedRows}`);
};
