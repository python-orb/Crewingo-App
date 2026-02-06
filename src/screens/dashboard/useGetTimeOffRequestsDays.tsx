import { useQuery } from "react-query";
import useAxios from "../../utils/AxiosInstance";
import appConfig from "../../../config";

const API_URL = appConfig.extra.apiUrl;

export function useTimeOffRequestDays(timeOffRequestIds: any[]) {
    const { axiosApiInstance } = useAxios();

    const fetchTimeOffRequestDays = async (id: any) => {
        const response = await axiosApiInstance.get(API_URL + "/time-off-requests/calcHalfDays/" + id);
        return response.data;
    };

    return useQuery(["timeOffRequestDays", timeOffRequestIds], async () => {
        if (timeOffRequestIds.length > 0) {
            const requestsData = await Promise.all(
                timeOffRequestIds.map(async id => {
                    return { id, data: await fetchTimeOffRequestDays(id) };
                })
            );
            const dataMap = {};
            requestsData.forEach(({ id, data }) => {
                dataMap[id] = data;
            });
            return dataMap;
        }
        return {};
    });
}
