import { useQuery } from "react-query";
import useAxios from "../utils/AxiosInstance";
import appConfg from "../../config";

const API_URL = appConfg.extra.apiUrl + "/attendance/";

export function useGetAttendance(employeeId: string | null, month: string, year: string) {
    const { axiosApiInstance } = useAxios();
    axiosApiInstance.get(API_URL + "employee/" + employeeId + "/" + year + "/" + month).then(response => {
        return response?.data;
    });
}
export function useGetRequests() {
    const { axiosApiInstance } = useAxios();
    return useQuery(["employees-permissions"], () =>
        axiosApiInstance.get(API_URL + "/attendance/permission").then(response => {
            return response?.data;
        })
    );
}
