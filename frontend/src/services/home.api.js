import axios from "axios";

export const getHomeCatalog = async () => {
    const response = await axios.get(
        "/api/home"
    );

    return response.data;
};