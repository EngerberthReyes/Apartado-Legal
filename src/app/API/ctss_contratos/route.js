import { NextResponse } from "next/server";
import * as libreria from "@/libreria/libreria.js";

const { ejecutarConsulta, ejecutarTransaccion } = libreria;

const ID_TIPO_CONTRATO_MIN = 1;
const ID_TIPO_CONTRATO_MAX = 6;

const MAPA_EXACTO_A_ID = {
  Hospedaje: 1,
  Transporte: 2,
  "Restaurante (Alimentacion)": 3,
  "Restaurante (Alimentación)": 3,
  Alimentacion: 3,
  Alimentación: 3,
  Vida: 4,
  "Seguro Transporte": 5,
  Mortuorio: 6,
};

const esFechaIsoValida = (fechaStr) => {
  if (typeof fechaStr !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaStr.trim());
  if (!match) return false;
  const anio = Number(match[1]);
  const mes = Number(match[2]);
  const dia = Number(match[3]);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia
  );
};

const parsearIdValido = (valor) => {
  if (valor === undefined || valor === null || String(valor).trim() === "") {
    return null;
  }
  const num = Number(valor);
  if (
    !Number.isInteger(num) ||
    num < ID_TIPO_CONTRATO_MIN ||
    num > ID_TIPO_CONTRATO_MAX
  ) {
    return null;
  }
  return num;
};

const resolverIdTipoContrato = async ({
  tipoContratoRaw,
  idTipoContratoRaw,
  idTipoEmpresa,
}) => {
  const idDirecto =
    parsearIdValido(idTipoContratoRaw) ?? parsearIdValido(tipoContratoRaw);

  if (idDirecto !== null) {
    const filasPorId = await ejecutarConsulta(
      "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE id_tipo_contrato = ? LIMIT 1;",
      [idDirecto],
    );
    return filasPorId?.length ? Number(filasPorId[0].id_tipo_contrato) : null;
  }

  const texto = (tipoContratoRaw ?? "").toString().trim();
  if (texto) {
    const filasPorNombre = await ejecutarConsulta(
      "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE tipo_contrato = ? LIMIT 1;",
      [texto],
    );
    if (filasPorNombre?.length) {
      return Number(filasPorNombre[0].id_tipo_contrato);
    }

    const idPorMapa = parsearIdValido(MAPA_EXACTO_A_ID[texto]);
    if (idPorMapa !== null) {
      const filasPorMapa = await ejecutarConsulta(
        "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE id_tipo_contrato = ? LIMIT 1;",
        [idPorMapa],
      );
      return filasPorMapa?.length
        ? Number(filasPorMapa[0].id_tipo_contrato)
        : null;
    }
  }

  const idPorEmpresa = parsearIdValido(idTipoEmpresa);
  if (idPorEmpresa !== null) {
    const filasEmpresaTipo = await ejecutarConsulta(
      "SELECT id_tipo_contrato FROM ctss_tipos_contratos WHERE id_tipo_contrato = ? LIMIT 1;",
      [idPorEmpresa],
    );
    if (filasEmpresaTipo?.length) {
      return Number(filasEmpresaTipo[0].id_tipo_contrato);
    }
  }

  return null;
};

