const API_URL = "http://localhost:3000"

//funcion comun para peticiones al backend
async function handleResponse(response) {
    //si el servidor da error
    if (!response.ok){
        let mensaje = `Error ${response.status}`;

        try {
            const data = await response.json();
            mensaje = data.error || data.mensaje || mensaje;
        } catch {
            //si la respuesta no tiene json, mantengo el mensaje original
        }

        throw new Error(mensaje);
    }
    return response.json();
}

//obtengo la lista de anime del usuario
export async function getAnimeList() {
    const response = await fetch (`${API_URL}/anime-list/lista`, {
        method: "GET",
        credentials: "include",
    });

    //si el usuario no tiene una lista, devuelve null
    if (response.status === 404) {
        return null;
    }

    return handleResponse(response);
}

//obtener la lista de mangas del usuario
export async function getMangaList() {
    const response = await fetch(`${API_URL}/manga-list/lista`,
        {
            method: "GET",
            credentials: "include",
        }
    );

    if (response.status === 404) {
        return null;
    }

    return handleResponse(response);
}

//cambiar anime de lista
export async function moveAnimeToList(anime, lista) {
    const response = await fetch(`${API_URL}/anime-list/add`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({
            animeId: anime.animeid,
            animeTitle: anime.animeTitle,
            animeCoverImage: anime.animeCoverImage,
            episodes: anime.episodes ?? anime.episodiosVistos ?? 0,
            lista,
        }),
    });

    return handleResponse(response);
}

//actualiozar los episodios vistos de un anime
export async function updateAnimeProgress(anime, episodes) {
    const response = await fetch(`${API_URL}/anime-list/edit/episodes`, {
        method: "PUT",
        credentials: "include",
        headers: {"Content-Type": "application/json",},
        body: JSON.stringify({
            anime_id: anime.animeid,
            episodios: episodes,
        }),
    });

    return handleResponse(response);
}

//eliminar anime de lista
export async function removeAnimeFromList(anime, lista) {
    const response = await fetch(`${API_URL}/anime-list/remove`, {
        method: "DELETE",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            animeId: anime.animeid,
            lista,
        }),
    });

    return handleResponse(response);
}

//cambiar manga de lista
export async function moveMangaToList(manga, lista) {
  const response = await fetch(`${API_URL}/manga-list/add`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mangaId: manga.mangaid,
      mangaTitle: manga.mangaTitle,
      mangaCoverImage: manga.mangaCoverImage,
      episodes: manga.episodes ?? manga.capitulosLeidos ?? 0,
      volumes: manga.volumes ?? manga.volumenesLeidos ?? 0,
      lista,
    }),
  });

  return handleResponse(response);
}

//elimar un manga
export async function removeMangaFromList(manga, lista) {
  const response = await fetch(`${API_URL}/manga-list/remove`, {
    method: "DELETE",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      mangaId: manga.mangaid,
      lista,
    }),
  });

  return handleResponse(response);
}

//actualizo la cantidad de capitulos de un manga
export async function updateMangaEpisodes(manga, episodes) {
    const response = await fetch(`${API_URL}/manga-list/edit/episodes`, {
        method: "PUT",
        credentials: "include",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            mangaId: manga.mangaid,
            episodios: episodes,
        }),
    });

    return handleResponse(response);
}


//actualizo la cantidad de volumenes
export async function updateMangaVolumes(manga, volumes) {
    const response = await fetch(`${API_URL}/manga-list/edit/volumes`, {
        method: "PUT",
        credentials: "include",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            mangaId: manga.mangaid,
            volumes,
        }),
    });

    return handleResponse(response);
}