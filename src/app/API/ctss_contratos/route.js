import { NextResponse } from "next/server";
import { ejecutarConsulta } from "@/libreria/libreria.js";

const MAPA_TIPO_CONTRATO = {
  "Restaurante (Alimentacion)": "Alimentación",
  "Seguro Transporte": "Transporte",
};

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
        CONCAT(p.nombre, ' ', p.apellido) AS nombre,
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
        ctss_incidentes AS ct ON c.id_contrato = ct.id_contrato
      WHERE
        tc.id_tipo_contrato <= 6
      ORDER BY
        c.id_contrato DESC;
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

    if (!tipo_empresa || !String(tipo_empresa).trim()) {
      return NextResponse.json(
        { error: "Debe seleccionar una empresa." },
        { status: 400 },
      );
    }

    const cantidadNum = Number(cantidad_persona);
    const costoNum = Number(costo);

    if (!Number.isInteger(cantidadNum) || cantidadNum <= 0) {
      return NextResponse.json(
        { error: "La cantidad de personas debe ser un entero mayor a 0." },
        { status: 400 },
      );
    }

    if (!Number.isFinite(costoNum) || costoNum < 0) {
      return NextResponse.json(
        { error: "El costo debe ser un número válido mayor o igual a 0." },
        { status: 400 },
      );
    }

    if (!fecha_inicio || !fecha_fin) {
      return NextResponse.json(
        { error: "Debe indicar fecha de inicio y fecha de fin." },
        { status: 400 },
      );
    }

    // 1. Buscar id_empresa por razón social
    const filasEmpresa = await ejecutarConsulta(
      "SELECT id_empresa FROM ctss_empresas WHERE razon_social = ? LIMIT 1;",
      [String(tipo_empresa).trim()],
    );

    if (!filasEmpresa?.length) {
      return NextResponse.json(
        { error: "No se encontró la empresa seleccionada." },
        { status: 404 },
      );
    }
    const id_empresa = filasEmpresa[0].id_empresa;

    // 2. Resolver id_metodo_pago
    let idMetodoPagoFinal = Number(id_metodo_pago);
    if (Number.isNaN(idMetodoPagoFinal)) {
      const filasMetodo = await ejecutarConsulta(
        "SELECT id_metodo_pago FROM ctss_metodos_pagos WHERE tipo_pago = ? LIMIT 1;",
        [id_metodo_pago],
      );
      if (!filasMetodo?.length) {
        return NextResponse.json(
          { error: "Método de pago no válido." },
          { status: 404 },
        );
      }
      idMetodoPagoFinal = filasMetodo[0].id_metodo_pago;
    }

    // 3. Normalizar tipo_contrato y buscar id_tipo_contrato
    const tipoContratoNormalizado =
      MAPA_TIPO_CONTRATO[tipo_contrato] ?? tipo_contrato;

    let filasTipoContrato = await ejecutarConsulta(
      "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE tipo_contrato = ? LIMIT 1;",
      [tipoContratoNormalizado],
    );

    if (
      !filasTipoContrato?.length &&
      tipoContratoNormalizado !== tipo_contrato
    ) {
      filasTipoContrato = await ejecutarConsulta(
        "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE tipo_contrato = ? LIMIT 1;",
        [tipo_contrato],
      );
    }

    if (!filasTipoContrato?.length) {
      return NextResponse.json(
        { error: `Tipo de contrato no encontrado (${tipo_contrato}).` },
        { status: 404 },
      );
    }
    const id_tipo_contrato = filasTipoContrato[0].id_tipo_contrato;

    // 4. Buscar representante legal de la empresa
    let id_representante_legal = null;

    if (firma_representante_legal) {
      const filasRepNombre = await ejecutarConsulta(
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
      if (filasRepNombre?.length) {
        id_representante_legal = filasRepNombre[0].id_representante_legal;
      }
    }

    if (!id_representante_legal) {
      const filasRepEmpresa = await ejecutarConsulta(
        `
        SELECT r.id_representante_legal
        FROM ctss_representantes_legales r
        WHERE r.id_empresa = ?
        LIMIT 1;
        `,
        [id_empresa],
      );
      if (filasRepEmpresa?.length) {
        id_representante_legal = filasRepEmpresa[0].id_representante_legal;
      }
    }

    if (!id_representante_legal) {
      const filasRepGeneral = await ejecutarConsulta(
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
      if (filasRepGeneral?.length) {
        id_representante_legal = filasRepGeneral[0].id_representante_legal;
      }
    }

    if (!id_representante_legal) {
      return NextResponse.json(
        { error: "No se encontró un representante legal para este contrato." },
        { status: 404 },
      );
    }

    // 5. Insertar paquete turístico y obtener su ID generado
    const resPaquete = await ejecutarConsulta(
      "INSERT INTO ctss_paquetes_turisticos (cantidad_persona, costo, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?);",
      [cantidadNum, costoNum, fecha_inicio, fecha_fin],
    );
    const id_paquete_turistico = resPaquete.insertId;

    if (!id_paquete_turistico) {
      return NextResponse.json(
        { error: "No se pudo obtener el ID del paquete turístico creado." },
        { status: 500 },
      );
    }

    // 6. Obtener fecha actual e insertar en ctss_contratos
    const filasFecha = await ejecutarConsulta(
      "SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS fecha;",
    );
    const fecha_firma_contrato =
      filasFecha?.[0]?.fecha ?? new Date().toISOString().slice(0, 10);

    const resContrato = await ejecutarConsulta(
      `
      INSERT INTO ctss_contratos
      (id_empresa, id_paquete_turistico, id_representante_legal, id_metodo_pago, firma_paquete_turistico, fecha_firma_contrato, id_tipo_contrato)
      VALUES (?, ?, ?, ?, ?, ?, ?);
      `,
      [
        id_empresa,
        id_paquete_turistico,
        id_representante_legal,
        idMetodoPagoFinal,
        firma_paquete_turistico ?? null,
        fecha_firma_contrato,
        id_tipo_contrato,
      ],
    );

    return NextResponse.json({
      ok: true,
      id_contrato: resContrato.insertId,
      affectedRows: resContrato.affectedRows,
    });
  } catch (error) {
    console.error("Error al insertar datos en la base de datos:", error);
    return NextResponse.json(
      {
        error: error?.message || "Error al insertar datos en la base de datos.",
      },
      { status: 500 },
    );
  }
};
