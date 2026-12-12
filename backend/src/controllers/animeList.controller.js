import { AnimeList } from '../models/animeListEntry.model.js';

const listasPermitidas = [
  'completado',
  'enProgreso',
  'planToWatch',
  'dropped'
]

const añadirAnimeALista = async (req, res) => {
    if(!listasPermitidas.includes(req.body.lista)) {
        return res.status(400).json({ error: 'Invalid list name provided.' });
    }
    const {animeId, animeTitle, animeCoverImage, lista} = req.body;
    let { episodes } = req.body; 
    const { userId } = req.user;
    if(animeId < 1) {
        return res.status(400).json({ error: 'Invalid anime ID provided.' });
    }
    if(!userId || !animeId || !animeTitle || !animeCoverImage || !lista) {
        return res.status(400).json({ error: 'All fields are required.' });
    }
    if (lista !== 'completado' && lista !== 'enProgreso' && lista !== 'planToWatch' && lista !== 'dropped') {
            return res.status(400).json({ error: 'Invalid list name provided.' });
        }
    //lista deberia esperar un string para determinar si el anime esta completado, en proceso, plan to watch o dropped
    try{
        const userList = await AnimeList.findOne({ userId });
        
        if (!userList) {
            const newUserList = new AnimeList({
                userId,
                animeCompletado: lista === 'completado' ? [{ animeid: Number(animeId), animeTitle, animeCoverImage, episodes: episodes ?? 0 }] : [],//?? quiere deicr que solo usamos 0 cuando episodes se null o undefined
                animeEnProgreso: lista === 'enProgreso' ? [{ animeid: Number(animeId), animeTitle, animeCoverImage, episodes: episodes ?? 0 }] : [],
                animePlanToWatch: lista === 'planToWatch' ? [{ animeid: Number(animeId), animeTitle, animeCoverImage, episodes: episodes ?? 0 }] : [],
                animeDropped: lista === 'dropped' ? [{ animeid: Number(animeId), animeTitle, animeCoverImage, episodes: episodes ?? 0 }] : []
            });
            await newUserList.save();
            return res.status(201).json({ message: 'Anime agregado a la lista exitosamente.' });
        }
        //verificar que el anime no exista en alguna lista antes de agregarlo
        if (userList.animeCompletado.some(anime => anime.animeid === Number(animeId)) ||
            userList.animeEnProgreso.some(anime => anime.animeid === Number(animeId)) ||
            userList.animePlanToWatch.some(anime => anime.animeid === Number(animeId)) ||
            userList.animeDropped.some(anime => anime.animeid === Number(animeId))) {
            //si esta en alguna lista, lo elimina de esa lista y lo agrega a la nueva lista
            if(userList.animeCompletado.some(anime => anime.animeid === Number(animeId))) {
                userList.animeCompletado = userList.animeCompletado.filter(anime => anime.animeid !== Number(animeId));
            } else if(userList.animeEnProgreso.some(anime => anime.animeid === Number(animeId))) {
                userList.animeEnProgreso = userList.animeEnProgreso.filter(anime => anime.animeid !== Number(animeId));
            } else if(userList.animePlanToWatch.some(anime => anime.animeid === Number(animeId))) {
                userList.animePlanToWatch = userList.animePlanToWatch.filter(anime => anime.animeid !== Number(animeId));
            } else if(userList.animeDropped.some(anime => anime.animeid === Number(animeId))) {
                userList.animeDropped = userList.animeDropped.filter(anime => anime.animeid !== Number(animeId));
            }
        
        }
    
        const listaMap = {
            completado: 'animeCompletado',
            enProgreso: 'animeEnProgreso',
            planToWatch: 'animePlanToWatch',
            dropped: 'animeDropped'
        };
        const listaKey = listaMap[lista];
        if (userList[listaKey].some(anime => anime.animeid === Number(animeId))) {
            return res.status(400).json({ error: 'Anime already exists in the specified list.' });
        }
        userList[listaKey].push({
            animeid: Number(animeId),
            animeTitle,
            animeCoverImage,
            episodes: episodes || 0
        });
        await userList.save();
        return res.status(200).json({ message: 'Anime added to the list successfully.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'An error occurred while adding the anime to the list.' });
    }
};

const editar_lista_episodios = async (req,res) => {
    const {anime_id, episodios} = req.body
    const { userId } = req.user;
    try {
        const userList = await AnimeList.findOne({ userId });
        if (!userList) {
            return res.status(404).json({ error: 'User list not found.' });
        }
        const anime = userList.animeCompletado.find(anime => anime.animeid === Number(anime_id)) ||
                      userList.animeEnProgreso.find(anime => anime.animeid === Number(anime_id)) ||
                      userList.animePlanToWatch.find(anime => anime.animeid === Number(anime_id)) ||
                      userList.animeDropped.find(anime => anime.animeid === Number(anime_id));
        if (!anime) {
            return res.status(404).json({ error: 'Anime not found in any list.' });
        }
        anime.episodes = episodios;
        await userList.save();
        return res.status(200).json({ message: 'Episodes updated successfully.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'An error occurred while updating the episodes.' });
    }
}

const obtenerListaUsuario = async (req, res) => {
    const { userId } = req.user;
    try {
        const userList = await AnimeList.findOne({ userId });
        if (!userList) {
            return res.status(404).json({ error: 'User list not found.' });
        }
        return res.status(200).json(userList);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'An error occurred while retrieving the user list.' });
    }
};

const eliminarAnimeDeLista = async (req, res) => {
    if(!listasPermitidas.includes(req.body.lista)) {
        return res.status(400).json({ error: 'Invalid list name provided.' });
    }
    const { animeId, lista } = req.body;
    const { userId } = req.user;
    //lista deberia esperar un string para determinar si el anime esta completado, en proceso, plan to watch o dropped
    try {
        if(animeId < 1) {
            return res.status(400).json({ error: 'Invalid anime ID provided.' });
        }
        const userList = await AnimeList.findOne({ userId });
        if (!userList) {
            return res.status(404).json({ error: 'User list not found.' });
        }
    
        if (lista === 'completado' && !userList.animeCompletado.some(anime => anime.animeid === Number(animeId))) {
            return res.status(404).json({ error: 'Anime not found in the completed list.' });
        }
        if (lista === 'enProgreso' && !userList.animeEnProgreso.some(anime => anime.animeid === Number(animeId))) {
            return res.status(404).json({ error: 'Anime not found in the in-progress list.' });
        }
        if (lista === 'planToWatch' && !userList.animePlanToWatch.some(anime => anime.animeid === Number(animeId))) {
            return res.status(404).json({ error: 'Anime not found in the plan to watch list.' });
        }
        if (lista === 'dropped' && !userList.animeDropped.some(anime => anime.animeid === Number(animeId))) {
            return res.status(404).json({ error: 'Anime not found in the dropped list.' });
        }
        if (lista === 'completado') {
            userList.animeCompletado = userList.animeCompletado.filter(anime => anime.animeid !== Number(animeId));
        } else if (lista === 'enProgreso') {
            userList.animeEnProgreso = userList.animeEnProgreso.filter(anime => anime.animeid !== Number(animeId));
        } else if (lista === 'planToWatch') {
            userList.animePlanToWatch = userList.animePlanToWatch.filter(anime => anime.animeid !== Number(animeId));
        } else if (lista === 'dropped') {
            userList.animeDropped = userList.animeDropped.filter(anime => anime.animeid !== Number(animeId));
        }
        await userList.save();
        return res.status(200).json({ message: 'Anime removed from the list successfully.' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'An error occurred while removing the anime from the list.' });
    }
};

export { añadirAnimeALista, obtenerListaUsuario, eliminarAnimeDeLista, editar_lista_episodios };