import axios from "axios";
import { useAuthState } from "../context/AuthContext";

export default function useAxiosUpload() {
    const axiosApiInstance = axios.create();
    const { authToken, logout } = useAuthState();
    axiosApiInstance.interceptors.request.use(
        async config => {
            // eslint-disable-next-line no-param-reassign
            config.headers = {
                Authorization: `Bearer ${authToken.idToken}`,
                // Accept: "application/json",
                "Content-Type": "multipart/form-data",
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
            if (
                error?.response?.status === 401 &&
                error?.response?.data?.message === "jwt expired" &&
                !originalRequest._retry
            ) {
                logout();
            }
            return Promise.reject(error);
        }
    );

    return { axiosApiInstance };
}
