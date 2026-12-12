import express from "express";
import { obtenerAnimes, obtenerAnimePorId, obtenerAnimeBanner, obtenerAnimeTemporadaActual, obtenerAnimeCatalogo } from "../controllers/anime.controller.js";

const router = express.Router();

router.get("/", obtenerAnimes);
router.get("/banner", obtenerAnimeBanner);
router.get("/current-season", obtenerAnimeTemporadaActual);
router.get("/catalog", obtenerAnimeCatalogo);
router.get("/:id", obtenerAnimePorId);

export default router;