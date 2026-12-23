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
    throw new Error("Error al cargar las demandas de seguros");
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

const esDemandaSeguro = (item) => {
  const tipo = Number(item?.id_tipo_contrato);
  if (Number.isFinite(tipo) && tipo > MAX_TIPO_CONTRATO_SERVICIO) return true;
  const texto = normalizarTexto(item?.tipo_contrato);
  return ["vida", "seguro transporte", "mortuorio"].some((k) =>
    texto.includes(k),
  );
};

const obtenerClasificacionDemanda = (item) =>
  esDemandaSeguro(item) ? "Seguro" : "";

const obtenerSeguroDemandado = (item) =>
  item?.seguro_demandado ??
  item?.servicio_demandado ??
  item?.razon_social ??
  "";

const obtenerTipoSeguroDemandado = (item) =>
  item?.tipo_seguro_demandado ??
  item?.tipo_de_servicio_demandado ??
  item?.tipo_contrato ??
  item?.categoria_empresa ??
  "";

const BuscadorDemandasSeguros = ({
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

  const { data, error, isLoading } = useSWR("/API/ctss_demandas", fetcher, {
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
    const listaDemandas = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    const termino = normalizarTexto(valor);
    if (!termino) return [];

    const vistos = new Set();

    return listaDemandas
      .filter((item) => {
        if (!esDemandaSeguro(item)) return false;

        const clasificacionNorm = normalizarTexto(
          obtenerClasificacionDemanda(item),
        );

        return (
          normalizarTexto(obtenerSeguroDemandado(item)).includes(termino) ||
          normalizarTexto(obtenerTipoSeguroDemandado(item)).includes(termino) ||
          clasificacionNorm.includes(termino)
        );
      })
      .filter((item) => {
        const claveDedupe = `${normalizarTexto(
          obtenerSeguroDemandado(item),
        )}|${normalizarTexto(obtenerTipoSeguroDemandado(item))}`;
        if (vistos.has(claveDedupe)) return false;
        vistos.add(claveDedupe);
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
      const clasificacion = obtenerClasificacionDemanda(primera);
      const termino = normalizarTexto(valor);
      const coincideClasificacion =
        clasificacion && normalizarTexto(clasificacion).includes(termino);

      seleccionarSugerencia(
        coincideClasificacion
          ? clasificacion
          : obtenerSeguroDemandado(primera) ||
              obtenerTipoSeguroDemandado(primera) ||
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
        htmlFor="input-buscador-demandas-seguros"
        className={stylesBusqueda.etiqueta}
        style={estiloAlineadoIzquierdaCentradoV}
      >
        Buscador de Demandas en Seguros
      </label>

      <section
        className={stylesBusqueda.campoWrapper}
        style={{
          ...estiloAlineadoIzquierdaCentradoV,
          position: "relative",
        }}
      >
        <input
          id="input-buscador-demandas-seguros"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador} ${
            mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
          }`}
          placeholder="Ej.: Razón social, seguro o tipo demandado"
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
            className={`container ${stylesBusqueda.container} ${stylesBusqueda.containerAbierto}`}
            role="listbox"
            aria-label="Resultados de búsqueda de demandas en seguros"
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
                Cargando demandas de seguros...
              </p>
            ) : error ? (
              <p
                className={stylesBusqueda.estadoMensaje}
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Error al cargar las demandas de seguros.
              </p>
            ) : elementosFiltrados.length === 0 ? (
              <p
                className={stylesBusqueda.estadoMensaje}
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Sin resultados
              </p>
            ) : (
              elementosFiltrados.map((item, index) => {
                const seguro =
                  obtenerSeguroDemandado(item).trim() || "Sin seguro demandado";
                const clasificacion = obtenerClasificacionDemanda(item);
                const tipoSeguro =
                  obtenerTipoSeguroDemandado(item).trim() ||
                  "Sin tipo de seguro demandado";
                const subValor = clasificacion
                  ? `${clasificacion} · ${tipoSeguro}`
                  : tipoSeguro;
                const textoSeguro = obtenerSeguroDemandado(item).trim() || "";
                const textoSub =
                  clasificacion &&
                  normalizarTexto(clasificacion).includes(
                    normalizarTexto(valor),
                  )
                    ? clasificacion
                    : obtenerTipoSeguroDemandado(item).trim() ||
                      clasificacion ||
                      "";
                const idRegistro =
                  item?.id_demanda ??
                  item?.id_incidente ??
                  item?.id ??
                  "demanda";
                const claveUnica = `${idRegistro}-${normalizarTexto(
                  seguro,
                )}-${index}`;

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
                      role="option"
                      aria-selected={valor === textoSeguro}
                      className={`${stylesBusqueda.elemento} ${stylesBusqueda.elementoEncontrado}`}
                      style={estiloAlineadoIzquierdaCentradoV}
                      onClick={() =>
                        seleccionarSugerencia(textoSeguro || textoSub)
                      }
                    >
                      {seguro}
                    </button>

                    <button
                      type="button"
                      role="option"
                      aria-selected={valor === textoSub}
                      className={stylesBusqueda.subElemento}
                      style={{
                        ...estiloAlineadoIzquierdaCentradoV,
                        gap: "0.35rem",
                      }}
                      onClick={() =>
                        seleccionarSugerencia(textoSub || textoSeguro)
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

export default BuscadorDemandasSeguros;
