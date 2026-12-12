//recibo un texto que pueda contener etiquetas HTML y las quito
export function limpiarHTML(texto) {
    //si no hay texto devuelvo una cadena vacio
    if (!texto) return "";

    //reemplazo lo saltos HTML por saltos de linea
    return texto
        .replace(/(<br\s*\/?>\s*)+/gi, "\n")

        //elimino otras etiquetas
        .replace(/<[^>]*>/g, "")

        //elimino espacios innecesarios al principio y final
        .trim();
}