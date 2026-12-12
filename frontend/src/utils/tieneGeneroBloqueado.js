const generosBloqueados = new Set([
  "hentai",
  "ecchi",
  "erotic",
  "erotica",
  "erotico",
  "eroticos",
]);

export function tieneGeneroBloqueado(generos) {
  return (
    Array.isArray(generos) &&
    generos.some((genero) => {
      if (typeof genero !== "string") return false;

      const generoNormalizado = genero
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      return generosBloqueados.has(generoNormalizado);
    })
  );
}
