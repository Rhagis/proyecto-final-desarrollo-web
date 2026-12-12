const animeGenres = [
  { genre: "Fantasy", slug: "fantasy", title: "Animes de Fantasía" },
  { genre: "Action", slug: "action", title: "Animes de Acción" },
  { genre: "Comedy", slug: "comedy", title: "Animes de Comedia" },
  { genre: "Sci-Fi", slug: "sci-fi", title: "Animes de Sci-Fi" },
  { genre: "Drama", slug: "drama", title: "Animes de Drama" },
  { genre: "Adventure", slug: "adventure", title: "Animes de Aventura" },
  { genre: "Mystery", slug: "mystery", title: "Animes de Misterio" },
  { genre: "Sports", slug: "sports", title: "Animes de Deportes" },
  { genre: "Romance", slug: "romance", title: "Animes de Romance" },
  {
    genre: "Slice of Life",
    slug: "slice-of-life",
    title: "Animes de Slice of Life",
  },
];

const mangaGenres = [
  { genre: "Fantasy", slug: "fantasy", title: "Mangas de Fantasía" },
  { genre: "Action", slug: "action", title: "Mangas de Acción" },
  { genre: "Comedy", slug: "comedy", title: "Mangas de Comedia" },
  { genre: "Sci-Fi", slug: "sci-fi", title: "Mangas de Sci-Fi" },
  { genre: "Drama", slug: "drama", title: "Mangas de Drama" },
  { genre: "Adventure", slug: "adventure", title: "Mangas de Aventura" },
  { genre: "Mystery", slug: "mystery", title: "Mangas de Misterio" },
  { genre: "Sports", slug: "sports", title: "Mangas de Deportes" },
  { genre: "Romance", slug: "romance", title: "Mangas de Romance" },
  {
    genre: "Slice of Life",
    slug: "slice-of-life",
    title: "Mangas de Slice of Life",
  },
];

export const animeCategories = [
  {
    slug: "mejor-puntuados",
    title: "Animes mejor puntuados",
    sort: "SCORE_DESC",
  },
  ...animeGenres,
];

export const mangaCategories = [
  {
    slug: "en-publicacion",
    title: "Mangas actualmente en publicación",
    sort: "POPULARITY_DESC",
    status: "RELEASING",
  },
  {
    slug: "mejor-puntuados",
    title: "Mangas mejor puntuados",
    sort: "SCORE_DESC",
  },
  ...mangaGenres,
];
