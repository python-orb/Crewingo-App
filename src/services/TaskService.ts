import {useMutation, useQuery} from 'react-query';
import useAxios from '../utils/AxiosInstance';
import appConfg from '../../config';
import {useAuthState} from '../context/AuthContext';

const API_URL = appConfg.extra.apiUrl;

export function useCreateTask() {
  const {axiosApiInstance} = useAxios();
  const {authToken} = useAuthState();

  return useMutation((task: any) =>
    fetch(API_URL + '/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
      headers: {
        Authorization: `Bearer ${authToken.idToken}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    })
      .catch(error => console.log(error))
      .then(async response => {
        return await response.json();
      }),
  );
}

export async function getFileInfo(token, authToken) {
  const res = await fetch(API_URL + `/file/info/${token}`, {
    headers: {
      Authorization: `Bearer ${authToken.idToken}`,
    },
  });

  return await res.json();
}

export function useLinkFile() {
  const {authToken} = useAuthState();

  return useMutation(async payload => {
    const res = await fetch(API_URL + '/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken.idToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    return res.json();
  });
}

export async function taskApprove(id: number, authToken: any) {
  const res = await fetch(API_URL + `/tasks/approve/${id}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authToken.idToken}`,
      'Content-Type': 'application/json',
    },
  });

  return res.json();
}

export function useGetTasks() {
  const {axiosApiInstance} = useAxios();

  return useQuery(
    ['tasks'],
    async () => {
      try {
        const response = await axiosApiInstance.get(API_URL + '/tasks');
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

export function useGetTasksById(id: any) {
  const {axiosApiInstance} = useAxios();

  return useQuery(
    ['tasks/employee'],
    async () => {
      try {
        const response = await axiosApiInstance.get(
          API_URL + `/tasks/employee/${id}`,
        );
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

export function useUpdateSubTask() {
  const {axiosApiInstance} = useAxios();
  const {authToken} = useAuthState();

  return useMutation(
    async ({
      taskId,
      subtaskId,
      status,
    }: {
      taskId: number;
      subtaskId: number;
      status: boolean;
    }) => {
      const response = await fetch(
        `${API_URL}/tasks/${taskId}/subtasks/${subtaskId}/${status}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authToken.idToken}`,
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || 'Failed to update subtask');
      }

      return response.json();
    },
  );
}
