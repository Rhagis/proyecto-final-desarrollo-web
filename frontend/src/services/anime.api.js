import axios from "axios";

//obtiene los animes de la temporada actual
export const getCurrentSeason = async () => {
    const response = await axios.get(
        "http://localhost:3000/anime/current-season"
    );

    return response.data.data.Page.media;
}