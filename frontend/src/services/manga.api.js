import axios from "axios";

//obtengo mangas actualemte en publicacion, ordenados por el criiterio que quiera
export const getMangasEnPublicacion = async (sort = "POPULARITY_DESC") => {
    const response = await axios.get(
        "http://localhost:3000/mangas",
        {
            params: {
                status: "RELEASING",
                sort: sort,
                perPage: 5
            }
        }
    );

    return response.data.data.Page.media;
}