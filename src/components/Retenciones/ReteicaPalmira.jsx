import React, { useState, useEffect } from "react";
import { useNotification } from "../../contexts/NotificationContext";
import { useAuth } from "../../contexts/AuthContext";
import { useEmpresa } from "../../contexts/EmpresaContext";
import { apiService } from "../../services/api";
import styles from "../Comprobantes/Comprobantes.module.css";

const ReteicaPalmiraAB = ({}) => {
  const { user } = useAuth();
  const { empresa, setEmpresa } = useEmpresa();
  const { addNotification } = useNotification();
  const [pdfUrl, setPdfUrl] = useState("");
  const [cargando, setCargando] = useState(false);
  const [ultimaActualizacion, setUltimaActualizacion] = useState("");
  const [isGenerating, setIsGenerating] = useState(true);
  const [hasGenerated, setHasGenerated] = useState(false);

  useEffect(() => {
    const fetchReteica = async () => {
      setIsGenerating(true);
      setPdfUrl("");

      try {
        const response = await apiService.generateRetencion(
          user.nit,
          empresa,
          "reteica_palmira"
        );

        const pdfUrl = URL.createObjectURL(response);
        setPdfUrl(pdfUrl);
        setHasGenerated(true);

        addNotification({
          message: `Reteica generada exitosamente. (${empresa}).`,
          type: "success",
        });
      } catch (error) {
        addNotification({
          message: "Error al generar la Reteica.",
          type: "error",
        });
      } finally {
        setCargando(false);
        setTimeout(() => setIsGenerating(false), 500);
      }
    };

    const fetchUltimaActualizacion = async () => {
      try {
        const response = await apiService.getFechasRetenciones(
          user.nit,
          empresa,
          "reteica_palmira"
        );
        if (response.ultima_actualizacion) {
          setUltimaActualizacion(response.ultima_actualizacion);
        }
      } catch (error) {
        setUltimaActualizacion("Error al obtener la fecha.");
      }
    };

    fetchReteica();
    fetchUltimaActualizacion();
  }, [user.nit]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleContainer}>
          <h1 className={styles.title}>Reteica Palmira</h1>
          <div className={styles.subtitle}>
            Documentos tributarios para proveedores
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
        {isGenerating && (
          <div className={styles.generatingOverlay}>
            <div className={styles.generatingContent}>
              <div className={styles.spinner}></div>
              <p>Generando documento de retención...</p>
              <div className={styles.progressBar}>
                <div className={styles.progressFill}></div>
              </div>
            </div>
          </div>
        )}

        {pdfUrl && !cargando && hasGenerated && (
          <div className={styles.pdfContainer}>
            <div className={styles.pdfHeader}>
              <h3 className={styles.pdfTitle}>Certificado de Reteica</h3>
              <div className={styles.pdfInfo}>
                <span>NIT: {user.nit}</span>
                <span>
                  Fecha de generación: {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
            <iframe
              src={pdfUrl}
              className={styles.pdfFrame}
              title="Reteica PDF"
            ></iframe>
          </div>
        )}

        {!pdfUrl && !isGenerating && (
          <div className={styles.errorContainer}>
            <div className={styles.errorIcon}>⚠️</div>
            <h3 className={styles.errorTitle}>
              No se pudo generar el documento
            </h3>
            <p className={styles.errorText}>
              Hubo un problema al generar su certificado de reteica. Por favor
              intente nuevamente o contacte al departamento de finanzas.
            </p>
            <button
              className={styles.retryButton}
              onClick={() => window.location.reload()}
            >
              Reintentar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReteicaPalmiraAB;
