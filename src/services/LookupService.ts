import { useQuery } from "react-query";
import useAxios from "../utils/AxiosInstance";
import appConfg from "../../config";

const API_URL = appConfg.extra.apiUrl;

export function useGetLookup(name) {
    const { axiosApiInstance } = useAxios();
    return useQuery(["Lookup" + name], () =>
        axiosApiInstance.get(API_URL + name).then(response => {
            return response?.data;
        })
    );
}
