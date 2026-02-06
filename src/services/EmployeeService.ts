import {Employee, Position} from 'models/Employee';
import {useMutation, useQuery} from 'react-query';
import useAxios from '../utils/AxiosInstance';
import appConfg from '../../config';

const API_URL = appConfg.extra.apiUrl;

export function useGetEmployee(employeeId: string | null) {
  console.log(API_URL, 'api url');

  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['employee' + employeeId],
    (): Promise<Employee> =>
      axiosApiInstance
        .get(API_URL + '/employees/' + employeeId)
        .then(response => {
          return response?.data;
        }),
    {
      enabled: !!employeeId,
      staleTime: 0,
      cacheTime: 0,
    },
  );
}

export function useGetEmployees() {
  const {axiosApiInstance} = useAxios();

  return useQuery(
    ['employees'],
    async () => {
      try {
        const response = await axiosApiInstance.get(API_URL + '/employees');
        return response.data;
      } catch (err) {
        console.log('Error:', err);
        throw err;
      }
    },
    {
      staleTime: 0,
      cacheTime: 0,
    },
  );
}

export function usePayslip(id: any) {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['payslip' + id],
    () =>
      axiosApiInstance
        .get(API_URL + '/payroll/' + 'employeeData/' + id)
        .then(response => {
          return response?.data;
        }),
    {
      enabled: !!id,
      staleTime: 0,
      cacheTime: 0,
    },
  );
}
export function usePayslipMonths() {
  const {axiosApiInstance} = useAxios();
  return useQuery(['payslip-months'], () =>
    axiosApiInstance.get(API_URL + '/payroll/' + 'period').then(response => {
      return response?.data;
    }),
  );
}
export function usePayslipperiodSummaries() {
  const {axiosApiInstance} = useAxios();
  return useQuery(['periodSummaries'], () =>
    axiosApiInstance
      .get(API_URL + '/payroll/' + 'periodSummaries')
      .then(response => {
        return response?.data;
      }),
  );
}
export function useCompanySettings() {
  const {axiosApiInstance} = useAxios();
  return useQuery(['CompanySettings'], () =>
    axiosApiInstance.get(API_URL + '/company-settings').then(response => {
      return response?.data;
    }),
  );
}

// export async function useGetEmployeeOffice() {
//     const { axiosApiInstance } = useAxios();
//     return axiosApiInstance.get(API_URL + "/offices").then(response => {
//         // console.log(response);
//         return response?.data;
//     });
// }
export async function getDocTypes() {
  const {axiosApiInstance} = useAxios();
  try {
    const response = await axiosApiInstance.get(
      API_URL + '/document-types/per-usage/Employee',
    );
    return response.data;
  } catch (err) {
    console.log(err);
  }
}
export function useGetEmployeeOffice() {
  const {axiosApiInstance} = useAxios();
  return useQuery(['employee-offices'], () =>
    axiosApiInstance.get(API_URL + '/offices').then(response => {
      return response?.data;
    }),
  );
}
// export function useGetEmployeeContext() {
//     const { axiosApiInstance } = useAxios();
//     return useQuery(
//         ["employee-Context"],
//         async () => {
//             const response = await axiosApiInstance.get(API_URL + "/attendance/expectations/context");
//             console.log("response context ", response?.data);
//             return {
//                 data: response?.data,
//                 status: response?.status,
//             };
//         },
//         {
//             staleTime: 0,
//             cacheTime: 0,
//         }
//     );
// }

export function useGetEmployeeContext() {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['employee-Context'],
    async () => {
      try {
        const response = await axiosApiInstance.get(
          API_URL + '/attendance/expectations/context',
        );
        // console.log("response context ", response?.data);
        return {
          data: response?.data,
          status: response?.status,
        };
      } catch (error) {
        console.error('Error fetching employee context', error);
        return {
          data: null,
          status: error?.response?.status,
          error: error?.response?.data || 'An error occurred',
        };
      }
    },
    {
      staleTime: 0,
      cacheTime: 0,
    },
  );
}

