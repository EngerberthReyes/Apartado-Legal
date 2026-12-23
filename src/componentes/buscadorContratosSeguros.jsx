"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";

const MAX_TIPO_CONTRATO_SERVICIO = 3;

const estiloAlineadoIzquierdaCentradoV = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  textAlign: "left",
  width: "100%",
};

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al cargar los contratos de seguros");
  }
  return response.json();
};

const normalizarTexto = (texto) =>
  (texto ?? "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const obtenerClasificacionContrato = (item) => {
  const idTipo = Number(item?.id_tipo_contrato);
  if (!Number.isFinite(idTipo) || idTipo <= 0) return "";
  return idTipo <= MAX_TIPO_CONTRATO_SERVICIO ? "Servicio" : "Seguro";
};

const BuscadorContratosSeguros = ({
  textFiltrado,
  textosFiltrados,
  setTextosFiltrados,
}) => {
  const callbackFiltro = setTextosFiltrados ?? textosFiltrados;
  const valorExterno = typeof textFiltrado === "string" ? textFiltrado : "";

  const [valor, setValor] = useState(valorExterno);
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  useEffect(() => {
    if (typeof textFiltrado === "string" && textFiltrado !== valor) {
      setValor(textFiltrado);
    }
  }, [textFiltrado, valor]);

  const { data, error, isLoading } = useSWR("/API/ctss_contratos", fetcher, {
    refreshInterval: 5000,
    revalidateOnFocus: false,
    keepPreviousData: true,
  });

  const notificarFiltro = useCallback(
    (nuevoTexto) => {
      if (typeof callbackFiltro === "function") {
        callbackFiltro(nuevoTexto);
      }
    },
    [callbackFiltro],
  );

  const manejadorInput = (event) => {
    const nuevoValor = event.target.value;
    setValor(nuevoValor);
    setMostrarContenido(nuevoValor.trim().length > 0);
    notificarFiltro(nuevoValor);
  };

  const limpiarBusqueda = () => {
    setValor("");
    setMostrarContenido(false);
    notificarFiltro("");
    inputRef.current?.focus();
  };

  const seleccionarSugerencia = useCallback(
    (textoSeleccionado) => {
      const textoLimpio = (textoSeleccionado ?? "").toString().trim();
      setValor(textoLimpio);
      setMostrarContenido(false);
      notificarFiltro(textoLimpio);
    },
    [notificarFiltro],
  );

  const elementosFiltrados = useMemo(() => {
    const listaContratos = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    const termino = normalizarTexto(valor);
    if (!termino) return [];

    const vistos = new Set();

    return listaContratos.filter((item) => {
      const idTipo = Number(item?.id_tipo_contrato);
      if (Number.isNaN(idTipo) || idTipo <= MAX_TIPO_CONTRATO_SERVICIO) {
        return false;
      }

      const razonSocialNorm = normalizarTexto(item?.razon_social);
      const categoriaNorm = normalizarTexto(item?.categoria_empresa);
      const tipoContratoNorm = normalizarTexto(item?.tipo_contrato);
      const clasificacion = obtenerClasificacionContrato(item);
      const clasificacionNorm = normalizarTexto(clasificacion);

      const coincide =
        razonSocialNorm.includes(termino) ||
        categoriaNorm.includes(termino) ||
        tipoContratoNorm.includes(termino) ||
        clasificacionNorm.includes(termino);

      if (!coincide) return false;

      const claveDeduplicacion = `${razonSocialNorm}|${categoriaNorm}|${tipoContratoNorm}|${clasificacionNorm}`;
      if (vistos.has(claveDeduplicacion)) return false;
      vistos.add(claveDeduplicacion);
      return true;
    });
  }, [data, valor]);

  const teclaPresionada = (event) => {
    if (event.key === "Escape") {
      setMostrarContenido(false);
    } else if (
      event.key === "Enter" &&
      mostrarContenido &&
      elementosFiltrados.length > 0
    ) {
      event.preventDefault();
      const primera = elementosFiltrados[0];
      const clasificacion = obtenerClasificacionContrato(primera);
      const termino = normalizarTexto(valor);
      const coincideClasificacion =
        clasificacion && normalizarTexto(clasificacion).includes(termino);

      seleccionarSugerencia(
        coincideClasificacion
          ? clasificacion
          : primera?.razon_social ||
              primera?.categoria_empresa ||
              primera?.tipo_contrato ||
              "",
      );
    }
  };

  useEffect(() => {
    const clickFuera = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setMostrarContenido(false);
      }
    };

    document.addEventListener("mousedown", clickFuera);
    return () => {
      document.removeEventListener("mousedown", clickFuera);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
      }}
    >
      <label
        htmlFor="input-buscador-contratos-seguros"
        className={stylesBusqueda.etiqueta}
        style={estiloAlineadoIzquierdaCentradoV}
      >
        Buscador de Contratos en Seguros
      </label>

      <section
        className={stylesBusqueda.campoWrapper}
        style={{
          ...estiloAlineadoIzquierdaCentradoV,
          position: "relative",
        }}
      >
        <input
          id="input-buscador-contratos-seguros"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador} ${
            mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
          }`}
          placeholder="Ej.: Razón social, seguro o categoría"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={teclaPresionada}
          onFocus={() => {
            if (valor.trim().length > 0) {
              setMostrarContenido(true);
            }
          }}
          style={{
            textAlign: "left",
            width: "100%",
          }}
          autoComplete="off"
        />

        {valor && (
          <button
            type="button"
            onClick={limpiarBusqueda}
            className={stylesBusqueda.botonLimpiar}
            aria-label="Limpiar búsqueda"
          >
            ✕
          </button>
        )}

        {mostrarContenido && (
          <section
            className={`${stylesBusqueda.container} ${stylesBusqueda.containerAbierto}`}
            role="listbox"
            aria-label="Resultados de búsqueda de seguros"
            style={{
              left: 0,
              right: "auto",
              textAlign: "left",
            }}
          >
            {isLoading && !data ? (
              <p
                className={stylesBusqueda.estadoMensaje}
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Cargando contratos de seguros...
              </p>
            ) : error ? (
              <p
                className={stylesBusqueda.estadoMensaje}
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Error al cargar las predicciones de los registros.
              </p>
            ) : elementosFiltrados.length === 0 ? (
              <p
                className={stylesBusqueda.estadoMensaje}
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Sin resultados.
              </p>
            ) : (
              elementosFiltrados.map((item, index) => {
                const razonSocial =
                  item?.razon_social?.trim() || "Sin razón social";
                const clasificacion = obtenerClasificacionContrato(item);
                const categoria =
                  item?.categoria_empresa?.trim() ||
                  item?.tipo_contrato?.trim() ||
                  "Sin categoría";
                const subValor = clasificacion
                  ? `${clasificacion} · ${categoria}`
                  : categoria;
                const textoEmpresa = item?.razon_social?.trim() || "";
                const textoSub =
                  clasificacion &&
                  normalizarTexto(clasificacion).includes(
                    normalizarTexto(valor),
                  )
                    ? clasificacion
                    : item?.categoria_empresa?.trim() ||
                      item?.tipo_contrato?.trim() ||
                      clasificacion ||
                      "";
                const claveUnica = `${item?.id_contrato ?? "seguro"}-${index}`;

                return (
                  <section
                    key={claveUnica}
                    className={stylesBusqueda.grupoResultado}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      justifyContent: "center",
                      width: "100%",
                    }}
                  >
                    <button
                      type="button"
                      className={`${stylesBusqueda.elemento} ${stylesBusqueda.elementoEncontrado}`}
                      style={estiloAlineadoIzquierdaCentradoV}
                      onClick={() =>
                        seleccionarSugerencia(textoEmpresa || textoSub)
                      }
                    >
                      {razonSocial}
                    </button>

                    <button
                      type="button"
                      className={stylesBusqueda.subElemento}
                      style={{
                        ...estiloAlineadoIzquierdaCentradoV,
                        gap: "0.35rem",
                      }}
                      onClick={() =>
                        seleccionarSugerencia(textoSub || textoEmpresa)
                      }
                    >
                      <span className={stylesBusqueda.etiquetaServicio}>
                        Clasificación / Seguro:
                      </span>
                      <span className={stylesBusqueda.valorServicio}>
                        {subValor}
                      </span>
                    </button>
                  </section>
                );
              })
            )}
          </section>
        )}
      </section>
    </section>
  );
};

export default BuscadorContratosSeguros;
