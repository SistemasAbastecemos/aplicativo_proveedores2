import React, { useState, useEffect } from "react";
import { useNotification } from "../../contexts/NotificationContext";
import { useAuth } from "../../contexts/AuthContext";
import { useEmpresa } from "../../contexts/EmpresaContext";
import { apiService } from "../../services/api";
import LoadingScreen from "../UI/LoadingScreen";
import styles from "./Comprobantes.module.css";

const ComprobantesCe = () => {
  const { user } = useAuth();
  const { empresa, setEmpresa } = useEmpresa();
  const [cargando, setCargando] = useState(false);
  const { addNotification } = useNotification();
  const [comprobantes, setComprobantes] = useState([]);
  const [selectedComprobante, setSelectedComprobante] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [ultimaActualizacion, setUltimaActualizacion] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [numeroFiltro, setNumeroFiltro] = useState("");
  const [mesFiltro, setMesFiltro] = useState("");
  const [anioFiltro, setAnioFiltro] = useState("");

  useEffect(() => {
    if (!user?.nit || !empresa) return;

    setCargando(true);
    setComprobantes([]);
    setPdfUrl("");

    const fetchComprobantes = async () => {
      try {
        const response = await apiService.getComprobantesCe(user.nit, empresa);

        if (response.comprobantes) {
          setComprobantes(response.comprobantes);
          addNotification({
            message: `Comprobantes cargados exitosamente (${empresa}).`,
            type: "success",
          });
          setUltimaActualizacion(response.ultima_actualizacion || "");
        } else {
          addNotification({
            message: response.message || "Error al obtener los comprobantes.",
            type: "error",
          });
          setUltimaActualizacion(response.ultima_actualizacion || "");
        }
      } catch (error) {
        addNotification({
          message: "Error al conectar con el servidor: " + error.message,
          type: "error",
        });
      } finally {
        setCargando(false);
      }
    };

    fetchComprobantes();
  }, [user.nit, empresa]);

  const handleComprobanteChange = (e) => {
    setSelectedComprobante(e.target.value);
    setHasGenerated(false);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (selectedComprobante) {
      setIsGenerating(true);

      try {
        const pdfBlob = await apiService.generateComprobanteCe(
          selectedComprobante,
          empresa
        );
        const pdfUrl = URL.createObjectURL(pdfBlob);
        setPdfUrl(pdfUrl);
        setHasGenerated(true);

        addNotification({
          message: `Comprobante ${selectedComprobante} generado con éxito!`,
          type: "success",
        });
      } catch (error) {
        addNotification({
          message: "Error al generar PDF: " + error.message,
          type: "error",
        });
      } finally {
        setTimeout(() => setIsGenerating(false), 500); // Tiempo de animacion
      }
    } else {
      addNotification({
        message: "Por favor seleccione un comprobante",
        type: "warning",
      });
    }
  };

  const selectedComprobanteData = comprobantes.find(
    (comprobante) => comprobante.numero === selectedComprobante
  );

  const monthMap = {
    // Ingles
    JAN: "01",
    APR: "04",
    AUG: "08",
    DEC: "12",
    // Español
    ENE: "01",
    FEB: "02",
    MAR: "03",
    ABR: "04",
    MAY: "05",
    JUN: "06",
    JUL: "07",
    AGO: "08",
    SEP: "09",
    OCT: "10",
    NOV: "11",
    DIC: "12",
  };

  function parseFecha(fechaRaw) {
    if (!fechaRaw) return { year: "", month: "" };

    const f = String(fechaRaw).trim().split(" ")[0]; // tomar sólo la parte antes del espacio
    // patrones posibles:
    // 1) YYYY-01-05
    let m;
    if ((m = f.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
      return { year: m[1], month: m[2] }; // ya viene numérico
    }
    // 2) YYYY-XXX-05  (ej. 2025-JUN-05)
    if ((m = f.match(/^(\d{4})-([A-Za-z]{3,})-(\d{1,2})$/))) {
      const year = m[1];
      const mon = m[2].toUpperCase().slice(0, 3);
      const month = monthMap[mon] || "";
      return { year, month };
    }
    // 3) 05-XXX-YYYY (ej. 05-JUN-2025)
    if ((m = f.match(/^(\d{1,2})-([A-Za-z]{3,})-(\d{4})$/))) {
      const year = m[3];
      const mon = m[2].toUpperCase().slice(0, 3);
      const month = monthMap[mon] || "";
      return { year, month };
    }
    // 4) YYYY/MM/DD
    if ((m = f.match(/^(\d{4})\/(\d{2})\/(\d{2})$/))) {
      return { year: m[1], month: m[2] };
    }

    const anyYear = (f.match(/(\d{4})/) || [])[1] || "";
    const foundMon = Object.keys(monthMap).find((k) =>
      f.toUpperCase().includes(k)
    );
    const month = foundMon ? monthMap[foundMon] : "";
    return { year: anyYear, month };
  }

  const filteredComprobantes = comprobantes.filter((c) => {
    const matchNumero = numeroFiltro
      ? String(c.numero || "")
          .toLowerCase()
          .includes(numeroFiltro.toLowerCase())
      : true;

    const { year, month } = parseFecha(c.fecha);

    const matchAnio = anioFiltro ? year === anioFiltro : true;
    const matchMes = mesFiltro ? month === mesFiltro : true;

    return matchNumero && matchMes && matchAnio;
  });

  if (cargando) {
    return <LoadingScreen />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleContainer}>
          <h1 className={styles.title}>Comprobantes de Egreso</h1>
          <div className={styles.subtitle}>
            Gestión de documentos para proveedores
          </div>
        </div>

        <div className={styles.statusBar}>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>NIT Proveedor:</span>
            <span className={styles.statusValue}>{user.nit}</span>
          </div>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>Última actualización:</span>
            <span className={styles.statusValue}>
              {ultimaActualizacion || "Cargando..."}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardSubtitle}>
            Seleccione un comprobante para generar el documento PDF
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <div className={styles.selectContainer}>
              <div className={styles.filters}>
                <input
                  type="text"
                  placeholder="Buscar por número..."
                  className={styles.filterInput}
                  value={numeroFiltro}
                  onChange={(e) => setNumeroFiltro(e.target.value)}
                />

                <select
                  className={styles.filterInput}
                  value={mesFiltro}
                  onChange={(e) => setMesFiltro(e.target.value)}
                >
                  <option value="">Mes...</option>
                  <option value="01">Enero</option>
                  <option value="02">Febrero</option>
                  <option value="03">Marzo</option>
                  <option value="04">Abril</option>
                  <option value="05">Mayo</option>
                  <option value="06">Junio</option>
                  <option value="07">Julio</option>
                  <option value="08">Agosto</option>
                  <option value="09">Septiembre</option>
                  <option value="10">Octubre</option>
                  <option value="11">Noviembre</option>
                  <option value="12">Diciembre</option>
                </select>

                <select
                  className={styles.filterInput}
                  value={anioFiltro}
                  onChange={(e) => setAnioFiltro(e.target.value)}
                >
                  <option value="">Año...</option>
                  {Array.from({ length: 6 }, (_, i) => {
                    const year = 2020 + i; // Años desde 2020 hasta 2025
                    return (
                      <option key={year} value={year.toString()}>
                        {year}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className={styles.selectContainer}>
                <select
                  id="nroComprobante"
                  name="nroComprobante"
                  className={styles.formControl}
                  value={selectedComprobante}
                  onChange={handleComprobanteChange}
                >
                  <option value="">...</option>
                  {filteredComprobantes.map((comprobante, index) => (
                    <option key={index} value={comprobante.numero}>
                      {comprobante.numero} - {comprobante.fecha}
                    </option>
                  ))}
                </select>
                <div className={styles.selectArrow}></div>
              </div>
            </div>
          </div>

          <div className={styles.buttonContainer}>
            <button
              type="submit"
              className={`${styles.btnPrimary} ${
                cargando ? styles.disabled : ""
              }`}
              disabled={cargando}
            >
              {cargando ? (
                <div className={styles.buttonLoader}>
                  <div className={styles.loaderDot}></div>
                  <div className={styles.loaderDot}></div>
                  <div className={styles.loaderDot}></div>
                </div>
              ) : (
                <>
                  <span>Generar PDF</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5 12H19M19 12L13 6M19 12L13 18"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </>
              )}
            </button>
          </div>
        </form>

        {isGenerating && (
          <div className={styles.generatingOverlay}>
            <div className={styles.generatingContent}>
              <div className={styles.spinner}></div>
              <p>Generando documento...</p>
              <div className={styles.progressBar}>
                <div className={styles.progressFill}></div>
              </div>
            </div>
          </div>
        )}

        {pdfUrl && !cargando && hasGenerated && (
          <div className={styles.pdfContainer}>
            <div className={styles.pdfHeader}>
              <h3 className={styles.pdfTitle}>
                {selectedComprobanteData
                  ? `Comprobante: ${selectedComprobanteData.numero} - Sede: ${selectedComprobanteData.sede}`
                  : "Detalles del comprobante"}
              </h3>
              <div className={styles.pdfInfo}>
                <span>Fecha: {selectedComprobanteData?.fecha || "N/A"}</span>
              </div>
            </div>
            <iframe
              src={pdfUrl}
              className={styles.pdfFrame}
              title="Comprobante PDF"
            ></iframe>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComprobantesCe;
