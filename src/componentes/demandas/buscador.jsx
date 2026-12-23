"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";
import Loading from "./loading.jsx";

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
    throw new Error("Error al obtener las demandas");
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

const Buscador = ({ textFiltrado, textosFiltrados, setTextosFiltrados }) => {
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

  const { data, error, isLoading } = useSWR("/API/demandas", fetcher, {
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

    return listaDemandas.filter((item) => {
      const servicioNorm = normalizarTexto(item?.servicio_demandado);
      const empresaNorm = normalizarTexto(
        item?.razon_social ?? item?.nombre_empresa ?? "",
      );

      const coincide =
        servicioNorm.includes(termino) || empresaNorm.includes(termino);
      if (!coincide) return false;

      const clave = `${servicioNorm}|${empresaNorm}`;
      if (vistos.has(clave)) return false;
      vistos.add(clave);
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
      seleccionarSugerencia(
        primera?.servicio_demandado ||
          primera?.razon_social ||
          primera?.nombre_empresa ||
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

  if (error) {
    return (
      <section
        className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
        }}
      >
        <p
          className={stylesBusqueda.estadoMensaje ?? stylesBusqueda.elemento}
          style={estiloAlineadoIzquierdaCentradoV}
        >
          Error al cargar los resultados.
        </p>
      </section>
    );
  }

  if (isLoading && !data) {
    return <Loading />;
  }

  return (
    <section
      ref={rootRef}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
      }}
    >
      <label
        htmlFor="input-buscador-demandas"
        className={stylesBusqueda.etiqueta}
        style={estiloAlineadoIzquierdaCentradoV}
      >
        Buscador de Demandas
      </label>

      <section
        className={stylesBusqueda.campoWrapper}
        style={{
          ...estiloAlineadoIzquierdaCentradoV,
          position: "relative",
        }}
      >
        <input
          id="input-buscador-demandas"
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador} ${
            mostrarContenido ? stylesBusqueda.buscadorAbierto : ""
          }`}
          placeholder="Ej.: Servicio o empresa demandada"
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
              display: "block",
              zIndex: 250,
              left: 0,
              right: "auto",
              textAlign: "left",
            }}
          >
            {elementosFiltrados.length === 0 ? (
              <p
                className={
                  stylesBusqueda.estadoMensaje ?? stylesBusqueda.elemento
                }
                style={estiloAlineadoIzquierdaCentradoV}
              >
                Sin resultados.
              </p>
            ) : (
              elementosFiltrados.map((item, index) => {
                const servicio =
                  item?.servicio_demandado?.trim() ||
                  "Sin servicio especificado";
                const empresa =
                  (item?.razon_social ?? item?.nombre_empresa ?? "").trim() ||
                  "Sin empresa especificada";
                const textoServicio = item?.servicio_demandado?.trim() || "";
                const textoEmpresa = (
                  item?.razon_social ??
                  item?.nombre_empresa ??
                  ""
                ).trim();
                const claveUnica = `${item?.id ?? item?.id_demanda ?? item?.id_incidente ?? "demanda"}-${index}`;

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
                        seleccionarSugerencia(textoServicio || textoEmpresa)
                      }
                    >
                      {servicio}
                    </button>

                    <button
                      type="button"
                      className={stylesBusqueda.subElemento}
                      style={{
                        ...estiloAlineadoIzquierdaCentradoV,
                        gap: "0.35rem",
                      }}
                      onClick={() =>
                        seleccionarSugerencia(textoEmpresa || textoServicio)
                      }
                    >
                      <span className={stylesBusqueda.etiquetaServicio}>
                        Empresa Demandada:
                      </span>
                      <span className={stylesBusqueda.valorServicio}>
                        {empresa}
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

export default Buscador;
