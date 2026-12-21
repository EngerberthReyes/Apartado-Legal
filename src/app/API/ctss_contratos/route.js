import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libs/db.js";

const extraerFilas = (resultado) =>
  Array.isArray(resultado)
    ? Array.isArray(resultado[0])
      ? resultado[0]
      : resultado
    : [];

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

    const resultado = await ejecutarConsulta(consulta);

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
    const antiInyeccioneSql = (valor) => {
      if (typeof valor !== "string") return "";
      return valor.replace(/[<>;():{}'"`=]/g, "").replace(/[\W]+/g, " ");
    };

    const requestBody = await request.json();

    let { tipo_empresa, id_metodo_pago, tipo_contrato } = requestBody;

    tipo_empresa = antiInyeccioneSql(tipo_empresa);

    const queryEmpresa = `
            SELECT  
                id_empresa
            FROM  
                ctss_empresas
            WHERE razon_social = ?;
        `;
    const resultEmpresa = await ejecutarConsulta(queryEmpresa, [
      requestBody.tipo_empresa,
    ]);
    const filasEmpresa = extraerFilas(resultEmpresa);

    if (!filasEmpresa.length) {
      return NextResponse.json(
        { error: "No se encontró la empresa indicada." },
        { status: 404 },
      );
    }

    const id_empresa = filasEmpresa[0].id_empresa;

    const queryMetodoPago = `
            SELECT  
                id_metodo_pago
            FROM  
                ctss_metodos_pagos
            WHERE tipo_pago = ?;
        `;
    const resultMetodoPago = await ejecutarConsulta(queryMetodoPago, [
      id_metodo_pago,
    ]);
    const filasMetodoPago = extraerFilas(resultMetodoPago);

    if (!filasMetodoPago.length) {
      return NextResponse.json(
        { error: "No se encontró el método de pago indicado." },
        { status: 404 },
      );
    }

    id_metodo_pago = filasMetodoPago[0].id_metodo_pago;

    let id_tipo_contrato = null;

    if (tipo_contrato) {
      const busquedaServicio = await ejecutarConsulta(
        "SELECT tser.id_tipo_contrato FROM ctss_tipos_contratos AS tser WHERE tser.tipo_contrato = ?",
        [tipo_contrato],
      );
      const filasServicio = extraerFilas(busquedaServicio);

      if (filasServicio.length > 0) {
        id_tipo_contrato = filasServicio[0].id_tipo_contrato;
      }
    }

    const queryInsertPaquetesTuristicos = await ejecutarConsulta(
      "INSERT INTO ctss_paquetes_turisticos (id_paquete_turistico, cantidad_persona, costo, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?, ?);",
      [
        null,
        Number(requestBody.cantidad_persona),
        Number(requestBody.costo),
        requestBody.fecha_inicio,
        requestBody.fecha_fin,
      ],
    );

    const id_paquete_turistico = queryInsertPaquetesTuristicos.insertId;

    const queryRepresentanteLegal = `
            SELECT r.id_representante_legal, r.firma_representante_legal, te.categoria_empresa, e.razon_social
            FROM ctss_representantes_legales r
            JOIN ctss_personas p ON r.id_persona = p.id_persona
            JOIN ctss_empresas e ON r.id_empresa = e.id_empresa
            JOIN ctss_tipos_de_empresas as te ON e.id_tipo_empresa = te.id_tipo_empresa
            WHERE e.id_empresa = ? OR te.categoria_empresa = ?;
        `;
    const categoriaBusqueda =
      tipo_contrato === "Restaurante (Alimentacion)"
        ? "Alimentación"
        : tipo_contrato;

    const representanteLegal = await ejecutarConsulta(queryRepresentanteLegal, [
      id_empresa,
      categoriaBusqueda,
    ]);
    const filasRepresentante = extraerFilas(representanteLegal);

    if (!filasRepresentante.length) {
      return NextResponse.json(
        { error: "No se encontró representante legal asociado." },
        { status: 404 },
      );
    }

    const id_representante_legal = filasRepresentante[0].id_representante_legal;

    const queryCurdate = await ejecutarConsulta("SELECT curdate();");
    const filasCurdate = extraerFilas(queryCurdate);
    const fecha_firma_contrato =
      filasCurdate[0]?.["curdate()"] ?? new Date().toISOString().slice(0, 10);

    const queryInsertContratos = `
            INSERT INTO ctss_contratos
            (id_contrato, id_empresa, id_paquete_turistico, id_representante_legal, id_metodo_pago, firma_paquete_turistico, fecha_firma_contrato, id_tipo_contrato)   
            VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        `;

    const resultInsertContratos = await ejecutarConsulta(queryInsertContratos, [
      requestBody.id_contrato ?? null,
      id_empresa,
      id_paquete_turistico,
      id_representante_legal,
      id_metodo_pago,
      requestBody.firma_paquete_turistico,
      fecha_firma_contrato,
      id_tipo_contrato,
    ]);

    return NextResponse.json({
      ...resultInsertContratos,
      id_paquete_turistico,
      totalAffectedRows: resultInsertContratos.affectedRows,
    });
  } catch (error) {
    console.error("Error al insertar datos en la base de datos:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};
