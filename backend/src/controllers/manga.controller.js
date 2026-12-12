
import { getMangaList, getMangaById, getTopMangaList, getMangaCatalog } from '../api/aniListAPI.js';
const obtenerMangaCatalogo = async (req, res) => {
    try {
        const catalog = await getMangaCatalog();
        if (!catalog) {
            return res.status(404).json({ message: 'No manga catalog found' });
        }
        res.status(200).json(catalog);
    } catch (error) {
        console.error('Error fetching manga catalog:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
const obtenerMangas = async (req, res) => {
    const page = Number(req.query.page) || 1;
    const perPage = Number(req.query.perPage) || 50;

    //recibo los filtros adicionales
    const sort = req.query.sort || "SCORE_DESC";
    const status = req.query.status || null;
    const genre = req.query.genre || null;
    const search = req.query.search || null;

    try {
        const mangas = await getMangaList(page, perPage, sort, status, genre, search);
        res.status(200).json(mangas);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
        console.error('Error obteniendo mangas:', error);
    }
};


const obtenerMangasMejorPuntuados = async (req, res) => {
    const page = Number(req.query.page) || 1;
    const perPage = Number(req.query.perPage) || 5;

    try {
        const mangas = await getTopMangaList(page, perPage);
        res.status(200).json(mangas);
    } catch (error) {
        console.error("Error obteniendo los mangas mejor puntuados:", error);
        res.status(500).json({ message: "Server error" });
    }
};


const obtenerMangaPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const manga = await getMangaById(Number(id));
        if (!manga) {
            return res.status(404).json({ message: 'Manga not found' });
        }
        res.status(200).json(manga);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
        console.error(`Error fetching manga with ID ${id}:`, error);
    }
};

export { obtenerMangas, obtenerMangaPorId, obtenerMangasMejorPuntuados, obtenerMangaCatalogo };