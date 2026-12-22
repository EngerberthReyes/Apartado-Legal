"use client";

import { useState, useEffect } from "react";
import stylesContrato from "./styles-nuevademanda.module.css";
import DemandaServicio from "@/componentes/demandas/demandaServicio.jsx";
import DemandaSeguro from "@/componentes/demandas/demandaSeguro.jsx";

const ContenedorContratos = ({
  redireccionarDemandas,
  onData,
  redireccionarNuevoContrato,
  loadingData,
  tipoContratoActivo = "Tipo de Contrato",
  visible = true,
  className = "",
}) => {
  const [opcionSeleccionada, setOpcionSeleccionada] = useState(
    tipoContratoActivo || "Tipo de Contrato",
  );
  const [opcionServicio, setOpcionServicio] = useState("Tipo de Servicio");
  const [opcionSeguro, setOpcionSeguro] = useState("Tipo de Seguro");
  const [nombreDeServicio, setNombreDeServicio] = useState("");

  useEffect(() => {
    if (typeof onData === "function") {
      onData(opcionSeleccionada);
    }
  }, [opcionSeleccionada, onData]);

  const manejarTipoContrato = (e) => {
    const valor = e.target.value;
    setOpcionSeleccionada(valor);
    setOpcionServicio("Tipo de Servicio");
    setOpcionSeguro("Tipo de Seguro");
  };

  const manejarTipoServicio = (e) => {
    setOpcionServicio(e.target.value);
  };

  const manejarTipoSeguro = (e) => {
    setOpcionSeguro(e.target.value);
  };

  const agregarNombreServicio = (event) => {
    setNombreDeServicio(event.target.value);
  };

  const onSubmit = async (datos) => {
    console.log(datos);
  };

  if (!visible) {
    return null;
  }

  const servicioActivo = opcionSeleccionada === "Servicio";
  const seguroActivo = opcionSeleccionada === "Seguro";
  const mostrarFormularioServicio =
    servicioActivo && opcionServicio !== "Tipo de Servicio";
  const mostrarFormularioSeguro =
    seguroActivo && opcionSeguro !== "Tipo de Seguro";

  return (
    <section
      className={`${stylesContrato.contenedorContrato} ${className}`}
      style={{
        boxSizing: "border-box",
        minWidth: 0,
        maxWidth: "100%",
        overflowWrap: "anywhere",
      }}
    >
      <section className={stylesContrato.grupoSelectores}>
        <section className={stylesContrato.contenedorTitulo}>
          <h2 className={stylesContrato.tituloContratos}>Demandará a un</h2>
          <select
            className={stylesContrato.opciones}
            value={opcionSeleccionada}
            onChange={manejarTipoContrato}
          >
            <option value="Tipo de Contrato">Seleccione</option>
            <option value="Servicio">Servicio</option>
            <option value="Seguro">Seguro</option>
          </select>
        </section>

        <section
          className={`${stylesContrato.contenedorTitulo} ${stylesContrato.subSelector} ${
            servicioActivo
              ? stylesContrato.aparecerContenedor
              : stylesContrato.desaparecerContenedor
          }`}
        >
          <h2 className={stylesContrato.tituloContratos}>
            Seleccione: Servicio de
          </h2>
          <select
            value={opcionServicio}
            onChange={manejarTipoServicio}
            className={stylesContrato.opciones}
          >
            <option value="Tipo de Servicio">Tipo de Servicio</option>
            <option value="Hospedaje">Hospedaje</option>
            <option value="Transporte">Transporte</option>
            <option value="Restaurante (Alimentacion)">
              Restaurante (Alimentacion)
            </option>
          </select>
        </section>

        <section
          className={`${stylesContrato.contenedorTitulo} ${stylesContrato.subSelector} ${
            seguroActivo
              ? stylesContrato.aparecerContenedor
              : stylesContrato.desaparecerContenedor
          }`}
        >
          <h2 className={stylesContrato.tituloContratos}>Seleccione: Seguro</h2>
          <select
            value={opcionSeguro}
            onChange={manejarTipoSeguro}
            className={stylesContrato.opciones}
          >
            <option value="Tipo de Seguro">Tipo de Seguro</option>
            <option value="Vida">de Vida</option>
            <option value="Seguro Transporte">de Transporte</option>
            <option value="Mortuorio">Mortuorio</option>
          </select>
        </section>
      </section>
      {mostrarFormularioServicio && (
        <section className={stylesContrato.cuerpoFormulario}>
          <DemandaServicio
            loadingData={loadingData}
            setOpcionServicio={setOpcionServicio}
            setOpcionSeleccionada={setOpcionSeleccionada}
            agregarNombreServicio={agregarNombreServicio}
            nombreDeServicio={nombreDeServicio}
            onSubmit={onSubmit}
            opcionServicio={opcionServicio}
            redireccionarDemandas={redireccionarDemandas}
            redireccionarNuevoContrato={redireccionarNuevoContrato}
          />
        </section>
      )}

      {mostrarFormularioSeguro && (
        <section className={stylesContrato.cuerpoFormulario}>
          <DemandaSeguro
            loadingData={loadingData}
            setOpcionServicio={setOpcionServicio}
            setOpcionSeleccionada={setOpcionSeleccionada}
            agregarNombreServicio={agregarNombreServicio}
            onSubmit={onSubmit}
            opcionSeguro={opcionSeguro}
            redireccionarDemandas={redireccionarDemandas}
            redireccionarNuevoContrato={redireccionarNuevoContrato}
          />
        </section>
      )}
    </section>
  );
};

export default ContenedorContratos;
