//obtener datos de la api de anilist para obtener los animes de la api de anilist
import axios from "axios";

const BASE_URL = "https://graphql.anilist.co";
const EXCLUDED_GENRES = [
    "Hentai",
    "Ecchi",
    "Erotic",
    "Erotica",
    "Erotico",
    "Eroticos"
];

const getNextSeason = () => {
            const fecha = new Date();
            const mes = fecha.getMonth() + 1;
            const año = fecha.getFullYear();

            // AniList:
            // WINTER = enero-marzo
            // SPRING = abril-junio
            // SUMMER = julio-septiembre
            // FALL = octubre-diciembre

            if (mes >= 1 && mes <= 3) {
                return {
                    season: 'SPRING',
                    year: año
                };
            }

            if (mes >= 4 && mes <= 6) {
                return {
                    season: 'SUMMER',
                    year: año
                };
            }

            if (mes >= 7 && mes <= 9) {
                return {
                    season: 'FALL',
                    year: año
                };
            }

            // Si estamos en octubre, noviembre o diciembre,
            // la próxima temporada es invierno del año siguiente.
            return {
                season: 'WINTER',
                year: año + 1
            };
        };

const currentSeason = () => {
    const fecha = new Date();
    const mes = fecha.getMonth() + 1;
    const año = fecha.getFullYear();

    if (mes >= 1 && mes <= 3) {
        return {
            season: 'WINTER',
            year: año
        };
    }

    if (mes >= 4 && mes <= 6) {
        return {
            season: 'SPRING',
            year: año
        };
    }

    if (mes >= 7 && mes <= 9) {
        return {
            season: 'SUMMER',
            year: año
        };
    }

    return {
        season: 'FALL',
        year: año
    };
};

const getAnimeList = async (page = 1, perPage = 10, sort = null, genre = null) => {
try {
    const query = `
    query ($page: Int, $perPage: Int, $sort: [MediaSort], $genre: String, $excludedGenres: [String]) {
        Page(page: $page, perPage: $perPage) {
            pageInfo {
                hasNextPage
            }
            media(type: ANIME, sort: $sort, genre: $genre, genre_not_in: $excludedGenres) {
                id
                title {
                    romaji
                    english
                    native
                }
                coverImage {
                    large
                }
                genres
                averageScore
                popularity
          }
        }
    }
    `;

    const variables = {
        page: Number(page),
        perPage: Number(perPage),
        sort: sort ? [sort] : null,
        genre,
        excludedGenres: EXCLUDED_GENRES
    };

    const response = await axios.post(BASE_URL, {
        query,
        variables
    });
    return response.data;
}
catch(error){
    console.error('Error fetching anime list:', error);
    throw error;
}
};

