import { NextResponse } from "next/server";
import { conexion } from "@/libs/db.js";

export const GET = async () => {
  try {
    const consulta = `
SELECT 
    c.id_contrato,
    e.razon_social,
    tc.tipo_contrato, 
    pt.fecha_inicio,
    pt.fecha_fin,
    te.categoria_empresa,
    rl.id_representante_legal,
    ct.id_incidente,
    concat(p.nombre, ' ', p.apellido) as nombre,
    rl.firma_representante_legal,
    c.firma_paquete_turistico,
    tc.id_tipo_contrato
FROM 
    ctss_contratos c
LEFT JOIN 
    ctss_tipos_contratos tc ON c.id_tipo_contrato = tc.id_tipo_contrato
LEFT JOIN 
    ctss_empresas e ON c.id_empresa = e.id_empresa
LEFT JOIN
    ctss_paquetes_turisticos pt ON pt.id_paquete_turistico = c.id_paquete_turistico
LEFT JOIN
    ctss_tipos_de_empresas te ON te.id_tipo_empresa = e.id_tipo_empresa
LEFT JOIN
    ctss_representantes_legales rl ON rl.id_empresa = e.id_empresa
LEFT JOIN
    ctss_personas p ON rl.id_persona = p.id_persona
LEFT JOIN
    ctss_incidentes as ct on c.id_contrato = ct.id_contrato
WHERE
    tc.id_tipo_contrato <= 6;
`;

    const resultado = await conexion.query(consulta);

    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Error al obtener los datos de la base de datos." },
      { status: 500 },
    );
  }
};

export const POST = async (request) => {
  try {
    const requestBody = await request.json();
    const {
      tipo_empresa,
      firma_representante_legal,
      cantidad_persona,
      id_metodo_pago,
      costo,
      fecha_inicio,
      fecha_fin,
      firma_paquete_turistico,
      tipo_contrato,
    } = requestBody;

    if (!tipo_empresa) {
      return NextResponse.json(
        { error: "Debe seleccionar una empresa." },
        { status: 400 },
      );
    }

    // 1. Buscar id_empresa por razón social
    const resultEmpresa = await conexion.query(
      "SELECT id_empresa FROM ctss_empresas WHERE razon_social = ?;",
      [tipo_empresa],
    );

    if (!resultEmpresa?.length) {
      return NextResponse.json(
        { error: "No se encontró la empresa seleccionada." },
        { status: 404 },
      );
    }
    const id_empresa = resultEmpresa[0].id_empresa;

    // 2. Resolver id_metodo_pago (soporta ID numérico o nombre del método)
    let idMetodoPagoFinal = Number(id_metodo_pago);
    if (Number.isNaN(idMetodoPagoFinal)) {
      const resultMetodoPago = await conexion.query(
        "SELECT id_metodo_pago FROM ctss_metodos_pagos WHERE tipo_pago = ?;",
        [id_metodo_pago],
      );
      if (!resultMetodoPago?.length) {
        return NextResponse.json(
          { error: "Método de pago no válido." },
          { status: 404 },
        );
      }
      idMetodoPagoFinal = resultMetodoPago[0].id_metodo_pago;
    }

    // 3. Normalizar tipo_contrato y buscar id_tipo_contrato
    const tipoContratoNormalizado =
      tipo_contrato === "Restaurante (Alimentacion)"
        ? "Alimentación"
        : tipo_contrato;

    const busquedaServicio = await conexion.query(
      "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE tipo_contrato = ?;",
      [tipoContratoNormalizado],
    );

    if (!busquedaServicio?.length) {
      return NextResponse.json(
        { error: "Tipo de contrato no encontrado." },
        { status: 404 },
      );
    }
    const id_tipo_contrato = busquedaServicio[0].id_tipo_contrato;

    // 4. Insertar paquete turístico y obtener su ID generado
    const queryInsertPaquetesTuristicos = await conexion.query(
      "INSERT INTO ctss_paquetes_turisticos (cantidad_persona, costo, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?);",
      [Number(cantidad_persona), Number(costo), fecha_inicio, fecha_fin],
    );

    const id_paquete_turistico = queryInsertPaquetesTuristicos.insertId;

    // 5. Buscar representante legal (priorizando la empresa seleccionada si aplica)
    let id_representante_legal = null;

    if (firma_representante_legal) {
      const repPorNombre = await conexion.query(
        `
        SELECT r.id_representante_legal
        FROM ctss_representantes_legales r
        JOIN ctss_personas p ON r.id_persona = p.id_persona
        WHERE r.id_empresa = ?
          AND CONCAT(p.nombre, ' ', p.apellido) = ?
        LIMIT 1;
        `,
        [id_empresa, firma_representante_legal],
      );
      if (repPorNombre?.length) {
        id_representante_legal = repPorNombre[0].id_representante_legal;
      }
    }

    if (!id_representante_legal) {
      const representanteLegal = await conexion.query(
        `
        SELECT r.id_representante_legal
        FROM ctss_representantes_legales r
        JOIN ctss_personas p ON r.id_persona = p.id_persona
        JOIN ctss_empresas e ON r.id_empresa = e.id_empresa
        JOIN ctss_tipos_de_empresas AS te ON e.id_tipo_empresa = te.id_tipo_empresa
        JOIN ctss_tipos_personas tp ON p.id_tipo_persona = tp.id_tipo_persona
        WHERE tp.tipo_persona = 'Jurídica' AND te.categoria_empresa = ?
        LIMIT 1;
        `,
        [tipoContratoNormalizado],
      );

      if (!representanteLegal?.length) {
        return NextResponse.json(
          {
            error: "No se encontró un representante legal para este contrato.",
          },
          { status: 404 },
        );
      }
      id_representante_legal = representanteLegal[0].id_representante_legal;
    }

    // 6. Obtener fecha actual e insertar en ctss_contratos
    const queryCurdate = await conexion.query("SELECT CURDATE() AS fecha;");
    const fecha_firma_contrato = queryCurdate[0].fecha;

    const queryInsertContratos = `
      INSERT INTO ctss_contratos
      (id_empresa, id_paquete_turistico, id_representante_legal, id_metodo_pago, firma_paquete_turistico, fecha_firma_contrato, id_tipo_contrato)
      VALUES (?, ?, ?, ?, ?, ?, ?);
    `;

    const resultInsertContratos = await conexion.query(queryInsertContratos, [
      id_empresa,
      id_paquete_turistico,
      id_representante_legal,
      idMetodoPagoFinal,
      firma_paquete_turistico,
      fecha_firma_contrato,
      id_tipo_contrato,
    ]);

    return NextResponse.json({
      ok: true,
      id_contrato: resultInsertContratos.insertId,
      affectedRows: resultInsertContratos.affectedRows,
    });
  } catch (error) {
    console.error("Error al insertar datos en la base de datos:", error);
    return NextResponse.json(
      {
        error: error.message || "Error al insertar datos en la base de datos.",
      },
      { status: 500 },
    );
  }
};
