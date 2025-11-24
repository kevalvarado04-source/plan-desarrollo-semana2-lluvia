import React, { useState, useMemo } from "react";
const catalogoFincasMock = {
  "2": "INGENIO EL PILAR (PLANTA)",
  "352": "CASA BLANCA",
  "502": "SAN JULIAN",
  "525": "SAN JUAN (PILAR)",
};

const ControlLluvia = () => {
  const hoy = new Date().toISOString().slice(0, 10); // yyyy-mm-dd

  const [fechaControl, setFechaControl] = useState(hoy);
  const [codigoZona, setCodigoZona] = useState(""); // ID
  const [lugar, setLugar] = useState(""); 

  const [registros, setRegistros] = useState([
    { id: 1, fecha: hoy, fincaId: "", fincaNombre: "", cantidad: "" },
  ]);

  // Cambiar fecha general del control (encabezado)
  const handleFechaControlChange = (value) => {
    setFechaControl(value);
    setRegistros((prev) => prev.map((r) => ({ ...r, fecha: value })));
  };

  // Cambios en cada fila
  const handleChangeRegistro = (id, field, value) => {
    setRegistros((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;

        // Si cambia el ID de finca, buscamos el nombre
        if (field === "fincaId") {
          const fincaId = value;
          const nombre = catalogoFincasMock[fincaId] || "";
          return { ...r, fincaId, fincaNombre: nombre };
        }

        return { ...r, [field]: value };
      })
    );
  };

  // Agregar nueva fila
  const agregarFila = () => {
    const newId =
      registros.length > 0 ? Math.max(...registros.map((r) => r.id)) + 1 : 1;

    setRegistros((prev) => [
      ...prev,
      {
        id: newId,
        fecha: fechaControl,
        fincaId: "",
        fincaNombre: "",
        cantidad: "",
      },
    ]);
  };

  // Eliminar fila
  const eliminarFila = (id) => {
    setRegistros((prev) => prev.filter((r) => r.id !== id));
  };

  // Total de lluvia
  const totalLluvia = registros.reduce(
    (acc, r) => acc + (parseFloat(r.cantidad) || 0),
    0
  );

  // Dashboard: acumulado / promedio por finca
  const resumenPorFinca = useMemo(() => {
    const mapa = new Map(); // key = fincaId o nombre

    registros.forEach((r) => {
      if (!r.fincaId && !r.fincaNombre) return;

      const key = r.fincaId || r.fincaNombre;
      const existente = mapa.get(key) || {
        fincaId: r.fincaId,
        fincaNombre: r.fincaNombre,
        total: 0,
        cantidadRegistros: 0,
      };

      existente.total += parseFloat(r.cantidad) || 0;
      existente.cantidadRegistros += 1;

      mapa.set(key, existente);
    });

    return Array.from(mapa.values()).map((f) => ({
      ...f,
      promedio: f.cantidadRegistros ? f.total / f.cantidadRegistros : 0,
    }));
  }, [registros]);

  // Color del “mapa” según acumulado
  const getColorByTotal = (total) => {
    if (total <= 10) return "#bfdbfe"; // azul suave (bajo)
    if (total <= 50) return "#34d399"; // verde (medio)
    if (total <= 100) return "#facc15"; // amarillo (alto)
    return "#f97316"; // naranja fuerte (muy alto)
  };

  // Aquí la API (POST)
  const handleGuardar = (e) => {
    e.preventDefault();

    const payload = {
      fechaControl,
      codigoZona,
      lugar,
      registros,
    };

    console.log("Datos a enviar a la API:", payload);
    alert(
      "Por ahora solo se muestran los datos en consola.\nDespués aquí se llamará a la API del ingenio."
    );
  };

  return (
    <div style={styles.page}>
      {/* ===== Card de formulario ===== */}
      <div style={styles.contenedor}>
        <h2 style={styles.titulo}>Control de Lluvia</h2>

        <form onSubmit={handleGuardar}>
          {/* Encabezado (Fecha, Código, Lugar) */}
          <div style={styles.encabezado}>
            <label style={styles.label}>Fecha:</label>
            <input
              type="date"
              value={fechaControl}
              onChange={(e) => handleFechaControlChange(e.target.value)}
              style={styles.input}
            />

            <label style={{ ...styles.label, marginLeft: 16 }}>Zona:</label>
            <input
              type="text"
              value={codigoZona}
              onChange={(e) => setCodigoZona(e.target.value)}
              style={{ ...styles.input, width: "70px" }} // similar a "06"
            />

            <label style={{ ...styles.label, marginLeft: 16 }}>Lugar:</label>
            <input
              type="text"
              value={lugar}
              onChange={(e) => setLugar(e.target.value)}
              style={{ ...styles.input, minWidth: "200px", flex: 1 }}
            />
          </div>

          {/* Tabla de detalle */}
          <div style={styles.tablaWrapper}>
            <table style={styles.tabla}>
              <thead>
                <tr>
                  <th style={styles.th}>Fecha</th>
                  <th style={styles.th}>Finca (ID)</th>
                  <th style={styles.th}>Nombre Finca</th>
                  <th style={styles.th}>Cantidad (mm)</th>
                  <th style={styles.thAcciones}></th>
                </tr>
              </thead>
              <tbody>
                {registros.map((r) => (
                  <tr key={r.id}>
                    <td style={styles.td}>
                      <input
                        type="date"
                        value={r.fecha}
                        onChange={(e) =>
                          handleChangeRegistro(
                            r.id,
                            "fecha",
                            e.target.value
                          )
                        }
                        style={styles.input}
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="text"
                        placeholder="ID"
                        value={r.fincaId}
                        onChange={(e) =>
                          handleChangeRegistro(
                            r.id,
                            "fincaId",
                            e.target.value
                          )
                        }
                        style={{ ...styles.input, width: "80px" }}
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="text"
                        placeholder="Nombre de la finca"
                        value={r.fincaNombre}
                        onChange={(e) =>
                          handleChangeRegistro(
                            r.id,
                            "fincaNombre",
                            e.target.value
                          )
                        }
                        style={{ ...styles.input, minWidth: "200px" }}
                      />
                    </td>
                    <td style={styles.td}>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        placeholder="0.0"
                        value={r.cantidad}
                        onChange={(e) =>
                          handleChangeRegistro(
                            r.id,
                            "cantidad",
                            e.target.value
                          )
                        }
                        style={{ ...styles.input, textAlign: "right" }}
                      />
                    </td>
                    <td style={styles.tdAcciones}>
                      <button
                        type="button"
                        onClick={() => eliminarFila(r.id)}
                        style={styles.botonEliminar}
                      >
                        X
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Botón para agregar filas */}
          <div style={styles.accionesFila}>
            <button
              type="button"
              onClick={agregarFila}
              style={styles.botonSecundario}
            >
              + Agregar fila
            </button>
          </div>

          {/* Total de lluvia */}
          <div style={styles.totalWrapper}>
            <span style={styles.totalLabel}>Total Lluvia:</span>
            <input
              type="text"
              readOnly
              value={totalLluvia.toFixed(1) + " mm"}
              style={{ ...styles.input, textAlign: "right" }}
            />
          </div>

          {/* Botón Guardar */}
          <div style={styles.accionesFormulario}>
            <button type="submit" style={styles.botonPrincipal}>
              Guardar
            </button>
          </div>
        </form>
      </div>

      {/* ===== Card de Dashboard ===== */}
      <div style={styles.dashboardCard}>
        <h3 style={styles.subtitulo}>Dashboard de Lluvia por Finca</h3>
        <p style={styles.textoLigero}>
          Acumulado y promedio según los datos capturados en el formulario.
        </p>

        {resumenPorFinca.length === 0 ? (
          <p style={styles.textoLigero}>
            No hay datos aún. Ingresa registros de lluvia para ver el
            resumen.
          </p>
        ) : (
          <>
            <div style={styles.tablaWrapper}>
              <table style={styles.tabla}>
                <thead>
                  <tr>
                    <th style={styles.th}>Finca (ID)</th>
                    <th style={styles.th}>Nombre</th>
                    <th style={styles.th}>Acumulado (mm)</th>
                    <th style={styles.th}>Promedio (mm)</th>
                  </tr>
                </thead>
                <tbody>
                  {resumenPorFinca.map((f) => (
                    <tr key={f.fincaId || f.fincaNombre}>
                      <td style={styles.td}>{f.fincaId || "-"}</td>
                      <td style={styles.td}>{f.fincaNombre || "-"}</td>
                      <td style={styles.td}>{f.total.toFixed(1)}</td>
                      <td style={styles.td}>{f.promedio.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* “Mapa” de bloques por finca */}
            <div style={styles.mapaWrapper}>
              <p style={styles.mapaTitulo}>Mapa de acumulación por finca</p>
              <div style={styles.mapaGrid}>
                {resumenPorFinca.map((f) => (
                  <div
                    key={(f.fincaId || "") + (f.fincaNombre || "")}
                    style={{
                      ...styles.mapaItem,
                      backgroundColor: getColorByTotal(f.total),
                    }}
                  >
                    <span style={styles.mapaItemNombre}>
                      {f.fincaNombre || `Finca ${f.fincaId}`}
                    </span>
                    <span style={styles.mapaItemValor}>
                      {f.total.toFixed(1)} mm
                    </span>
                  </div>
                ))}
              </div>
              <div style={styles.mapaLeyenda}>
                <span>≤10 mm: Bajo</span>
                <span>≤50 mm: Medio</span>
                <span>≤100 mm: Alto</span>
                <span>&gt;100 mm: Muy alto</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    maxWidth: "1100px",
    margin: "20px auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  contenedor: {
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #ddd",
    backgroundColor: "#fdfdf5",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
  },
  titulo: {
    marginBottom: "16px",
    textAlign: "left",
  },
  encabezado: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
    flexWrap: "wrap",
  },
  label: {
    fontWeight: "bold",
  },
  input: {
    padding: "6px 8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
    minWidth: "140px",
  },
  tablaWrapper: {
    overflowX: "auto",
    marginBottom: "12px",
  },
  tabla: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: "8px",
    borderBottom: "1px solid #ddd",
    fontSize: "14px",
  },
  thAcciones: {
    width: "40px",
  },
  td: {
    padding: "6px 8px",
    borderBottom: "1px solid #eee",
  },
  tdAcciones: {
    textAlign: "center",
    borderBottom: "1px solid #eee",
  },
  botonEliminar: {
    padding: "4px 8px",
    borderRadius: "4px",
    border: "none",
    cursor: "pointer",
    backgroundColor: "#fee2e2",
  },
  accionesFila: {
    marginTop: "8px",
    marginBottom: "16px",
  },
  botonSecundario: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    cursor: "pointer",
    fontSize: "14px",
    backgroundColor: "#f5f5f5",
  },
  totalWrapper: {
    display: "flex",
    justifyContent: "flexEnd",
    alignItems: "center",
    gap: "8px",
    marginBottom: "16px",
  },
  totalLabel: {
    fontWeight: "bold",
  },
  accionesFormulario: {
    display: "flex",
    justifyContent: "flex-end",
  },
  botonPrincipal: {
    padding: "8px 16px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    backgroundColor: "#2563eb",
    color: "#fff",
  },
  // ----- Dashboard -----
  dashboardCard: {
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid #ddd",
    backgroundColor: "#ffffff",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
  },
  subtitulo: {
    margin: 0,
    marginBottom: "8px",
  },
  textoLigero: {
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "12px",
  },
  // ----- Mapa tipo bloques -----
  mapaWrapper: {
    marginTop: 16,
    paddingTop: 8,
    borderTop: "1px solid #e5e7eb",
  },
  mapaTitulo: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  mapaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: 8,
  },
  mapaItem: {
    borderRadius: 8,
    padding: 8,
    color: "#111827",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: 60,
  },
  mapaItemNombre: {
    fontSize: 13,
    fontWeight: "600",
  },
  mapaItemValor: {
    fontSize: 12,
    textAlign: "right",
    marginTop: 4,
  },
  mapaLeyenda: {
    marginTop: 8,
    fontSize: 11,
    color: "#4b5563",
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
  },
};

export default ControlLluvia;
