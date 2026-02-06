import {useAuthState} from '../context/AuthContext';
import {Document, File} from '../models/Documents';
import {useMutation, useQuery} from 'react-query';
import useAxios from '../utils/AxiosInstance';
import appConfg from '../../config';

const API_URL = appConfg.extra.apiUrl;

export function useGetDocuments(employeeId: string | null) {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['docs' + employeeId],
    (): Promise<Document[]> =>
      axiosApiInstance
        .get(API_URL + '/documents/per-employee/' + employeeId)
        .then(response => {
          console.log(response.data, 'response');

          return response?.data;
        }),
    {
      enabled: !!employeeId,
    },
  );
}

export function useGetDocTypes() {
  const {axiosApiInstance} = useAxios();
  return useMutation(() =>
    axiosApiInstance
      .get(API_URL + '/document-types/per-usage/Employee')
      .then(response => {
        return response.data;
      })
      .catch(err => {
        // debugger;
      }),
  );
}

export function useCreateDocument() {
  const {axiosApiInstance} = useAxios();
  const {authToken} = useAuthState();

  return useMutation((doc: Document) =>
    fetch(API_URL + '/documents', {
      method: 'POST',
      body: JSON.stringify(doc),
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

export function useCreateFile() {
  const {axiosApiInstance} = useAxios();
  return useMutation((file: File) =>
    axiosApiInstance
      .post(API_URL + '/files', file)
      .then(response => {
        return response.data;
      })
      .catch(err => {
        // debugger;
      }),
  );
}

export function deleteDoc() {
  const {axiosApiInstance} = useAxios();

  return useMutation(
    async ({fileId, documentId}: {fileId: string; documentId: string}) => {
      console.log('fileId:', fileId, 'docId:', documentId);
      await Promise.all([
        axiosApiInstance.delete(`${API_URL}/files/${fileId}`),
        axiosApiInstance.delete(`${API_URL}/documents/${documentId}`),
      ]);

      return {success: true};
    },
  );
}

export function useGetFilesByDocument(documentId: string | null) {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['files-by-document', documentId],
    (): Promise<File[]> =>
      axiosApiInstance
        .get(`${API_URL}/files/byDocument/${documentId}`)
        .then(response => {
          console.log(response.data, 'files by document');
          return response?.data;
        }),
    {
      enabled: !!documentId,
    },
  );
}

export function useGetFileInfo(storeId: string | null) {
  const {axiosApiInstance} = useAxios();
  console.log(storeId, 'store id');
  return useQuery(
    ['file-info', storeId],
    () =>
      axiosApiInstance.get(`${API_URL}/file/info/${storeId}`).then(response => {
        console.log(response.data, 'file info');
        return response?.data;
      }),
    {
      enabled: !!storeId,
    },
  );
}
