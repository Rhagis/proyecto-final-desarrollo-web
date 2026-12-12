import axios from "axios";

export const getHomeCatalog = async () => {
    const response = await axios.get(
        "http://localhost:3000/home"
    );

    return response.data;
};