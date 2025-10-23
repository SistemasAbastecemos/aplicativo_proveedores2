import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import PrivateRoute from "./components/Routing/PrivateRoute";
import { NotificationProvider } from "./contexts/NotificationContext";
import LoadingScreen from "./components/UI/LoadingScreen";
import NotificationContainer from "./components/UI/NotificationContainer";
import Layout from "./components/Layout/Layout";

import Login from "./components/Auth/Login";
import Dashboard from "./components/DashBoard/Dashboard";
import User from "./components/Config/User";
import ActualizacionCostos from "./components/Formularios/ActualizacionCostos/ActualizacionCostos";
import CodificacionProductos from "./components/Formularios/CodificacionProductos/CodificacionProductos";
import ComprobantesCE from "./components/Comprobantes/ComprobantesCE";
import NotasNp from "./components/Notas/NotasNp";
import NotasNi from "./components/Notas/NotasNi";
import NotasCr from "./components/Notas/NotasCr";
import NotasNg from "./components/Notas/NotasNg";
import Retefuente from "./components/Retenciones/Retefuente";
import ReteicaYumbo from "./components/Retenciones/ReteicaYumbo";
import ReteicaPalmira from "./components/Retenciones/ReteicaPalmira";
import Reteiva from "./components/Retenciones/Reteiva";

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Verificando sesión..." />;
  }

  return (
    <>
      <NotificationContainer />
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={user ? <Navigate to="/inicio" replace /> : <Login />}
        />

        {/* Rutas protegidas */}
        <Route
          path="/inicio"
          element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/usuario"
          element={
            <PrivateRoute>
              <Layout>
                <User />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/actualizacion_costos"
          element={
            <PrivateRoute>
              <Layout>
                <ActualizacionCostos />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/codificacion_productos"
          element={
            <PrivateRoute>
              <Layout>
                <CodificacionProductos />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/comprobantes_ce"
          element={
            <PrivateRoute>
              <Layout>
                <ComprobantesCE />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/notas_np"
          element={
            <PrivateRoute>
              <Layout>
                <NotasNp />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/notas_ni"
          element={
            <PrivateRoute>
              <Layout>
                <NotasNi />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/notas_cr"
          element={
            <PrivateRoute>
              <Layout>
                <NotasCr />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/notas_ng"
          element={
            <PrivateRoute>
              <Layout>
                <NotasNg />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/retefuente"
          element={
            <PrivateRoute>
              <Layout>
                <Retefuente />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/reteica_yumbo"
          element={
            <PrivateRoute>
              <Layout>
                <ReteicaYumbo />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/reteica_palmira"
          element={
            <PrivateRoute>
              <Layout>
                <ReteicaPalmira />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/reteiva"
          element={
            <PrivateRoute>
              <Layout>
                <Reteiva />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Redirección por defecto */}
        <Route
          path="*"
          element={<Navigate to={user ? "/inicio" : "/login"} replace />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}

export default App;
