import axios from "axios";

//obtiene los animes de la temporada actual
export const getCurrentSeason = async () => {
    const response = await axios.get(
        "http://localhost:3000/anime/current-season"
    );

    return response.data.data.Page.media;
}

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