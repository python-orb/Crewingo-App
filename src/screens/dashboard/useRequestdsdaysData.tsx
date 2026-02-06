import { useEffect, useState } from "react";
import { useGetTimeOffRequestsDays } from "../../services/LeavesService";

export function useRequestdsdaysData(timeOffRequestIds) {
    const [requestdsdaysData, setRequestdsdaysData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const data = await Promise.all(
                timeOffRequestIds.map(async (id: any) => {
                    const { data: requestdsdays, isLoading, error } = await useGetTimeOffRequestsDays(id);
                    return { id, requestdsdays, isLoading, error };
                })
            );
            setRequestdsdaysData(data);
        };

        fetchData();
    }, [timeOffRequestIds]);

    return requestdsdaysData;
}
