import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

export const GET = async (request, context) => {
  const { id } = await context.params;

  const resultado = await ejecutarConsulta(
    "select * from ctss_empresas where id_empresa = ?;",
    [Number(id)],
  );

  return NextResponse.json(resultado);
};

export const PUT = async (request, context) => {
  const { id } = await context.params;
  let { servicio_contratado: nombre_servicio } = await request.json();

  console.log(nombre_servicio, id);

  const resultado = await ejecutarConsulta(
    "UPDATE ctss_contratos SET servicio_contratado = ? WHERE id_contrato = ?",
    [nombre_servicio, Number(id)],
  );
  return NextResponse.json(resultado);
};

export const DELETE = async (request, context) => {
  const { id } = await context.params;

  const resultado = await ejecutarConsulta(
    "DELETE FROM ctss_empresas where id_empresa = ?;",
    [Number(id)],
  );

  return NextResponse.json(resultado);
};

export const POST = async (request) => {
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
      "INSERT INTO ctss_contratos SET ?",
      {
        id_contrato: null,
        nombre_de_contrato: nombreDeContrato,
      },
    );

    ultimoIdContrato = resultadosIngresados.insertId;
    ultimoNombreContrato = nombreDeContrato;
    totalAffectedRows += resultadosIngresados.insertId;
  }

  return NextResponse.json(
    ` Id_Contrato ${ultimoIdContrato}, Nombre de Contrato: ${ultimoNombreContrato}. Celdas Afectadas: ${totalAffectedRows}`,
  );
};