const resolverRepresentanteLegal = async ({
  idEmpresa,
  firmaRepresentanteLegal,
  idTipoContrato,
}) => {
  const nombreRep = (firmaRepresentanteLegal ?? "").toString().trim();

  if (nombreRep) {
    const filasRepNombre = await ejecutarConsulta(
      `
      SELECT r.id_representante_legal
      FROM ctss_representantes_legales r
      JOIN ctss_personas p ON r.id_persona = p.id_persona
      WHERE r.id_empresa = ?
        AND CONCAT_WS(' ', p.nombre, p.apellido) = ?
      LIMIT 1;
      `,
      [idEmpresa, nombreRep],
    );
    if (filasRepNombre?.length) {
      return filasRepNombre[0].id_representante_legal;
    }
  }

  const filasRepEmpresa = await ejecutarConsulta(
    `
    SELECT r.id_representante_legal
    FROM ctss_representantes_legales r
    WHERE r.id_empresa = ?
    LIMIT 1;
    `,
    [idEmpresa],
  );
  if (filasRepEmpresa?.length) {
    return filasRepEmpresa[0].id_representante_legal;
  }

  if (!Number.isInteger(idTipoContrato) || idTipoContrato <= 0) {
    return null;
  }

  const filasRepPorIdTipo = await ejecutarConsulta(
    `
    SELECT r.id_representante_legal
    FROM ctss_representantes_legales r
    JOIN ctss_personas p ON r.id_persona = p.id_persona
    JOIN ctss_empresas e ON r.id_empresa = e.id_empresa
    JOIN ctss_tipos_de_empresas te ON e.id_tipo_empresa = te.id_tipo_empresa
    JOIN ctss_tipos_personas tp ON p.id_tipo_persona = tp.id_tipo_persona
    WHERE tp.tipo_persona = 'Jurídica'
      AND te.id_tipo_empresa = ?
    LIMIT 1;
    `,
    [idTipoContrato],
  );

  return filasRepPorIdTipo?.length
    ? filasRepPorIdTipo[0].id_representante_legal
    : null;
};

