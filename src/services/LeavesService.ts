import Leaves from "../models/Leaves";
import { AllowanceAvailable, CheckLeave } from "../models/LeavesInfo";
import {
    CreateLeave,
    CreateLeaveWithFile,
    TimeOffRequest,
    TimeOffRequestApprover,
    TimeOffStatus,
    UpcomingLeave,
} from "../models/UpcomingLeave";
import { useMutation, useQuery } from "react-query";
import useAxios from "../utils/AxiosInstance";
import appConfg from "../../config";

const API_URL = appConfg.extra.apiUrl;

export function useRemainingLeaves(employeeID: string | null) {
    const { axiosApiInstance } = useAxios();
    return useQuery(
        ["remaining-leaves" + employeeID],
        (): Promise<Leaves> =>
            axiosApiInstance.get(API_URL + "/allowances/card-info?forEmployeeId=" + employeeID).then(response => {
                return response?.data;
            }),
        {
            enabled: !!employeeID,
        }
    );
}

export function useUpcomingLeaves(month: number, year: number) {
    const { axiosApiInstance } = useAxios();
    return useQuery(
        ["remaining-leaves"],
        (): Promise<UpcomingLeave[]> =>
            axiosApiInstance.get(API_URL + "/calendar/getUpcoming/" + month + "/" + year).then(response => {
                return response?.data;
            })
    );
}

export function useUpcomingTimeOffRequests() {
    const { axiosApiInstance } = useAxios();
    return useQuery(
        ["time-off-requests"],
        (): Promise<TimeOffRequest[]> =>
            axiosApiInstance.get(API_URL + "/time-off-requests").then(response => {
                return response?.data;
            })
    );
}
export function useGetTimeOffRequestsDays(Id: any) {
    const { axiosApiInstance } = useAxios();
    return useQuery(["calcHalfDays" + Id], () =>
        axiosApiInstance.get(API_URL + "/time-off-requests/calcHalfDays/" + Id).then(response => {
            return response?.data;
        })
    );
}
export function useUpcomingTimeOffRequestsApprover() {
    const { axiosApiInstance } = useAxios();
    return useQuery(
        ["time-off-requests-approver"],
        (): Promise<TimeOffRequestApprover[]> =>
            axiosApiInstance.get(API_URL + "/time-off-requests-as-approver").then(response => {
                return response?.data;
            })
    );
}

export function useCheckForType(type: string | null, id: string | null) {
    const { axiosApiInstance } = useAxios();
    return useQuery(
        ["check-type" + type, type],
        (): Promise<AllowanceAvailable> =>
            axiosApiInstance.get(API_URL + "/allowances/available/" + type + "?forEmployeeId=" + id).then(response => {
                return response?.data;
            }),
        {
            enabled: !!type,
        }
    );
}

function getMonthHelper(s: number): string {
    let num = s + 1;
    if (num > 9) {
        return num.toString();
    } else {
        return "0" + num;
    }
}

function getDayHelper(s: number): string {
    let num = s;
    if (num > 9) {
        return num.toString();
    } else {
        return "0" + num;
    }
}

function getDate(date: Date | null) {
    return date ? date.getFullYear() + "-" + getMonthHelper(date.getMonth()) + "-" + getDayHelper(date.getDate()) : "";
}

export function useCheckLeave(
    type: string | null,
    id: string | null,
    startDate: Date | null,
    endDate: Date | null,
    startDay: string | null,
    endDay: string | null,
    isSingle: boolean,
    dateSingle: Date | null,
    daySingle: string | null
) {
    const { axiosApiInstance } = useAxios();
    return useQuery(
        [
            "check-type" + type + startDate + endDate + endDay + endDate + type + isSingle + dateSingle + daySingle,
            startDate,
            endDate,
            endDay,
            endDate,
            isSingle,
            dateSingle,
            daySingle,
        ],
        (): Promise<CheckLeave> => {
            let url;
            // debugger;
            if (isSingle) {
                url =
                    API_URL +
                    "/allowances/requested?forEmployeeId=" +
                    id +
                    "&type=" +
                    type +
                    "&startDate=" +
                    getDate(dateSingle) +
                    "&endDate=" +
                    getDate(dateSingle) +
                    "&startDay=" +
                    daySingle +
                    "&endDay=" +
                    daySingle;
                // console.log(dateSingle?.toISOString());
                dateSingle?.getFullYear;
                // debugger;
                // console.log(url);
            } else {
                url =
                    API_URL +
                    "/allowances/requested?forEmployeeId=" +
                    id +
                    "&type=" +
                    type +
                    "&startDate=" +
                    getDate(startDate) +
                    "&endDate=" +
                    getDate(endDate) +
                    "&startDay=" +
                    startDay +
                    "&endDay=" +
                    endDay;
                console.log(url);
            }
            return axiosApiInstance.get(url).then(response => {
                console.log("res", response?.data);
                return response?.data;
            });
        },
        {
            enabled: false,
        }
    );
}

export function useCreateLeave() {
    const { axiosApiInstance } = useAxios();
    return useMutation((leave: CreateLeave) => axiosApiInstance.post(API_URL + "/time-off-requests", leave));
}

export function useCreateLeaveWithFile() {
    const { axiosApiInstance } = useAxios();
    return useMutation((leave: CreateLeaveWithFile) =>
        axiosApiInstance.post(API_URL + "/time-off-request-create", leave)
    );
}

export async function getTimeoffTypes() {
    const { axiosApiInstance } = useAxios();
    return axiosApiInstance.get(API_URL + "/time-off-requests/config");
}

export function deleteTimeoffRequest() {
    const { axiosApiInstance } = useAxios();
    return useMutation((id: number) => axiosApiInstance.delete(`${API_URL}/time-off-requests/${id}`));
}

export function useTransactionTimeOff() {
    const { axiosApiInstance } = useAxios();

    return useMutation((req: { reqId: number; comment?: string | null; transition?: TimeOffStatus }) =>
        axiosApiInstance.post(`${API_URL}/time-off-transition/`, req)
    );
}
export function usePermissionRequest() {
    const { axiosApiInstance } = useAxios();

    return useMutation((request: { requestId: number; comment?: string | null; decision?: any }) =>
        axiosApiInstance.post(`${API_URL}/attendance/permission/transition`, request)
    );
}