const getAnimeBanner = async (page = 1, perPage = 5) => {
    const { season, year } = getNextSeason();
    try {
        const query = `
        query ($page: Int, $perPage: Int,$season:MediaSeason, $seasonYear: Int, $excludedGenres: [String]) {
            Page(page: $page, perPage: $perPage) {
                media(type: ANIME
                        sort: POPULARITY_DESC
                        season: $season
                        seasonYear: $seasonYear
                        genre_not_in: $excludedGenres
                        ) {
                    id
                    title {
                        romaji
                        english
                        native
                    }
                    bannerImage
                    coverImage {
                        large
                    }
                    genres
                    description
                    season
                    seasonYear
                }
            }
        }
        `;

        
        const variables = {
            page: Number(page),
            perPage: Number(perPage),
            season,
            seasonYear: year,
            excludedGenres: EXCLUDED_GENRES
        };

        const response = await axios.post(BASE_URL, {
            query,
            variables
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching anime banner:', error);
        throw error;
    }
};

const getAnimeCurrentSeason = async (page = 1, perPage = 50) => {
    const { season, year } = currentSeason();
    try {
        const query = `
        query ($page: Int, $perPage: Int,$season:MediaSeason, $seasonYear: Int, $excludedGenres: [String]) {
            Page(page: $page, perPage: $perPage) {
                media(type: ANIME
                        sort: POPULARITY_DESC
                        season: $season
                        seasonYear: $seasonYear
                        genre_not_in: $excludedGenres
                        ) {
                    id
                    title {
                        romaji
                        english
                        native
                    }
                    coverImage {
                        large
                    }
                    season
                    seasonYear
                    popularity
                    averageScore
                }
            }
        }
        `;

        const variables = {
            page: Number(page),
            perPage: Number(perPage),
            season,
            seasonYear: year,
            excludedGenres: EXCLUDED_GENRES
        };

        const response = await axios.post(BASE_URL, {
            query,
            variables
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching anime current season:', error);
        throw error;
    }
};

const getAnimeById = async (id) => {
    try {
        const query = `
        query ($id: Int) {
            Media(id: $id, type: ANIME) {
                id
                title {
                    romaji
                    english
                    native
                }
                description
                coverImage {
                    large
                }
                genres
                averageScore
                episodes
                status
                bannerImage
                popularity
                startDate {
                    year
                    month
                    day
                }
                endDate {
                    year
                    month
                    day
                }
                relations {
                    edges {
                        node {
                            id
                            title {
                                romaji
                                english
                                native
                            }
                            coverImage {
                                large
                            }
                        }
                    }
                }
                staff {
                    edges {
                        node {
                            name {
                                full
                            }
                        }
                    }
                }
                characters {
                    edges {
                        node {
                            name {
                                full
                            }
                        }
                    }
                }
            }
        }
        `;
        const variables = { id };
        const response = await axios.post(BASE_URL, {
            query,
            variables
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching anime by ID:', error);
        throw error;
    }
};
const getMangaList = async (page = 1, perPage = 10, sort = "SCORE_DESC", status = null, genre = null) => {
    try {
        const statusVariable = status ? ", $status: MediaStatus" : "";
        const statusFilter = status ? "status: $status" : "";
        const query = `
        query ($page: Int, $perPage: Int, $sort: [MediaSort], $excludedGenres: [String], $genre: String${statusVariable}) {
            Page(page: $page, perPage: $perPage) {
                pageInfo {
                    hasNextPage
                }
                media(
                    type: MANGA
                    sort: $sort
                    ${statusFilter}
                    genre_not_in: $excludedGenres
                    genre: $genre
                    isAdult: false
                ) {
                    id
                    title {
                        romaji
                        english
                        native
                    }
                    coverImage {
                        large
                    }
                    genres
                    averageScore
                    popularity
                    status
                }
            }
        }
        `;

        const variables = {
            page: Number(page),
            perPage: Number(perPage),
            sort: [sort],
            excludedGenres: EXCLUDED_GENRES,
            genre
        };
        if (status) {
            variables.status = status;
        }
               
        const response = await axios.post(BASE_URL, {
            query,
            variables
        });
 
        return response.data;
    }
    catch(error){
        console.error('Error al obtener la lista de mangas:', error);
        throw error;
    }
    
};

const getMangaById = async (id) => {
    try {
        const query = `
        query ($id: Int) {
            Media(id: $id, type: MANGA) {
                id
                title {
                    romaji
                    english
                    native
                }
                description
                coverImage {
                    large
                }
                genres
                averageScore
                chapters
                volumes
                status
                bannerImage
                popularity
                startDate {
                    year
                    month
                    day
                }
                endDate {
                    year
                    month
                    day
                }
                relations {
                    edges {
                        node {
                            id
                            title {
                                romaji
                                english
                                native
                            }
                            coverImage {
                                large
                            }
                        }
                    }
                }
                staff {
                    edges {
                        node {
                            name {
                                full
                            }
                        }
                    }
                }
                characters {
                    edges {
                        node {
                            name {
                                full
                            }
                        }
                    }
                }
            }
        }
        `;
        const variables = { id };
        const response = await axios.post(BASE_URL, {
            query,
            variables
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching manga by ID:', error);
        throw error;
    }
};


// Obtiene los mangas mejor puntuados directamente desde AniList
const getTopMangaList = async (page = 1, perPage = 5) => {
    try {
        const query = `
        query ($page: Int, $perPage: Int, $excludedGenres: [String]) {
            Page(page: $page, perPage: $perPage) {
                media(
                    type: MANGA
                    sort: SCORE_DESC
                    genre_not_in: $excludedGenres
                    isAdult: false
                ) {
                    id
                    title {
                        romaji
                        english
                        native
                    }
                    coverImage {
                        large
                    }
                    genres
                    averageScore
                    popularity
                    status
                }
            }
        }
        `;

        const variables = {
            page: Number(page),
            perPage: Number(perPage),
            excludedGenres: EXCLUDED_GENRES
        };

        const response = await axios.post(BASE_URL, {
            query,
            variables
        });

        return response.data;
    } catch (error) {
        console.error("Error al obtener los mangas mejor puntuados:", error);
        throw error;
    }
};

const getAnimeCatalog = async () => {
    try {
        const { season, year } = currentSeason();
        const query = `
            query ($season: MediaSeason, $year: Int, $excludedGenres: [String]) {
                fantasy: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Fantasy"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }

                action: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Action"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                sciFi: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Sci-Fi"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                mystery: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Mystery"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                drama: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Drama"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                sports: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Sports"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                currentSeason: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        season: $season
                        seasonYear: $year
                        sort: POPULARITY_DESC
                        genre_not_in: $excludedGenres
                    ) {
                        ...AnimeCard
                    }
                }
                

                topRated: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        sort: SCORE_DESC
                        genre_not_in: $excludedGenres
                    ) {
                        ...AnimeCard
                    }
                }
                trending: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        sort: TRENDING_DESC
                        genre_not_in: $excludedGenres
                    ) {
                        ...AnimeCard
                    }
                }
                
                romance: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Romance"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                comedy: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Comedy"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                horror: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Horror"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                adventure: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Adventure"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                sliceOfLife: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Slice of Life"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
                thriller: Page(page: 1, perPage: 5) {
                    media(
                        type: ANIME
                        genre: "Thriller"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                    ) {
                        ...AnimeCard
                    }
                }
            }

            fragment AnimeCard on Media {
                id
                title {
                    romaji,
                    english
                }
                coverImage {
                    large
                }
                averageScore
                genres
                episodes
            }
        `;

        const variables = {
            season,
            year,
            excludedGenres: EXCLUDED_GENRES
        };
        const response = await axios.post(BASE_URL, {
            query,
            variables
        });

        const aliasMap = {
    currentSeason: "season",
    topRated: "mejor-puntuados",
    sciFi: "sci-fi",
    sliceOfLife: "slice-of-life"
};

return Object.fromEntries(
    Object.entries(response.data.data).map(([key, value]) => [
        aliasMap[key] ?? key,
        value.media
    ])
);

    } catch (error) {
        console.error("Error fetching anime catalog:", error);
        throw error;
    }
};

const getMangaCatalog = async () => {
    try {
        const query = `
            query ($excludedGenres: [String]) {
                fantasy: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Fantasy"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                        isAdult: false
                    ) {
                        ...MangaCard
                    }
                }

                action: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Action"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                        isAdult: false
                    ) {
                        ...MangaCard
                    }
                }
                sciFi: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Sci-Fi"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                        isAdult: false
                    ) {
                        ...MangaCard
                    }
                }
                mystery: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Mystery"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                        isAdult: false
                    ) {
                        ...MangaCard
                    }
                }
                drama: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Drama"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                        isAdult: false
                    ) {
                        ...MangaCard
                    }
                }
                sports: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Sports"
                        genre_not_in: $excludedGenres
                        sort: POPULARITY_DESC
                        isAdult: false
                    ) {
                        ...MangaCard
                    }
                }

                topRated: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        sort: SCORE_DESC
                        genre_not_in: $excludedGenres
                    ) {
                        ...MangaCard
                    }
                }
                trending: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        sort: TRENDING_DESC
                        genre_not_in: $excludedGenres
                    ) {
                        ...MangaCard
                    }
                }
                releasing: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        sort: POPULARITY_DESC
                        genre_not_in: $excludedGenres
                    ) {
                        ...MangaCard
                    }
                }
                romance: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Romance"
                        genre_not_in: $excludedGenres
                        isAdult: false
                        sort: POPULARITY_DESC
                    ) {
                        ...MangaCard
                    }
                }
                comedy: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Comedy"
                        genre_not_in: $excludedGenres
                        isAdult: false
                        sort: POPULARITY_DESC
                    ) {
                        ...MangaCard
                    }
                }
                horror: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Horror"
                        genre_not_in: $excludedGenres
                        isAdult: false
                        sort: POPULARITY_DESC
                    ) {
                        ...MangaCard
                    }
                }
                adventure: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Adventure"
                        genre_not_in: $excludedGenres
                        isAdult: false
                        sort: POPULARITY_DESC
                    ) {
                        ...MangaCard
                    }
                }
                sliceOfLife: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Slice of Life"
                        genre_not_in: $excludedGenres
                        isAdult: false
                        sort: POPULARITY_DESC
                    ) {
                        ...MangaCard
                    }
                }
                thriller: Page(page: 1, perPage: 5) {
                    media(
                        type: MANGA
                        genre: "Thriller"
                        genre_not_in: $excludedGenres
                        isAdult: false
                        sort: POPULARITY_DESC
                    ) {
                        ...MangaCard
                    }
                }
            }

            fragment MangaCard on Media {
                id
                title {
                    romaji
                    english
                }
                coverImage {
                    large
                }
                averageScore
                genres
                chapters
                volumes
            }
        `;

        const variables = {
            excludedGenres: EXCLUDED_GENRES
        };
        const response = await axios.post(BASE_URL, {
            query,
            variables
        });

        const aliasMap = {
    topRated: "mejor-puntuados",
    sciFi: "sci-fi",
    sliceOfLife: "slice-of-life",
    releasing: "en-publicacion"
};

return Object.fromEntries(
    Object.entries(response.data.data).map(([key, value]) => [
        aliasMap[key] ?? key,
        value.media
    ])
);

    } catch (error) {
        console.error("Error fetching manga catalog:", error);
        throw error;
    }
};


export { getAnimeList, getAnimeBanner, getAnimeCurrentSeason, getMangaList, getAnimeById, getMangaById, getTopMangaList, getAnimeCatalog, getMangaCatalog };