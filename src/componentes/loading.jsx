import "./loading.css";

const Loading = () => {
  return (
    <>
      <section
        style={{
          display: "flex",
          columnGap: "1rem",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <section className="ytp-spinner" data-layer="4">
          <section>
            <section className="ytp-spinner-container">
              <section className="ytp-spinner-rotator">
                <section className="ytp-spinner-left">
                  <section className="ytp-spinner-circle"></section>
                </section>
                <section className="ytp-spinner-right">
                  <section className="ytp-spinner-circle"></section>
                </section>
              </section>
            </section>
          </section>
        </section>
        <p style={{ fontSize: "18px" }}>
          Actualizando Resultados de Busqueda...
        </p>
      </section>
    </>
  );
};

export default Loading;
