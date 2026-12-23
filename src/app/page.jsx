"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";
import styles from "./styles-index.module.css";
import ContenedorContratos from "@/componentes/contenedorDeContratos.jsx";
import ListadoContratos from "@/componentes/listadoContratos.jsx";
import Link from "next/link";

const CONTRATOS_ESTATICOS = [];

const formatearFecha = (fechaIso) => {
  if (!fechaIso) return fechaIso;
  const fechaSinHora = String(fechaIso).split("T")[0];
  const [anio, mes, dia] = fechaSinHora.split("-");
  if (!anio || !mes || !dia) return fechaIso;
  return `${dia}-${mes}-${anio}`;
};

const normalizarContratos = (lista) =>
  lista.map((contrato) => ({
    ...contrato,
    fecha_inicio: formatearFecha(contrato.fecha_inicio),
    fecha_fin: formatearFecha(contrato.fecha_fin),
  }));

const extraerListaApi = (payload) => {
  if (Array.isArray(payload)) {
    if (Array.isArray(payload[0])) {
      return payload[0];
    }
    return payload;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  return [];
};

const Contratos = () => {
  const router = useRouter();

  const [seccionExpandida, setSeccionExpandida] = useState(false);
  const [tipoContratoActivo, setTipoContratoActivo] =
    useState("Tipo de Contrato");
  const [textFiltrado, setTextosFiltrados] = useState("");
  const [contratosApi, setContratosApi] = useState([]);
  const [demandasApi, setDemandasApi] = useState([]);
  const [datosIniciales, setDatosIniciales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [especialActivo, setEspecialActivo] = useState(false);
  const [botones, setBotones] = useState(false);
  const [errorBaseDatos, setErrorBaseDatos] = useState(false);

  const redireccionarDemandas = useCallback(() => {
    router.push("/demandas");
  }, [router]);

  const redireccionarNuevoContrato = useCallback(() => {
    setSeccionExpandida((prev) => !prev);
  }, []);

  const loadingData = useCallback(async (esRecarga = false) => {
    if (!esRecarga) {
      setIsLoading(true);
    }

    try {
      const [resContratos, resDemandas] = await Promise.all([
        axios.get("/API/ctss_contratos"),
        axios.get("/API/ctss_demandas"),
      ]);

      const listaContratos = extraerListaApi(resContratos.data);
      const listaDemandas = extraerListaApi(resDemandas.data);

      setContratosApi(listaContratos);
      setDemandasApi(listaDemandas);
      setErrorBaseDatos(false);

      if (listaContratos.length > 0) {
        setDatosIniciales(normalizarContratos(listaContratos));
      } else {
        setDatosIniciales([]);
      }
      setBotones(true);
    } catch (error) {
      console.error("Error al cargar contratos y demandas:", error);
      setErrorBaseDatos("Falta la base de datos o no hay conexión con ella.");
      if (!esRecarga) {
        setDatosIniciales(normalizarContratos(CONTRATOS_ESTATICOS));
      }
      setBotones(true);
    } finally {
      setEspecialActivo(false);
      setIsLoading(false);
    }
  }, []);

  const recargarDatos = useCallback(() => {
    loadingData(true);
  }, [loadingData]);

  useEffect(() => {
    loadingData(false);
  }, [loadingData]);

  const buttonText = useMemo(
    () => (seccionExpandida ? "Crear Contratos" : "Ampliar Sección"),
    [seccionExpandida],
  );

  return (
    <section
      data-total-contratos={contratosApi.length}
      data-total-demandas={demandasApi.length}
      className={styles.body}
      style={{
        boxSizing: "border-box",
        minWidth: 0,
        maxWidth: "100%",
        overflowWrap: "anywhere",
      }}
    >
      <header className={styles.cabezera}>
        <section className={styles.contenedorTitulo}>
          <section className={styles.marcaBadge}>
            <Link
              href="/demandas"
              title="Demandas"
              style={{ display: "inline-block" }}
            >
              <Image
                style={{ display: "block", borderRadius: "6px" }}
                width={48}
                height={40}
                alt="R"
                src="/IMG/Banner/R.png"
              />
            </Link>
          </section>
          <section className={styles.encabezadoTexto}>
            <h1 className={styles.tituloHeader}>Actualización de Contratos</h1>
          </section>
        </section>

        <nav
          id="menu"
          aria-label="Navegación principal"
          className={styles.dropdown}
        >
          <ul className={styles.dropdown__list}>
            <li className={styles.dropdown__list}>
              <button
                type="button"
                className={styles.dropdown__link}
                onClick={redireccionarDemandas}
              >
                <Image
                  width={20}
                  height={20}
                  alt=""
                  src="/IMG/Banner/projects.svg"
                  className={styles.nav__icon}
                />
                <span>Demandas a Servicios y Seguros</span>
                <Image
                  width={20}
                  height={20}
                  alt=""
                  src="/IMG/Banner/down.svg"
                  className={styles.dropdown__arrow}
                />
              </button>
            </li>
          </ul>
        </nav>
      </header>

      <main
        data-tipo-contrato={tipoContratoActivo}
        className={styles.contenedorGeneral}
      >
        <section
          className={`${styles.contenedorGeneralDos} ${
            seccionExpandida ? styles.seccionExpandida : ""
          }`}
        >
          <ContenedorContratos
            loadingData={recargarDatos}
            onData={setTipoContratoActivo}
            redireccionarDemandas={redireccionarDemandas}
            redireccionarNuevoContrato={redireccionarNuevoContrato}
            visible={!seccionExpandida}
          />

          <section className={styles.contenedorInformacion}>
            <ListadoContratos
              setTextosFiltrados={setTextosFiltrados}
              textFiltrado={textFiltrado}
              especialActivo={especialActivo}
              loadingData={recargarDatos}
              datosIniciales={datosIniciales}
              isLoading={isLoading}
              botones={botones}
              redireccionarNuevoContrato={redireccionarNuevoContrato}
              buttonText={buttonText}
              errorBaseDatos={errorBaseDatos}
            />
          </section>
        </section>
      </main>

      <footer className={styles.footer}>
        <p className={styles.textoFooter}>
          Gestión de Contratos de Servicios, Seguros y Demandas
        </p>
      </footer>
    </section>
  );
};

export default Contratos;
