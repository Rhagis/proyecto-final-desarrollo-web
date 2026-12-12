import { getAnimeList, getAnimeById, getAnimeBanner, getAnimeCurrentSeason, getAnimeCatalog } from '../api/aniListAPI.js';

const obtenerAnimes = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const perPage = Number(req.query.perPage) || 50;
        const sort = req.query.sort || null;
        const genre = req.query.genre || null;
        const search = req.query.search || null;
        const animeList = await getAnimeList(page, perPage, sort, genre, search);
        if (!animeList) {
           
            return res.status(404).json({ error: 'No anime list found' });
        }
        res.status(200).json(animeList);
    } catch (error) {
        console.error('Error fetching anime list:', error);
        res.status(500).json({ error: 'An error occurred while fetching the anime list.' });
    }
    
    
};

const obtenerAnimeBanner = async (req, res) => {
    try {
        const banner = await getAnimeBanner();
        if (!banner) {
            return res.status(404).json({ error: 'No anime banner found' });
        }
        res.status(200).json(banner);
    } catch (error) {
        console.error('Error fetching anime banner:', error);
        res.status(500).json({ error: 'An error occurred while fetching the anime banner.' });
    }
};

const obtenerAnimePorId = async (req, res) => {
    const { id } = req.params;
    try {
        const anime = await getAnimeById(Number(id));
        if (!anime) {
            console.error(`No anime found with ID: ${id}`);
            return res.status(404).json({ error: 'Anime not found' });
        }
        res.status(200).json(anime);
    }
    catch (error) {
        console.error(`Error fetching anime with ID ${id}:`, error);
        res.status(500).json({ error: 'An error occurred while fetching the anime.' });
    }
};

const obtenerAnimeTemporadaActual = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const perPage = Number(req.query.perPage) || 50;
        const animeCurrentSeason = await getAnimeCurrentSeason(page, perPage);
        if (!animeCurrentSeason) {
            return res.status(404).json({ error: 'No anime found for the current season' });
        }
        res.status(200).json(animeCurrentSeason);
    } catch (error) {
        console.error('Error fetching anime for the current season:', error);
        res.status(500).json({ error: 'An error occurred while fetching the anime for the current season.' });
    }
};

const obtenerAnimeCatalogo = async (req, res) => {
    try {
        const catalog = await getAnimeCatalog();
        if (!catalog) {
            return res.status(404).json({ error: 'No anime catalog found' });
        }
        res.status(200).json(catalog);
    } catch (error) {
        console.error('Error fetching anime catalog:', error);
        res.status(500).json({ error: 'An error occurred while fetching the anime catalog.' });
    }
};

export { obtenerAnimes, obtenerAnimePorId, obtenerAnimeBanner, obtenerAnimeTemporadaActual, obtenerAnimeCatalogo };