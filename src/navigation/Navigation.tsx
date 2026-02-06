import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAuthState} from '../context/AuthContext';
import * as Keychain from 'react-native-keychain';
import * as React from 'react';
import {useEffect} from 'react';
import {useQueryClient} from 'react-query';
import LoginScreen from '../screens/auth/LoginScreen';
import ForgetPassword from '../screens/auth/forget_pass';
import BottomTabs from '../screens/dashboard/BottomTabs';
import LeavesRequest from '../screens/dashboard/LeavesRequest';
import Payslip from '../screens/dashboard/Payslip';
import PayslipMonths from '../screens/dashboard/PayslipMonths';
import ProfileForm from '../screens/dashboard/ProfileForm';
import ProfileScreen from '../screens/dashboard/ProfileScreen';
import CreateLoan from '../screens/perks/CreateLoan';
import TaskManager from '../screens/taskManager/TaskManager';

import {useAccountDetails} from '../services/UserService';

function LoggedInNavigation() {
  return (
    <>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            contentStyle: {
              backgroundColor: '#FFFFFF',
              height: '100%',
            },
          }}>
          <Stack.Screen
            options={{headerShown: false}}
            name="BottomTabs"
            component={BottomTabs}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="LeavesRequest"
            component={LeavesRequest}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="Profile"
            component={ProfileScreen}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="CreateLoan"
            component={CreateLoan}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="PayslipMonths"
            component={PayslipMonths}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="Payslip"
            component={Payslip}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="ProfileForm"
            component={ProfileForm}
          />
          <Stack.Screen
            options={{headerShown: false}}
            name="taskManager"
            component={TaskManager}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

const Stack = createNativeStackNavigator();

function Nav() {
  const {authToken, setAuthToken, setUser} = useAuthState();
  const {refetch, data} = useAccountDetails();
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const mounted = React.useRef(false);
  const queryClient = useQueryClient();
  React.useEffect(() => {
    Keychain.getGenericPassword()
      .then(credentials => {
        if (credentials) {
          setAuthToken({
            idToken: credentials.password,
          });
        }
      })
      .catch(error => {
        console.log('Error getting credentials:', error);
      });
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, [setAuthToken]);

  useEffect(() => {
    if (mounted?.current) {
      if (authToken?.idToken) {
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    }
  }, [authToken]);

  useEffect(() => {
    if (mounted?.current) {
      if (isLoggedIn) {
        refetch()
          .then(data => {
            data.data && setUser(data.data);
          })
          .catch(() => {
            setUser({});
          });
      } else {
        setUser({});
      }
    }
  }, [isLoggedIn]);

  return (
    <>
      {isLoggedIn ? (
        LoggedInNavigation()
      ) : (
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              contentStyle: {
                backgroundColor: '#FFFFFF',
              },
            }}>
            <Stack.Screen
              options={{headerShown: false}}
              name="Login"
              component={LoginScreen}
            />
            <Stack.Screen
              options={({route, navigation}) => ({
                title: '',
                headerBackTitle: '',
                headerTintColor: '#4AB74B',
                headerShadowVisible: false,
              })}
              name="ForgetPassword"
              component={ForgetPassword}
            />
          </Stack.Navigator>
        </NavigationContainer>
      )}
    </>
  );
}

export default Nav;
