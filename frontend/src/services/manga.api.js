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

//obtengo mangas mejor puntuados
export const getMangasMejorPuntuados = async () => {
    try {
        const response = await axios.get(
            "http://localhost:3000/mangas/mejor-puntuados",
            {
                params: {
                    page: 1,
                    perPage: 5,
                }
            }
        );

        return response.data.data.Page.media;

    } catch (error) {
        console.error("Error al obtener los mangas mejor puntuados.", error);
        throw error;
    }
};

export const getMangaByGenre = async (genre) => {
    const response = await axios.get(
        "http://localhost:3000/mangas",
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
};

export const getMangaPage = async ({
    page = 1,
    perPage = 25,
    sort = "POPULARITY_DESC",
    status,
    genre,
    search
} = {}) => {
    const response = await axios.get(
        "http://localhost:3000/mangas",
        {
            params: { page, perPage, sort, status, genre, search }
        }
    );
    const mangaPage = response.data?.data?.Page;

    if (
        !Array.isArray(mangaPage?.media) ||
        typeof mangaPage.pageInfo?.hasNextPage !== "boolean"
    ) {
        throw new Error("La respuesta de manga no contiene información de paginación.");
    }

    return {
        items: mangaPage.media,
        hasNextPage: mangaPage.pageInfo.hasNextPage,
    };
};

export const getMangaCatalog = async () => {
    const response = await axios.get("http://localhost:3000/mangas/catalog");
    return response.data;
};