const API_BASE_URL = "https://proveedor2.supermercadobelalcazar.com/api";

export const apiService = {
  async login(credentials) {
    try {
      const payload = {
        nit: credentials.nit,
        password: credentials.password,
      };

      const response = await fetch(`${API_BASE_URL}/login.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();

      if (!responseText || responseText.trim() === "") {
        throw new Error("El servidor devolvió una respuesta vacía");
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(
          `El servidor no devolvió una respuesta JSON válida. Código: ${response.status}`
        );
      }

      if (response.status === 401) {
        return {
          success: false,
          message: data.message || "Nit o contraseña incorrectos",
        };
      }

      if (!response.ok) {
        throw new Error(data.message || `Error HTTP: ${response.status}`);
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  async register({ nit, email, password }) {
    try {
      const response = await fetch(`${API_BASE_URL}/register.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ nit, email, password }),
      });

      const text = await response.text();
      if (!text.trim()) throw new Error("El servidor no devolvió respuesta");
      const data = JSON.parse(text);

      if (!response.ok) throw new Error(data.message || "Error al registrar");
      return data;
    } catch (err) {
      throw err;
    }
  },

  async forgotPassword({ nit }) {
    try {
      const response = await fetch(`${API_BASE_URL}/forgot_password.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ nit }),
      });

      const text = await response.text();
      if (!text.trim()) throw new Error("El servidor no devolvió respuesta");
      const data = JSON.parse(text);

      if (!response.ok)
        throw new Error(data.message || "Error al enviar recuperación");
      return data;
    } catch (err) {
      throw err;
    }
  },

  async logout(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/logout.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ token }), // Enviar el token en el body por si falla el header
      });

      const responseText = await response.text();

      if (!responseText || responseText.trim() === "") {
        throw new Error("El servidor devolvió una respuesta vacía");
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(
          `El servidor no devolvió una respuesta JSON válida. Código: ${response.status}`
        );
      }

      if (!response.ok) {
        throw new Error(data.message || `Error HTTP: ${response.status}`);
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  async verifyToken(token) {
    try {
      const response = await fetch(`${API_BASE_URL}/verify_token.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const responseText = await response.text();

      if (!responseText || responseText.trim() === "") {
        throw new Error("El servidor devolvió una respuesta vacía");
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(
          `El servidor no devolvió una respuesta JSON válida. Código: ${response.status}`
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Token inválido");
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  async validateAccess(data) {
    const response = await fetch(
      `${API_BASE_URL}/middlewares/validate_access.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    return await response.json();
  },

  async getUserMenu(empresa) {
    const response = await fetch(`${API_BASE_URL}/menu/get_user_menu.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ empresa }),
    });

    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo los menus");
    return json.data;
  },

  async getUsuario(nit) {
    const response = await fetch(`${API_BASE_URL}/usuarios/get_usuario.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ nit }),
    });

    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo usuario");
    return json.data;
  },

  async updateUsuario(nit, payload) {
    const response = await fetch(`${API_BASE_URL}/usuarios/update_user.php`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ ...payload, nit }),
    });
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error actualizando usuario");
    return json;
  },

  async getSolicitudesActualizacionCostos(nit) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/actualizacion_costos/get_solicitudes.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ nit }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo las solicitudes");
    return json.data;
  },

  async getItemsProveedor(nit) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/actualizacion_costos/get_items_proveedor.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ nit }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo las solicitudes");
    return json;
  },

  async createSolicitudActualizacionCostos({
    nit,
    fecha_inicio,
    id_comprador,
    items,
  }) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/actualizacion_costos/create_solicitud.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ nit, fecha_inicio, id_comprador, items }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo las solicitudes");
    return json;
  },

  async getTrazabilidadSolicitudesActualizacionCostos(id_solicitud) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/actualizacion_costos/get_trazabilidad.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ id_solicitud }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(
        json.message || "Error obteniendo la trazabilidad de la solicitud"
      );
    return json;
  },

  async getDetalleSolicitudesActualizacionCostos(id_solicitud) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/actualizacion_costos/get_detalle_solicitud.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ id_solicitud }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(
        json.message || "Error obteniendo los detalles de la solicitud"
      );
    return json;
  },

  async getComprobantesCe(nit, empresa) {
    const endpoint =
      empresa !== "abastecemos"
        ? "get_comprobantes_ce_tb.php"
        : "get_comprobantes_ce_ab.php";

    const response = await fetch(`${API_BASE_URL}/comprobantes/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ nit }),
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const json = await response.json();

    return json;
  },

  async generateComprobanteCe(comprobante, empresa) {
    const endpoint =
      empresa !== "abastecemos"
        ? "generate_comprobante_ce_tb.php"
        : "generate_comprobante_ce_ab.php";

    const response = await fetch(`${API_BASE_URL}/comprobantes/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ comprobante }),
    });

    if (!response.ok) {
      throw new Error("Error generando el comprobante");
    }

    const blob = await response.blob();
    return blob;
  },

  async getNotas(nit, empresa, prefijo) {
    let endpoint = "";

    if (empresa !== "abastecemos") {
      // Empresa TobarSánchez
      if (prefijo.toLowerCase() === "np") {
        endpoint = "get_notas_np_tb.php";
      } else if (prefijo.toLowerCase() === "cr") {
        endpoint = "get_notas_cr_tb.php";
      } else {
        throw new Error(`Prefijo no soportado: ${prefijo}`);
      }
    } else {
      // Empresa Abastecemos
      if (prefijo.toLowerCase() === "np") {
        endpoint = "get_notas_np_ab.php";
      } else if (prefijo.toLowerCase() === "ni") {
        endpoint = "get_notas_ni_ab.php";
      } else if (prefijo.toLowerCase() === "cr") {
        endpoint = "get_notas_cr_ab.php";
      } else if (prefijo.toLowerCase() === "ng") {
        endpoint = "get_notas_ng_ab.php";
      } else {
        throw new Error(`Prefijo no soportado: ${prefijo}`);
      }
    }

    const response = await fetch(`${API_BASE_URL}/notas/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ nit }),
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const json = await response.json();

    return json;
  },

  async generateNota(nota, empresa, prefijo) {
    let endpoint = "";

    if (empresa !== "abastecemos") {
      // Empresa Tobar Sánchez
      if (prefijo.toLowerCase() === "np") {
        endpoint = "generate_nota_np_tb.php";
      } else if (prefijo.toLowerCase() === "cr") {
        endpoint = "generate_nota_cr_tb.php";
      } else {
        throw new Error(`Prefijo no soportado: ${prefijo}`);
      }
    } else {
      // Empresa Abastecemos
      if (prefijo.toLowerCase() === "np") {
        endpoint = "generate_nota_np_ab.php";
      } else if (prefijo.toLowerCase() === "ni") {
        endpoint = "generate_nota_ni_ab.php";
      } else if (prefijo.toLowerCase() === "cr") {
        endpoint = "generate_nota_cr_ab.php";
      } else if (prefijo.toLowerCase() === "ng") {
        endpoint = "generate_nota_ng_ab.php";
      } else {
        throw new Error(`Prefijo no soportado: ${prefijo}`);
      }
    }

    const response = await fetch(`${API_BASE_URL}/notas/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ nota }),
    });

    if (!response.ok) {
      throw new Error(`Error generando la nota (${response.status})`);
    }

    const blob = await response.blob();
    return blob;
  },

  async generateRetencion(nit, empresa, tipo) {
    let endpoint = "";

    if (empresa !== "abastecemos") {
    } else {
      // Empresa Abastecemos
      if (tipo.toLowerCase() === "retefuente") {
        endpoint = "generate_retefuente_ab.php";
      } else if (tipo.toLowerCase() === "reteica_yumbo") {
        endpoint = "generate_reteIca_yumbo_ab.php";
      } else if (tipo.toLowerCase() === "reteica_palmira") {
        endpoint = "generate_reteIca_palmira_ab.php";
      } else if (tipo.toLowerCase() === "reteiva") {
        endpoint = "generate_reteIva_ab.php";
      } else {
        throw new Error(`Tipo no soportado: ${tipo}`);
      }
    }

    const response = await fetch(`${API_BASE_URL}/retenciones/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ nit }),
    });

    if (!response.ok) {
      throw new Error(`Error generando la retefuente (${response.status})`);
    }

    const blob = await response.blob();
    return blob;
  },

  async getFechasRetenciones(nit, empresa, tipo) {
    let endpoint = "";

    if (empresa !== "abastecemos") {
    } else {
      // Empresa Abastecemos
      if (tipo.toLowerCase() === "retefuente") {
        endpoint = "get_fecha_retefuente_ab.php";
      } else if (tipo.toLowerCase() === "reteica_yumbo") {
        endpoint = "get_fecha_reteica_yumbo_ab.php";
      } else if (tipo.toLowerCase() === "reteica_palmira") {
        endpoint = "get_fecha_reteica_palmira_ab.php";
      } else if (tipo.toLowerCase() === "reteiva") {
        endpoint = "get_fecha_reteiva_ab.php";
      } else {
        throw new Error(`Prefijo no soportado: ${tipo}`);
      }
    }

    const response = await fetch(`${API_BASE_URL}/retenciones/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("authToken")}`,
      },
      body: JSON.stringify({ nit }),
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const json = await response.json();

    return json;
  },

  async getSolicitudesCodificacionProductos(search, estado, page, nit) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/codificacion_productos/get_solicitudes.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ search, estado, page, nit }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo las solicitudes");
    return json;
  },

  async getSolicitudCodificacionProductos(id, nit) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/codificacion_productos/get_solicitud.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ id, nit }),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(
        json.message || "Error obteniendo los detalles de la solicitud"
      );
    return json;
  },

  async uploadImage(formDataImage) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/codificacion_productos/upload_image.php`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formDataImage,
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error subiendo la imagen");
    return json;
  },

  async uploadFile(formDataFile) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/codificacion_productos/upload_file.php`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: formDataFile,
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error subiendo el archivo");
    return json;
  },

  // En tu archivo de servicios API
  async deleteUploads(files) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/formularios/codificacion_productos/delete_upload.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
          body: JSON.stringify({ files }),
        }
      );

      const result = await response.json();
      return result;
    } catch (error) {
      console.error("Error eliminando archivos:", error);
      return { success: false, error: error.message };
    }
  },

  async createSolicitudCodificacionProductos(dataToSend) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/codificacion_productos/create_solicitud.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify(dataToSend),
      }
    );
    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo las solicitudes");
    return json;
  },

  async getTrazabilidadCodificacionProducto(id) {
    const response = await fetch(
      `${API_BASE_URL}/formularios/codificacion_productos/get_trazabilidad.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({ id }),
      }
    );

    const json = await response.json();
    if (!json.success)
      throw new Error(json.message || "Error obteniendo trazabilidad");
    return json.trazabilidad;
  },

  updateSolicitudCodificacionProductos: async (data) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/formularios/codificacion_productos/update_solicitud.php`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();
      return result;
    } catch (error) {
      throw new Error("Error al actualizar la solicitud: " + error.message);
    }
  },
};
