import axios from "axios";

//obtiene los animes de la temporada actual
export const getCurrentSeason = async (page = 1, perPage = 50) => {
    const response = await axios.get(
        "http://localhost:3000/anime/current-season",
        {
            params: { page, perPage }
        }
    );

    return response.data.data.Page.media;
}

export const getAllCurrentSeasonAnime = async () => {
    const perPage = 50;
    const animes = [];
    let page = 1;
    let animesDeLaPagina;

    do {
        animesDeLaPagina = await getCurrentSeason(page, perPage);
        animes.push(...animesDeLaPagina);
        page += 1;
    } while (animesDeLaPagina.length === perPage);

    return animes;
};

export const getTopRatedAnime = async () => {
    const response = await axios.get(
        "http://localhost:3000/anime",
        {
            params: {
                page: 1,
                perPage: 5,
                sort: "SCORE_DESC"
            }
        }
    );

    return response.data.data.Page.media;
}

export const getAnimeByGenre = async (genre) => {
    const response = await axios.get(
        "http://localhost:3000/anime",
        {
            params: {
                page: 1,
                perPage: 5,
                sort: "POPULARITY_DESC",
                genre
            }
        }
    );

    return response.data.data.Page.media;
}