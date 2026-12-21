"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import useSWR from "swr";
import stylesBusqueda from "./style-busqueda.module.css";
import Loading from "./loading.jsx";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Error al obtener las demandas");
  }
  return response.json();
};

const Buscador = ({ textosFiltrados }) => {
  const [valor, setValor] = useState("");
  const [mostrarContenido, setMostrarContenido] = useState(false);

  const inputRef = useRef(null);
  const rootRef = useRef(null);

  const { data, error, isLoading } = useSWR("/API/demandas", fetcher, {
    refreshInterval: 5000,
  });

  const notificarFiltro = useCallback(
    (nuevoTexto) => {
      if (typeof textosFiltrados === "function") {
        textosFiltrados(nuevoTexto);
      }
    },
    [textosFiltrados],
  );

  const manejadorInput = (event) => {
    const nuevoValor = event.target.value;
    setValor(nuevoValor);
    setMostrarContenido(nuevoValor.trim().length > 0);
    notificarFiltro(nuevoValor);
  };

  const seleccionarElemento = (textoElemento) => {
    setValor(textoElemento);
    setMostrarContenido(false);
    notificarFiltro(textoElemento);
  };

  const teclaPresionada = (event) => {
    if (event.key === "Enter" || event.key === "Escape") {
      setMostrarContenido(false);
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
      <section className={stylesBusqueda.contenedorPrincipal}>
        <p className={stylesBusqueda.elemento}>
          Error al cargar los resultados.
        </p>
      </section>
    );
  }

  if (isLoading || !data) {
    return <Loading />;
  }

  const listaDemandas = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  const elementosFiltrados = listaDemandas.filter((item) =>
    (item?.servicio_demandado ?? "")
      .toLowerCase()
      .includes(valor.trim().toLowerCase()),
  );

  return (
    <section
      ref={rootRef}
      style={{ position: "relative" }}
      className={`contenedor-principal ${stylesBusqueda.contenedorPrincipal}`}
    >
      <section
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
        }}
      >
        <input
          ref={inputRef}
          type="text"
          className={`buscador ${stylesBusqueda.buscador}`}
          placeholder="Nombre de la Empresa Demandada"
          value={valor}
          onChange={manejadorInput}
          onKeyDown={teclaPresionada}
          onFocus={() => {
            if (valor.trim().length > 0) {
              setMostrarContenido(true);
            }
          }}
        />
      </section>

      {mostrarContenido && (
        <section
          className={`container ${stylesBusqueda.container}`}
          style={{ display: "block", zIndex: 250 }}
        >
          {elementosFiltrados.length === 0 ? (
            <p className={stylesBusqueda.elemento}>Sin resultados</p>
          ) : (
            elementosFiltrados.map((item, index) => (
              <p
                key={item.id ?? `${item.servicio_demandado}-${index}`}
                className={`elemento ${stylesBusqueda.elemento}`}
                style={{ cursor: "pointer" }}
                onClick={() => seleccionarElemento(item.servicio_demandado)}
              >
                {item.servicio_demandado}
              </p>
            ))
          )}
        </section>
      )}
    </section>
  );
};

export default Buscador;
