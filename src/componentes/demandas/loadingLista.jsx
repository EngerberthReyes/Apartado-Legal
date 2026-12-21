"use client";

import ruletaStyle from "./loadingLista.module.css";

const LoadingLista = () => {
  return (
    <section
      role="status"
      aria-live="polite"
      style={{
        boxSizing: "border-box",
        display: "inline-flex",
        flexWrap: "wrap",
        gap: "0.75rem 1rem",
        justifyContent: "center",
        alignItems: "center",
        width: "fit-content",
        maxWidth: "100%",
        minWidth: 0,
        padding: "1rem 1.25rem",
        color: "#ffffff",
      }}
    >
      <section className={ruletaStyle.ytpSpinner} data-layer="4">
        <section>
          <section className={ruletaStyle.ytpSpinnerContainer}>
            <section className={ruletaStyle.ytpSpinnerRotator}>
              <section className={ruletaStyle.ytpSpinnerLeft}>
                <section className={ruletaStyle.ytpSpinnerCircle} />
              </section>
              <section className={ruletaStyle.ytpSpinnerRight}>
                <section className={ruletaStyle.ytpSpinnerCircle} />
              </section>
            </section>
          </section>
        </section>
      </section>

      <p
        style={{
          boxSizing: "border-box",
          fontSize: "clamp(1.05rem, 1.5vw, 1.45rem)",
          lineHeight: 1.25,
          margin: 0,
          padding: 0,
          minWidth: 0,
          maxWidth: "100%",
          overflowWrap: "anywhere",
          textAlign: "center",
        }}
      >
        Actualizando Lista...
      </p>
    </section>
  );
};

export default LoadingLista;
