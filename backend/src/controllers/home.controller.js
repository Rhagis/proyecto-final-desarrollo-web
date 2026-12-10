import { getHomeCatalog } from "../api/aniListAPI.js";

const getHome = async (req, res) => {
    try {
        const catalog = await getHomeCatalog();
        res.json(catalog);
    } catch (error) {
        console.error("Error fetching home catalog:", error);
        res.status(500).json({ error: "Error fetching home catalog" });
    }
};
export { getHome };