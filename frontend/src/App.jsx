import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import MenuGeneral from "./components/layout/MenuGeneral";
import Modal from "./components/layout/Modal";
import LoginForm from "./components/auth/LoginForm";
import RegisterForm from "./components/auth/RegisterForm";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Registro from "./pages/Register";
import AnimeDetail from "./pages/AnimeDetail";
import MangaDetail from "./pages/MangaDetail";
import BrowseAnime from "./pages/BrowseAnime";
import CurrentSeasonAnime from "./pages/CurrentSeasonAnime";
import BrowseManga from "./pages/BrowseManga";
import CategoryResults from "./pages/CategoryResults";
import Viendo from "./pages/Listas/Viendo";
import ParaVer from "./pages/Listas/ParaVer";
import Completas from "./pages/Listas/Completas";
import Abandonadas from "./pages/Listas/Abandonadas";
import { getCurrentUser, logout } from "./services/auth.api";
import { useNavigate } from "react-router-dom";

function App() {
  const [modalType, setModalType] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (active && error.status !== 401) {
          setAuthError("No se pudo verificar la sesión con el servidor.");
          console.error("Error al verificar la sesión:", error);
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const openModal = (type) => {
    setAuthNotice("");
    setModalType(type);
  };
  const closeModal = () => {
    setAuthNotice("");
    setModalType(null);
  };

  const handleLoginSuccess = (currentUser) => {
    setUser(currentUser);
    setAuthError("");
    closeModal();
  };

  const handleRegisterSuccess = () => {
    setAuthNotice("Cuenta creada. Inicia sesión con tu nombre de usuario.");
    setModalType("login");
  };

  const handleLogout = async () => {
    setAuthError("");
    try {
      await logout();
      setUser(null);
      navigate("/");
    } catch (error) {
      setAuthError(error.message || "No se pudo cerrar sesión.");
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <div className="pageShell">
      <Navbar
        user={user ? { name: user.username } : null}
        authLoading={authLoading}
        onOpenLogin={() => openModal("login")}
        onOpenRegister={() => openModal("register")}
        onLogout={handleLogout}
      />
      {authError && <p role="alert">{authError}</p>}

      <div className="app">
        <MenuGeneral isLoggedIn={Boolean(user)} />

        <div className="mainContent">
          <main className="main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/busqueda"
                element={
                  <div className="section">
                    <h1>Busqueda</h1>
                    <p>Página de búsqueda.</p>
                  </div>
                }
              />
              <Route path="/anime" element={<BrowseAnime />} />
              <Route
                path="/anime/temporada-actual"
                element={<CurrentSeasonAnime />}
              />
              <Route
                path="/anime/categoria/:categoria"
                element={<CategoryResults tipoContenido="anime" />}
              />
              <Route path="/anime/:id" element={<AnimeDetail />} />
              <Route path="/manga" element={<BrowseManga />} />
              <Route
                path="/manga/categoria/:categoria"
                element={<CategoryResults tipoContenido="manga" />}
              />
              <Route path="/manga/:id" element={<MangaDetail />} />
              <Route
                path="/login"
                element={<Login onSuccess={handleLoginSuccess} />}
              />
              <Route path="/registro" element={<Registro />} />
              <Route path="/listas/viendo" element={<Viendo />} />
              <Route path="/listas/para-ver" element={<ParaVer />} />
              <Route path="/listas/completas" element={<Completas />} />
              <Route path="/listas/abandonadas" element={<Abandonadas />} />
            </Routes>
          </main>
        </div>
      </div>

      <Modal isOpen={modalType !== null} onClose={closeModal}>
        {modalType === "login" ? (
          <LoginForm
            compact
            notice={authNotice}
            onSuccess={handleLoginSuccess}
          />
        ) : null}
        {modalType === "register" ? (
          <RegisterForm compact onSuccess={handleRegisterSuccess} />
        ) : null}
      </Modal>
    </div>
  );
}

export default App;