export function useGetEmployeePosition(employeeId: string | null) {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['employee-position' + employeeId],
    (): Promise<Position> =>
      axiosApiInstance
        .get(API_URL + '/employeePosition/' + employeeId)
        .then(response => {
          return response?.data;
        }),
    {
      enabled: !!employeeId,
    },
  );
}
export function useGetEmployeeAttendace(
  employeeId: string | null,
  year: number,
  month: number,
) {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['employee-Attendance' + employeeId, year, month],
    () =>
      axiosApiInstance
        .get(
          API_URL +
            '/attendance/' +
            'employee/' +
            employeeId +
            '/' +
            year +
            '/' +
            month,
        )
        .then(response => {
          return response?.data;
        }),
    {
      enabled: !!employeeId,
      staleTime: 0,
      cacheTime: 0,
    },
  );
}
// export function useGetEmployeesAttendance(employeeIds: string[] | null, year: number, month: number) {
//     const { axiosApiInstance } = useAxios();

//     return useQuery(
//         ["employees-attendance-report", employeeIds, year, month],
//         async () => {
//             if (!employeeIds || employeeIds.length === 0) {
//                 console.log("No employee IDs provided");
//                 return [];
//             }

//             try {
//                 console.log(`Requesting attendance for employee ${employeeIds}`);
//                 const responses = await Promise.all(
//                     employeeIds.map(employeeId =>
//                         axiosApiInstance.get(`${API_URL}/attendance/employee/${employeeId}/${year}/${month}`)
//                     )
//                 );
//                 console.log(
//                     "responses",
//                     responses.map(response => response?.data)
//                 );

//                 return responses.map(response => response?.data);
//             } catch (error) {
//                 console.log("Error fetching attendance data");
//                 throw new Error("Failed to fetch employee attendance data");
//             }
//         },
//         {
//             enabled: !!employeeIds && employeeIds.length > 0,
//         }
//     );
// }
export function useGetEmployeesAttendance(
  employeeIds: string[] | null,
  year: number,
  month: number,
) {
  const {axiosApiInstance} = useAxios();

  return useQuery(
    ['employees-attendance-report', employeeIds, year, month],
    async () => {
      if (!employeeIds || employeeIds.length === 0) {
        console.log('empty');
        return [];
      }
      try {
        // console.log("Starting requests for employeeIds ", employeeIds);
        const results = await Promise.allSettled(
          employeeIds.map(async employeeId => {
            try {
              // console.log(`Requesting attendance for employee ${employeeId}`);
              const response = await axiosApiInstance.get(
                `${API_URL}/attendance/employee/${employeeId}/${year}/${month}`,
              );
              // console.log(`Response for employee ${employeeId}:`, response.data);
              return response.data;
            } catch (error) {
              if (error.response) {
                // Server responded with a status other than 2xx
                // console.error(
                //     `Error response for employee ${employeeId}:`,
                //     error.response.status,
                //     error.response.data
                // );
              } else if (error.request) {
                // Request was made but no response received
                // console.error(`No response for employee ${employeeId}:`, error.request);
              } else {
                // Something else happened while setting up the request
                // console.error(`Error setting up request for employee ${employeeId}:`, error.message);
              }
              return null; // Return null in case of error to maintain array consistency
            }
          }),
        );

        // console.log("All results received: ", results);

        // Filter out null responses and any rejections
        const data = results
          .filter(
            result => result.status === 'fulfilled' && result.value !== null,
          )
          .map(result => result.value);

        // console.log("Filtered data: ", data);
        return data;
      } catch (error) {
        console.error('Error fetching employee attendance:', error);
        return [];
      }
    },
    {
      staleTime: 0,
      cacheTime: 0,
      enabled: !!employeeIds && employeeIds.length > 0, // Ensure query is enabled only if there are valid IDs
    },
  );
}

