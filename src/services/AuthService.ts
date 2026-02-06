import axios from "axios";
import appConfg from "../../config";

const API_URL = appConfg.extra.apiUrl + "/authenticate";

export function login(username: string, password: string) {
    const body = {
        username,
        password,
        rememberMe: true,
    };
    return axios.post(API_URL, body);
}
