import { añadirAnimeALista, obtenerListaUsuario, eliminarAnimeDeLista, editar_lista_episodios } from "../controllers/animeList.controller.js";
import express from "express";
import { validarToken } from "../middleware/validate.middleware.js";

const router = express.Router();

router.get('/lista', validarToken, obtenerListaUsuario);
router.post('/add', validarToken, añadirAnimeALista);
router.delete('/remove', validarToken, eliminarAnimeDeLista);
router.put('/edit/episodes', validarToken, editar_lista_episodios);

export default router;