import {User} from 'models/User';
import {useQuery} from 'react-query';
import useAxios from '../utils/AxiosInstance';
import appConfg from '../../config';

const API_URL = appConfg.extra.apiUrl;

export function useAccountDetails() {
  const {axiosApiInstance} = useAxios();
  return useQuery(
    ['user-account'],
    (): Promise<User> =>
      axiosApiInstance.get(API_URL + '/account').then(response => {
        console.log(response, 'response');
        return response?.data;
      }),
    {
      enabled: false,
      keepPreviousData: false,
    },
  );
}