export const GET = async () => {
  try {
    const consulta = `
      SELECT 
        c.id_contrato,
        e.razon_social,
        tc.tipo_contrato,
        pt.cantidad_persona,
        pt.costo,
        pt.fecha_inicio,
        pt.fecha_fin,
        te.categoria_empresa,
        rl.id_representante_legal,
        (
          SELECT ct.id_incidente
          FROM ctss_incidentes ct
          WHERE ct.id_contrato = c.id_contrato
          ORDER BY ct.id_incidente DESC
          LIMIT 1
        ) AS id_incidente,
        CONCAT_WS(' ', p.nombre, p.apellido) AS nombre,
        rl.firma_representante_legal,
        c.firma_paquete_turistico,
        c.fecha_firma_contrato,
        c.id_metodo_pago,
        c.id_tipo_contrato,
        e.id_tipo_empresa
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
        ctss_representantes_legales rl ON rl.id_representante_legal = c.id_representante_legal
      LEFT JOIN
        ctss_personas p ON rl.id_persona = p.id_persona
      WHERE
        c.id_tipo_contrato BETWEEN ? AND ?
      ORDER BY
        c.id_contrato DESC;
    `;

    const resultado = await ejecutarConsulta(consulta, [
      ID_TIPO_CONTRATO_MIN,
      ID_TIPO_CONTRATO_MAX,
    ]);
    return NextResponse.json(resultado);
  } catch (error) {
    console.error("Error en GET /API/ctss_contratos:", error);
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
      id_tipo_contrato: idTipoContratoBody,
    } = requestBody ?? {};

    const razonSocialLimpia = (tipo_empresa ?? "").toString().trim();
    if (!razonSocialLimpia) {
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

    const inicioStr = (fecha_inicio ?? "").toString().trim();
    const finStr = (fecha_fin ?? "").toString().trim();

    if (!esFechaIsoValida(inicioStr) || !esFechaIsoValida(finStr)) {
      return NextResponse.json(
        { error: "Debe indicar fechas válidas (AAAA-MM-DD) de inicio y fin." },
        { status: 400 },
      );
    }

    if (finStr < inicioStr) {
      return NextResponse.json(
        { error: "La fecha de fin no puede ser menor que la fecha de inicio." },
        { status: 400 },
      );
    }

    const filasEmpresa = await ejecutarConsulta(
      "SELECT id_empresa, id_tipo_empresa FROM ctss_empresas WHERE razon_social = ? LIMIT 1;",
      [razonSocialLimpia],
    );

    if (!filasEmpresa?.length) {
      return NextResponse.json(
        { error: "No se encontró la empresa seleccionada." },
        { status: 404 },
      );
    }
    const id_empresa = filasEmpresa[0].id_empresa;
    const id_tipo_empresa = filasEmpresa[0].id_tipo_empresa;

    let idMetodoPagoFinal = Number(id_metodo_pago);
    if (!Number.isInteger(idMetodoPagoFinal) || idMetodoPagoFinal <= 0) {
      const filasMetodo = await ejecutarConsulta(
        "SELECT id_metodo_pago FROM ctss_metodos_pagos WHERE tipo_pago = ? LIMIT 1;",
        [String(id_metodo_pago ?? "").trim()],
      );
      if (!filasMetodo?.length) {
        return NextResponse.json(
          { error: "Método de pago no válido." },
          { status: 400 },
        );
      }
      idMetodoPagoFinal = filasMetodo[0].id_metodo_pago;
    } else {
      const filasMetodoId = await ejecutarConsulta(
        "SELECT id_metodo_pago FROM ctss_metodos_pagos WHERE id_metodo_pago = ? LIMIT 1;",
        [idMetodoPagoFinal],
      );
      if (!filasMetodoId?.length) {
        return NextResponse.json(
          { error: "Método de pago no válido." },
          { status: 400 },
        );
      }
    }

    const id_tipo_contrato = await resolverIdTipoContrato({
      tipoContratoRaw: tipo_contrato,
      idTipoContratoRaw: idTipoContratoBody,
      idTipoEmpresa: id_tipo_empresa,
    });

    if (!id_tipo_contrato) {
      return NextResponse.json(
        {
          error: `Tipo de contrato no encontrado (${idTipoContratoBody ?? tipo_contrato ?? id_tipo_empresa}).`,
        },
        { status: 404 },
      );
    }

    const id_representante_legal = await resolverRepresentanteLegal({
      idEmpresa: id_empresa,
      firmaRepresentanteLegal: firma_representante_legal,
      idTipoContrato: id_tipo_contrato,
    });

    if (!id_representante_legal) {
      return NextResponse.json(
        { error: "No se encontró un representante legal para este contrato." },
        { status: 404 },
      );
    }

    const firmaLimpia =
      typeof firma_paquete_turistico === "string"
        ? firma_paquete_turistico.trim()
        : "";

    const crearEnBd = async (consultarFn) => {
      const resPaquete = await consultarFn(
        "INSERT INTO ctss_paquetes_turisticos (cantidad_persona, costo, fecha_inicio, fecha_fin) VALUES (?, ?, ?, ?);",
        [cantidadNum, costoNum, inicioStr, finStr],
      );
      const id_paquete_turistico = resPaquete?.insertId;

      if (!id_paquete_turistico) {
        throw new Error(
          "No se pudo obtener el ID del paquete turístico creado.",
        );
      }

      const filasFecha = await consultarFn(
        "SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS fecha;",
      );
      const fecha_firma_contrato =
        filasFecha?.[0]?.fecha ?? new Date().toISOString().slice(0, 10);

      const resContrato = await consultarFn(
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
          firmaLimpia,
          fecha_firma_contrato,
          id_tipo_contrato,
        ],
      );

      if (!resContrato?.affectedRows) {
        throw new Error("No se insertó el contrato en la base de datos.");
      }

      return {
        id_contrato: resContrato.insertId,
        affectedRows: resContrato.affectedRows,
      };
    };

    const resultadoInsercion =
      typeof ejecutarTransaccion === "function"
        ? await ejecutarTransaccion(crearEnBd)
        : await crearEnBd(ejecutarConsulta);

    return NextResponse.json(
      {
        ok: true,
        id_contrato: resultadoInsercion.id_contrato,
        affectedRows: resultadoInsercion.affectedRows,
      },
      { status: 201 },
    );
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
