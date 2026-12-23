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
    throw new Error("Error al cargar las demandas");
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

const esDemandaServicio = (item) => {
  const tipo = Number(item?.id_tipo_contrato);
  if (
    Number.isFinite(tipo) &&
    tipo >= 1 &&
    tipo <= MAX_TIPO_CONTRATO_SERVICIO
  ) {
    return true;
  }
  const texto = normalizarTexto(item?.tipo_contrato);
  return ["hospedaje", "transporte", "restaurante"].some((k) =>
    texto.includes(k),
  );
};

const obtenerClasificacionDemanda = (item) => {
  const tipo = Number(item?.id_tipo_contrato);
  if (Number.isFinite(tipo) && tipo > 0) {
    return tipo <= MAX_TIPO_CONTRATO_SERVICIO ? "Servicio" : "Seguro";
  }
  return esDemandaServicio(item) ? "Servicio" : "";
};

const obtenerServicioDemandado = (item) =>
  item?.servicio_demandado ??
  item?.seguro_demandado ??
  item?.razon_social ??
  "";

const obtenerTipoServicioDemandado = (item) =>
  item?.tipo_de_servicio_demandado ??
  item?.tipo_seguro_demandado ??
  item?.tipo_contrato ??
  item?.categoria_empresa ??
  "";

const BuscadorDemandasServicios = ({
  textFiltrado,
  textosFiltrados,
  setTextosFiltrados,
  modo = "general",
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
        if (modo === "servicios" && !esDemandaServicio(item)) {
          return false;
        }

        const clasificacionNorm = normalizarTexto(
          obtenerClasificacionDemanda(item),
        );

        return (
          normalizarTexto(obtenerServicioDemandado(item)).includes(termino) ||
          normalizarTexto(obtenerTipoServicioDemandado(item)).includes(
            termino,
          ) ||
          clasificacionNorm.includes(termino)
        );
      })
      .filter((item) => {
        const claveDedupe = `${normalizarTexto(
          obtenerServicioDemandado(item),
        )}|${normalizarTexto(obtenerTipoServicioDemandado(item))}`;
        if (vistos.has(claveDedupe)) return false;
        vistos.add(claveDedupe);
        return true;
      });
  }, [data, valor, modo]);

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
          : obtenerServicioDemandado(primera) ||
              obtenerTipoServicioDemandado(primera) ||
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

  const etiquetaTexto =
    modo === "servicios"
      ? "Buscador de Demandas en Servicios"
      : "Buscador de Demandas";

  const etiquetaTipo =
    modo === "servicios"
      ? "Clasificación / Tipo Demandado:"
      : "Clasificación / Tipo Demandado:";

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
        htmlFor="input-buscador-demandas-servicios"
        className={stylesBusqueda.etiqueta}
        style={estiloAlineadoIzquierdaCentradoV}
      >
        {etiquetaTexto}
      </label>

      <section
        className={stylesBusqueda.campoWrapper}
        style={{
          ...estiloAlineadoIzquierdaCentradoV,
          position: "relative",
        }}
      >
        <input
          id="input-buscador-demandas-servicios"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador} ${
            mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
          }`}
          placeholder="Ej.: Razón social, servicio o seguro"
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
            aria-label="Resultados de búsqueda de demandas"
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
                Cargando demandas...
              </p>
            ) : error ? (
              <p
                className={stylesBusqueda.estadoMensaje}
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Error al cargar las demandas.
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
                const servicio =
                  obtenerServicioDemandado(item).trim() ||
                  "Sin registro especificado";
                const clasificacion = obtenerClasificacionDemanda(item);
                const tipoServicio =
                  obtenerTipoServicioDemandado(item).trim() ||
                  "Sin tipo especificado";
                const subValor = clasificacion
                  ? `${clasificacion} · ${tipoServicio}`
                  : tipoServicio;
                const textoServicio =
                  obtenerServicioDemandado(item).trim() || "";
                const textoSub =
                  clasificacion &&
                  normalizarTexto(clasificacion).includes(
                    normalizarTexto(valor),
                  )
                    ? clasificacion
                    : obtenerTipoServicioDemandado(item).trim() ||
                      clasificacion ||
                      "";
                const idRegistro =
                  item?.id_demanda ??
                  item?.id_incidente ??
                  item?.id ??
                  "demanda";
                const claveUnica = `${idRegistro}-${normalizarTexto(
                  servicio,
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
                      aria-selected={valor === textoServicio}
                      className={`${stylesBusqueda.elemento} ${stylesBusqueda.elementoEncontrado}`}
                      style={estiloAlineadoIzquierdaCentradoV}
                      onClick={() =>
                        seleccionarSugerencia(textoServicio || textoSub)
                      }
                    >
                      {servicio}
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
                        seleccionarSugerencia(textoSub || textoServicio)
                      }
                    >
                      <span className={stylesBusqueda.etiquetaServicio}>
                        {etiquetaTipo}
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

export default BuscadorDemandasServicios;
