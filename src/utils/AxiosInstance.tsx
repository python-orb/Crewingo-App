import axios from "axios";
import { useAuthState } from "../context/AuthContext";

export default function useAxios() {
    const axiosApiInstance = axios.create();
    const { authToken, logout } = useAuthState();
    axiosApiInstance.interceptors.request.use(
        async config => {
            // eslint-disable-next-line no-param-reassign
            config.headers = {
                Authorization: `Bearer ${authToken.idToken}`,
                Accept: "application/json",
                "Content-Type": "application/json",
            };
            return config;
        },
        error => {
            Promise.reject(error);
        }
    );

    axiosApiInstance.interceptors.response.use(
        response => response,
        async error => {
            const originalRequest = error.config;
            if (error?.response?.status === 401 && !originalRequest._retry) {
                logout();
            }
            return Promise.reject(error);
        }
    );

    return { axiosApiInstance };
}
