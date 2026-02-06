import * as Keychain from 'react-native-keychain';
import { User } from '../models/User';
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext({
    authToken: {
        idToken: null,
    },
    setAuthToken: (state: any): void => { },
    logout: (): void => { },
    user: {} as User,
    setUser: (user: User): void => { },
});
const { Provider } = AuthContext;

export function useAuthState() {
    return useContext(AuthContext);
}
export const useAuthHook = () => {
    const [authToken, setAuthToken] = useState({
        idToken: null,
    });

    const [user, setUser] = useState<User>({});

    const logout = () => {
        setAuthToken({
            idToken: null,
        });
        Keychain.resetGenericPassword();
    };

    return {
        authToken,
        setAuthToken,
        logout,
        user,
        setUser,
    };
};

export { AuthContext };
