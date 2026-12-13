import axios from "axios";

//? змінна з головною частиною посилання на сервер
const BASE_URL = "http://localhost:3001/";

const ENDPOINT_BALISONGS = "balisongs";

const ENDPOINT_USERS = "users";

export async function fetchBaliosngs() {
    const url = `${BASE_URL}${ENDPOINT_BALISONGS}`;

    try {
        const response = await axios.get(`${url}`);
        console.log("🅰️xios==>✅response:", response);

        return response.data;
    } catch (err) {
        console.log("🅰️xios==>❌error-(інша помилка):", err);
        throw err;
    }
}

export async function fetchUsers() {
    const url = `${BASE_URL}${ENDPOINT_USERS}`;

    try {
        const response = await axios.get(`${url}`);
        console.log("🅰️xios==>✅response:", response);

        return response.data;
    } catch (err) {
        console.log("🅰️xios==>❌error-(інша помилка):", err);
        throw err;
    }
}

export async function updateUserSelectedModels(activeUserId, selectedKnifesIndxs) {
    const url = `${BASE_URL}${ENDPOINT_USERS}/${activeUserId}`;

    try {
        const response = await axios.patch(url, { selectedKnifesIndxs });
        console.log("🅰️xios==>✅response-PATCHusers/userId:", response);
        return response.data;
    } catch (err) {
        //! Помилка: Інша помилка
        console.log("🅰️xios==>❌error-PATCHusers/userId(Інша помилка):", err);

        throw err;
    }
}