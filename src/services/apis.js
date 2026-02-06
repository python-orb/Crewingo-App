import { useMutation } from "react-query";
import useAxios from "../utils/AxiosInstance";
import appConfg from "../../config";

// debugger;

const API_URL = appConfg.extra.apiUrl;

export async function getDocTypes() {
    const { axiosApiInstance } = useAxios();
    try {
        const response = await axiosApiInstance.get(API_URL + "/document-types/per-usage/Employee");
        console.log("response ", response.data);
        return response.data;
    } catch (err) {
        console.log("err ", err);
    }
}
// export function useGetDocTypes() {
//     const { axiosApiInstance } = useAxios();
//     return useQuery(["docs-types"], async () => {
//         const response = await axiosApiInstance.get(API_URL + "/cities/all");
//         return {
//             data: response,
//         };
//     });
// }
// export function useGetDocTypes() {
//     const { axiosApiInstance } = useAxios();
//     return useQuery(["docs-typessss"], () =>
//         axiosApiInstance.get(API_URL + "/document-types/per-usage/Employee").then(response => {
//             return response;
//         })
//     );
// }
export async function resetPassword(mail) {
    let response = await fetch(API_URL + "/account/reset-password/init", {
        method: "POST",
        body: mail,
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
    })
        .then(response => {
            return response;
        })
        .catch(err => {
            console.log(err);
            // debugger;
            return;
        });
    return response;
}

export async function getLoans() {
    const { axiosApiInstance } = useAxios();
    return axiosApiInstance
        .get(API_URL + "/oneFinance")
        .then(response => {
            return response.data;
        })
        .catch(err => {
            // debugger;
        });
}

export function requestLoan() {
    const { axiosApiInstance } = useAxios();
    return useMutation(({ type, amount }) =>
        axiosApiInstance.post(API_URL + "/oneFinance", { requestType: type, amount_requested: amount })
    );
}

export async function getCities() {
    return fetch(API_URL + "/cities/all", {
        method: "GET",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
        },
    });
}
