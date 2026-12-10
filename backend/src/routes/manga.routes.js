import express from 'express';
import { obtenerMangas, obtenerMangaPorId, obtenerMangasMejorPuntuados, obtenerMangaCatalogo } from '../controllers/manga.controller.js';


const router = express.Router();

router.get("/", obtenerMangas);
router.get("/mejor-puntuados", obtenerMangasMejorPuntuados);
router.get("/catalog", obtenerMangaCatalogo);
router.get("/:id", obtenerMangaPorId);

export default router;