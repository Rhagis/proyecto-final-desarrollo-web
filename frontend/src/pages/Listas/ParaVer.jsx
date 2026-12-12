import TablasListas from "../../components/TablasListas/TablasListas";

function ParaVer() {
    return (
        <TablasListas 
            titulo="Para ver"
            listaActual={{
                anime: "planToWatch",
                manga: "planToRead",
            }}
        />
        );
}

export default ParaVer;