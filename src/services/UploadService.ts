
import { useAuthState } from "../context/AuthContext";
import { useMutation } from "react-query";
import appConfg from "../../config";
const API_URL = appConfg.extra.apiUrl;

export function useUploadDocument() {
    const { authToken } = useAuthState();

    return useMutation((file: any) => {
        // debugger;
        const formData = new FormData();
        formData.append("file0", file);
        const options = {
            method: "POST",
            body: formData,
            headers: {
                Authorization: `Bearer ${authToken.idToken}`,
                Accept: "application/json",
                "Content-Type": "multipart/form-data",
            },
        };
        return fetch(API_URL + "/file/store", options)
            .catch(error => console.log(error))
            .then(response => response?.json());
    });
}