// working

// export function useGetEmployeesAttendance(employeeIds: string[] | null, year: number, month: number) {
//     const { axiosApiInstance } = useAxios();

//     return useQuery(
//         ["employees-attendance-report", employeeIds, year, month],
//         async () => {
//             if (!employeeIds || employeeIds.length === 0) {
//                 console.log("empty");
//                 return [];
//             }

//             const responses = await Promise.all(
//                 employeeIds?.map(employeeId =>
//                     axiosApiInstance.get(`${API_URL}/attendance/employee/${employeeId}/${year}/${month}`)
//                 )
//             );
//             console.log(
//                 "responses ",
//                 responses.map(response => response?.data)
//             );

//             return responses.map(response => response?.data);
//         },
//         {
//             enabled: !!employeeIds && employeeIds.length > 0,
//         }
//     );
// }

// end
// export function useGetEmployeesAttendace(employeeId: string[] | null, year: number, month: number) {
//     const { axiosApiInstance } = useAxios();
//     return useQuery(
//         ["employees-attendance-report" + employeeId, year, month],
//         () =>
//             axiosApiInstance
//                 .get(API_URL + "/attendance/" + "employee/" + employeeId + "/" + year + "/" + month)
//                 .then(response => {
//                     return response?.data;
//                 }),
//         {
//             enabled: !!employeeId,
//         }
//     );
// }

export function useGetEmployeesReports(
  employeeId: string | null,
  allIfHR: boolean,
) {
  const {axiosApiInstance} = useAxios();

  return useQuery(
    ['employee-Reports', employeeId, allIfHR],
    async () => {
      let url = `${API_URL}/employeeReportees/${employeeId}`;
      // if (allIfHR) {
      allIfHR ? (url += `?allIfHR=true`) : (url += `?allIfHR=false`);
      // }
      const response = await axiosApiInstance.get(url);
      // console.log("res ", response.data);
      return response?.data;
    },
    {
      enabled: !!employeeId,
      staleTime: 0,
      cacheTime: 0,
    },
  );
}
// export function useGetEmployeesReports(employeeId: string | null, allIfHR: any) {
//     const { axiosApiInstance } = useAxios();
//     return useQuery(
//         ["employee-Reports" + employeeId],
//         () =>
//             axiosApiInstance
//                 .get(API_URL + "/employeeReportees/" + employeeId + "/" + allIfHR && `?allIfHR=true`)
//                 .then(response => {
//                     return response?.data;
//                 }),
//         {
//             enabled: !!employeeId,
//         }
//     );
// }

export function useClockInOutMutation() {
  const {axiosApiInstance} = useAxios();
  return useMutation((requestData: any) =>
    axiosApiInstance.post(
      API_URL + '/attendance/expectations/register',
      requestData,
    ),
  );
}

export async function changeLang(
  lng: string,
  token: string,
  afterLogin: boolean,
) {
  // debugger;
  return 0;
}

// export function updateEmployeeInfo(token: string, data: object, id: number, setIsLoading: (loading: boolean) => void) {

//     const options = {
//         method: "PATCH",
//         headers: {
//             Authorization: `Bearer ${token}`,
//             Accept: "application/json",
//             "Content-Type": "application/json",
//         },
//         body: JSON.stringify(data),
//     };
//     return fetch(API_URL + `/employees/${id}`, options)
//         .then(async response => {
//             return response;
//         })
//         .catch(error => console.log(error))
// }
export async function updateEmployeeInfo(
  token: string,
  data: object,
  id: number,
  setIsLoadingEdit: (loading: boolean) => void,
) {
  try {
    setIsLoadingEdit(true); // start loading
    console.log('data =====>>> ', data);

    const options = {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    };

    const response = await fetch(API_URL + `/employees/${id}`, options);
    return response;
  } catch (error) {
    console.log(error);
    throw error;
  } finally {
    setIsLoadingEdit(false); // stop loading
  }
}
