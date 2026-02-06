import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import CustomButton from '../../components/buttons/CustomButton';
import {useAuthState} from '../../context/AuthContext';
import Geolocation from '@react-native-community/geolocation';
import {PermissionsAndroid, Platform} from 'react-native';
import {t} from 'i18next';
import {TimeOffRequest} from '../../models/UpcomingLeave';
import moment from 'moment';
import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import 'react-native-get-random-values';
import {Text} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppAvatarHeader from '../../screens/dashboard/AppAvatarHeader';
import {
  useClockInOutMutation,
  useGetEmployee,
  useGetEmployeeAttendace,
  useGetEmployeeContext,
  useGetEmployeeOffice,
  useGetEmployeePosition,
} from '../../services/EmployeeService';
import {useUpcomingTimeOffRequests} from '../../services/LeavesService';
import {useAccountDetails} from '../../services/UserService';
import {
  calculateTimeDifference,
  isWorkingHoursExceeded,
} from '../../utils/helperFunctions';
import {v4 as uuidv4} from 'uuid';
import styles from './style';
interface AttendanceScreenProps {
  setIsLoading: any;
}

const AttendanceScreen = (props: AttendanceScreenProps) => {
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(moment());
  const [isLoading, setIsLoading] = useState(false);
  const [buttonDisabled, setButtonDisabled] = useState(false);
  const {user, authToken} = useAuthState();
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentDay, setCurrentDay] = useState(new Date().getDate());
  const {data: employeePosition} = useGetEmployeePosition(
    user.login ? user.login.substring(1, 7) : null,
  );
  const {data: employeeOffices} = useGetEmployeeOffice();
  const {
    data: employeeContext,
    status,
    refetch: refetchContext,
  } = useGetEmployeeContext();
  const {data: employeegetmultiple} = useGetEmployee(
    user?.login ? user?.login.substring(1, 7) : null,
  );
  const {data: isEmployee} = useAccountDetails();
  const {
    data: employeeAtendance,
    isFetching,
    isSuccess,
    refetch,
  } = useGetEmployeeAttendace(
    user.login ? user.login.substring(1, 7) : null,
    currentYear,
    currentMonth,
  );
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {}, [employeeContext]);
  const getMonthAndYear = (currentMonth: any, currentYear: any) => {
    let employeeAtendanceyear = currentYear;
    let employeeAtendancemonth = currentMonth - 1;

    if (currentMonth === 1) {
      employeeAtendancemonth = 12;
      employeeAtendanceyear -= 1;
    }

    return {employeeAtendancemonth, employeeAtendanceyear};
  };
  const {
    employeeAtendancemonth: previousMonth,
    employeeAtendanceyear: previousYear,
  } = getMonthAndYear(currentMonth, currentYear);
  const TodayDate = moment();
  const TodayDay = TodayDate.date();
  const lastDayOfPreviousMonth = TodayDate.subtract(1, 'days')
    .endOf('month')
    .date();
  let previousMonthData: any;
  if (currentDay === 1) {
    const result = useGetEmployeeAttendace(
      user.login ? user.login.substring(1, 7) : null,
      previousYear,
      previousMonth,
    );
    const {data: fetchedData} = result;
    previousMonthData = fetchedData;
  }
  const [deviceId, setDeviceId] = useState(null);
  const generateAndSaveUniqueId = async () => {
    try {
      let storedDeviceId = await AsyncStorage.getItem('deviceId');
      if (!storedDeviceId) {
        storedDeviceId = uuidv4();
        await AsyncStorage.setItem('deviceId', storedDeviceId);
      }
      setDeviceId(storedDeviceId);
    } catch (error) {
      console.log('Error generating or saving device ID:', error);
    }
  };
  useEffect(() => {
    generateAndSaveUniqueId();
  }, []);
  const navigation: any = useNavigation();
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setCurrentYear(new Date().getFullYear());
    setCurrentMonth(new Date().getMonth() + 1);
    setCurrentDay(new Date().getDate());
    refetch().then(() => {
      setRefreshing(false);
    });
  }, []);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(moment());
    }, 10000); // Update every 1000 milliseconds (1 second)

    return () => {
      clearInterval(interval);
    };
  }, []);
  const formattedDate = currentTime.format('ll');
  const formattedTime = currentTime.format('h:mm A');
  const openAppSettings = () => {
    Linking.openSettings();
  };
  const [clockedIn, setClockedIn] = useState(false);
  const [actualIn, setActualIn] = useState(null);
  const [updatedActualIn, setUpdatedActualIn] = useState(null);
  const [updatedActualOut, setUpdatedActualOut] = useState(null);
  const [updatedStartsOn, setUpdatedStartsOn] = useState(null);
  const [actualOut, setActualOut] = useState(null);
  const [expectedIn, setexpectedIn] = useState(null);
  const [expectedOut, setexpectedOut] = useState(null);
  const [actualInPrevDay, setActualInPrevDay] = useState(null);
  const [actualOutPrevDay, setActualOutPrevDay] = useState(null);
  const [expectedInPrevDay, setexpectedInPrevDay] = useState(null);
  const [expectedOutPrevDay, setexpectedOutPrevDay] = useState(null);

  const options = {hour12: false};
  const {data} = useUpcomingTimeOffRequests();
  const [meetingData, setMeetingData] = useState<TimeOffRequest[]>([]);
  useEffect(() => {
    if (data) {
      setMeetingData(data);
    }
  }, [data]);
  useFocusEffect(
    useCallback(() => {
      refetchContext();
      refetch();
    }, [refetchContext, refetch]),
  );
  useEffect(() => {
    const handleAppStateChange = (nextAppState: any) => {
      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        refetchContext();
        refetch();
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );

    return () => {
      subscription.remove();
    };
  }, [appState, refetchContext, refetch]);
  useEffect(() => {
    if (employeeContext) {
      setUpdatedActualIn(employeeContext?.data?.actualIn);
      setUpdatedActualOut(employeeContext?.data?.actualOut);
      setUpdatedStartsOn(employeeContext?.data?.startsOn);
    }
  }, [employeeContext]);
  let currentDate = moment().locale('en').format('YYYY-MM-DD');
  const clockInTime = new Date().toLocaleTimeString('en', options);
  const getDateRange = (startDate: any, endDate: any) => {
    const dates = [];
    let currentDate = moment(startDate);
    const lastDate = moment(endDate);

    while (currentDate <= lastDate) {
      dates.push(currentDate.format('YYYY-MM-DD'));
      currentDate = currentDate.add(1, 'days');
    }

    return dates;
  };
  const filteredData = meetingData.filter(item => {
    const dateRange = getDateRange(
      item.startDate,
      item.endDate || item.startDate,
    );
    return (
      dateRange.includes(currentDate) &&
      (item.type === 'Meeting' || item.type === 'WorkingFromHome') &&
      item.status === 'Approved'
    );
  });
  const momentDate = moment(currentDate, 'YYYY-MM-DD');

  useEffect(() => {
    if (employeeAtendance) {
      setexpectedIn(employeeAtendance?.days?.[currentDay - 1]?.start);
      setexpectedOut(employeeAtendance?.days?.[currentDay - 1]?.end);
      setActualIn(employeeAtendance?.days?.[currentDay - 1]?.actualIn);
      setActualOut(employeeAtendance?.days?.[currentDay - 1]?.actualOut);
      if (momentDate.date() === 1 && previousMonthData) {
        setActualInPrevDay(
          previousMonthData?.days?.[lastDayOfPreviousMonth - 1]?.actualIn,
        );
        setActualOutPrevDay(
          previousMonthData?.days?.[lastDayOfPreviousMonth - 1]?.actualOut,
        );
        setexpectedInPrevDay(
          previousMonthData?.days?.[lastDayOfPreviousMonth - 1]?.start,
        );
        setexpectedOutPrevDay(
          previousMonthData?.days?.[lastDayOfPreviousMonth - 1]?.end,
        );
      } else {
        setActualInPrevDay(employeeAtendance?.days?.[currentDay - 2]?.actualIn);
        setActualOutPrevDay(
          employeeAtendance?.days?.[currentDay - 2]?.actualOut,
        );
        setexpectedInPrevDay(employeeAtendance?.days?.[currentDay - 2]?.start);
        setexpectedOutPrevDay(employeeAtendance?.days?.[currentDay - 2]?.end);
      }
    }
  }, [
    employeeAtendance,
    currentDay,
    lastDayOfPreviousMonth,
    momentDate,
    previousMonthData,
  ]);

  let expectedOutPrevTimeDate = new Date();
  if (expectedOutPrevDay) {
    const [
      expectedOutPrevHours,
      expectedOutPrevMinutes,
      expectedOutPrevSeconds,
    ] = expectedOutPrevDay.split(':');
    expectedOutPrevTimeDate.setHours(
      expectedOutPrevHours,
      expectedOutPrevMinutes,
      expectedOutPrevSeconds,
    );
    expectedOutPrevTimeDate.setHours(expectedOutPrevTimeDate.getHours() + 4);
  }
  const expectedOutPrevTimePlus = expectedOutPrevTimeDate.toLocaleTimeString(
    'en',
    options,
  );

  let expectedOutTimeDate = new Date();
  if (expectedOut) {
    const [expectedOutHours, expectedOutMinutes, expectedOutSeconds] =
      expectedOut.split(':');
    expectedOutTimeDate.setHours(
      expectedOutHours,
      expectedOutMinutes,
      expectedOutSeconds,
    );
    expectedOutTimeDate.setHours(expectedOutTimeDate.getHours() + 4);
  }
  const expectedOutTimePlus: any = expectedOutTimeDate.toLocaleTimeString(
    'en',
    options,
  );

  let expectedInTimeDate = new Date();
  if (expectedIn) {
    const [expectedInHours, expectedInMinutes, expectedInSeconds] =
      expectedIn.split(':');
    expectedInTimeDate.setHours(
      expectedInHours,
      expectedInMinutes,
      expectedInSeconds,
    );
    expectedInTimeDate.setHours(expectedInTimeDate.getHours() + 4);
  }
  const expectedInTimePlus = expectedInTimeDate.toLocaleTimeString(
    'en',
    options,
  );

  let expectedInPrevTimeDate = new Date();
  if (expectedInPrevDay) {
    const [expectedInPrevHours, expectedInPrevMinutes, expectedInPrevSeconds] =
      expectedInPrevDay.split(':');
    expectedInTimeDate.setHours(
      expectedInPrevHours,
      expectedInPrevMinutes,
      expectedInPrevSeconds,
    );
    expectedInTimeDate.setHours(expectedInTimeDate.getHours() + 4);
  }
  const expectedInPrevTimePlus = expectedInPrevTimeDate.toLocaleTimeString(
    'en',
    options,
  );

  const fixedValue = '20:00:00';
  const startDate: any = new Date(`2000-01-01T${clockInTime}`);
  const endDate: any = new Date(`2000-01-01T${expectedOutPrevDay}`);
  const timeDifference = endDate - startDate;
  const timeDifferenceInSeconds = Math.floor(timeDifference / 1000);
  const hours = Math.floor(timeDifferenceInSeconds / 3600);
  const remainingSeconds = timeDifferenceInSeconds % 3600;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTimeDifference = `${hours}:${minutes}:${seconds}`;

  useEffect(() => {
    if (
      status === 'success' &&
      employeeContext &&
      updatedActualIn !== null &&
      updatedActualOut === null
    ) {
      setClockedIn(true);
    } else {
      setClockedIn(false);
    }
  }, [updatedActualIn, updatedActualOut, employeeContext, employeegetmultiple]);
  const handleMutateError = (error: any) => {
    Alert.alert(
      t<string>('attendance.error'),
      t<string>(
        error?.response?.data?.title ===
          'Single device can be used only for one employee in single day'
          ? 'singledeviceerror'
          : error?.response?.data?.title === 'Time on your phone is not correct'
          ? 'timeerror'
          : error?.response?.data?.title ===
            'Shift not planned for current period'
          ? 'shiftplanerror'
          : error?.response?.data?.title === 'Please check shift configuration.'
          ? 'shiftconfigerror'
          : error?.response?.data?.title === 'Already clocked in'
          ? 'clockedinerror'
          : error?.response?.data?.title === 'Already clocked out'
          ? 'clockouterror'
          : error?.response?.data?.title ===
            'deviceId must be set and equal to one used for ClockIn call'
          ? 'deviceiderror'
          : error?.response?.data?.title ===
            'Already clocked in. You cannot clock out for 10 minutes'
          ? 'alreadyclockedin'
          : 'error',
      ),
      [
        {
          text: t<string>('attendance.ok'),
        },
      ],
    );
  };
  const {mutateAsync} = useClockInOutMutation();

  const hanleUpdatedClockInOutMeeting = async (coords: any) => {
    const clockOutTime = new Date().toLocaleTimeString('en', options);
    try {
      filteredData.forEach(async item => {
        const {startDay} = item;
        if (startDay === 'FirstHalf') {
          if (
            status === 'success' &&
            updatedActualIn === null &&
            updatedActualOut === null
          ) {
            // Clocking in
            const requestData = {
              actualIn: clockInTime,
              actualOut: null,
              deviceId: deviceId,
              latitude: coords.latitude,
              longitude: coords.longitude,
            };
            try {
              const data = await mutateAsync(requestData);
              setUpdatedActualIn(clockInTime);
              setActualIn(clockInTime);
              setClockedIn(true);
              refetch();
              refetchContext();
              Alert.alert(
                t<string>('attendance.clockedin_time'),
                formattedTime,
                [
                  {
                    text: t<string>('attendance.ok'),
                  },
                ],
              );
            } catch (error) {
              handleMutateError(error);
            }
          } else if (
            status === 'success' &&
            updatedActualIn !== null &&
            updatedActualOut === null &&
            filteredData?.length < 2
          ) {
            Alert.alert(
              t<string>('attendance.error'),
              t<string>('attendance.not_in_office'),
              [
                {
                  text: t<string>('attendance.ok'),
                },
              ],
            );
          } else {
            Alert.alert(
              t<string>('attendance.noteCab'),
              t<string>('attendance.already_clocked_in_out'),
              [
                {
                  text: t<string>('attendance.ok'),
                },
              ],
            );
          }
        } else if (startDay === 'SecondHalf') {
          if (
            status === 'success' &&
            updatedActualIn !== null &&
            updatedActualOut === null
          ) {
            // Clocking out
            Alert.alert(
              t<string>('attendance.clock_out'),
              t<string>('attendance.confirm_clock_out'),
              [
                {
                  text: t<string>('attendance.cancel'),
                  style: 'cancel',
                },
                {
                  text: t<string>('attendance.ok'),
                  onPress: async () => {
                    const requestData = {
                      actualIn: null,
                      actualOut: clockOutTime,
                      deviceId: deviceId,
                      latitude: coords.latitude,
                      longitude: coords.longitude,
                    };
                    try {
                      const data = await mutateAsync(requestData);
                      setActualOut(clockOutTime);
                      setUpdatedActualOut(clockOutTime);
                      setClockedIn(false);
                      refetch();
                      refetchContext();
                      Alert.alert(
                        t<string>('attendance.clockedout_time'),
                        formattedTime,
                        [
                          {
                            text: t<string>('attendance.ok'),
                          },
                        ],
                      );
                    } catch (error) {
                      handleMutateError(error);
                    }
                  },
                },
              ],
              {cancelable: false},
            );
          } else if (
            status === 'success' &&
            updatedActualIn === null &&
            updatedActualOut === null &&
            filteredData?.length < 2
          ) {
            Alert.alert(
              t<string>('attendance.error'),
              t<string>('attendance.not_in_office'),
              [
                {
                  text: t<string>('attendance.ok'),
                },
              ],
            );
          } else if (
            status === 'success' &&
            updatedActualIn !== null &&
            updatedActualOut !== null &&
            filteredData?.length < 2
          ) {
            Alert.alert(
              t<string>('attendance.noteCab'),
              t<string>('attendance.already_clocked_in_out'),
              [
                {
                  text: t<string>('attendance.ok'),
                },
              ],
            );
          }
        } else if (startDay === 'Whole') {
          if (
            status === 'success' &&
            updatedActualIn !== null &&
            updatedActualOut === null
          ) {
            Alert.alert(
              t<string>('attendance.clock_out'),
              t<string>('attendance.confirm_clock_out'),
              [
                {
                  text: t<string>('attendance.cancel'),
                  style: 'cancel',
                },
                {
                  text: t<string>('attendance.ok'),
                  onPress: async () => {
                    const requestData = {
                      actualIn: null,
                      actualOut: clockOutTime,
                      deviceId: deviceId,
                      latitude: coords.latitude,
                      longitude: coords.longitude,
                    };
                    try {
                      const data = await mutateAsync(requestData);
                      setActualOut(clockOutTime);
                      setUpdatedActualOut(clockOutTime);
                      setClockedIn(false);
                      refetch();
                      refetchContext();
                      Alert.alert(
                        t<string>('attendance.clockedout_time'),
                        formattedTime,
                        [
                          {
                            text: t<string>('attendance.ok'),
                          },
                        ],
                      );
                    } catch (error) {
                      handleMutateError(error);
                    }
                  },
                },
              ],
              {cancelable: false},
            );
          } else if (
            status === 'success' &&
            updatedActualIn === null &&
            updatedActualOut === null
          ) {
            const requestData = {
              actualIn: clockInTime,
              actualOut: null,
              deviceId: deviceId,
              latitude: coords.latitude,
              longitude: coords.longitude,
            };
            try {
              const data = await mutateAsync(requestData);
              setUpdatedActualIn(clockInTime);
              setActualIn(clockInTime);
              setClockedIn(true);
              refetch();
              refetchContext();
              Alert.alert(
                t<string>('attendance.clockedin_time'),
                formattedTime,
                [
                  {
                    text: t<string>('attendance.ok'),
                  },
                ],
              );
            } catch (error) {
              handleMutateError(error);
            }
          } else {
            Alert.alert(
              t<string>('attendance.noteCab'),
              t<string>('attendance.already_clocked_in_out'),
              [
                {
                  text: t<string>('attendance.ok'),
                },
              ],
            );
          }
        }
      });
    } catch (error) {
      handleMutateError(error);
    }
  };

  const handleUpdatedClockInOut = async (locationId: any, coords: any) => {
    const clockOutTime = new Date().toLocaleTimeString('en', options);
    if (
      status === 'success' &&
      updatedActualIn === null &&
      updatedActualOut === null
    ) {
      const requestData = {
        actualIn: clockInTime,
        actualOut: null,
        deviceId: deviceId,
        location: locationId,
        latitude: coords.latitude,
        longitude: coords.longitude,
      };
      try {
        const data = await mutateAsync(requestData);
        setUpdatedActualIn(clockInTime);
        setActualIn(clockInTime);
        setClockedIn(true);
        refetch();
        refetchContext();
        Alert.alert(t<string>('attendance.clockedin_time'), formattedTime, [
          {
            text: t<string>('attendance.ok'),
          },
        ]);
      } catch (error) {
        handleMutateError(error);
      }
    } else if (
      status === 'success' &&
      updatedActualIn !== null &&
      updatedActualOut === null
    ) {
      Alert.alert(
        t<string>('attendance.clock_out'),
        t<string>('attendance.confirm_clock_out'),
        [
          {
            text: t<string>('attendance.cancel'),
            style: 'cancel',
          },
          {
            text: t<string>('attendance.ok'),
            onPress: async () => {
              const requestData = {
                actualIn: null,
                actualOut: clockOutTime,
                deviceId: deviceId,
                location: locationId,
                latitude: coords.latitude,
                longitude: coords.longitude,
              };
              try {
                const data = await mutateAsync(requestData);
                setActualOut(clockOutTime);
                setUpdatedActualOut(clockOutTime);
                setClockedIn(false);
                refetch();
                refetchContext();
                Alert.alert(
                  t<string>('attendance.clockedout_time'),
                  formattedTime,
                  [
                    {
                      text: t<string>('attendance.ok'),
                    },
                  ],
                );
              } catch (error) {
                handleMutateError(error);
              }
            },
          },
        ],
        {cancelable: false},
      );
    } else {
      // Already clocked in and out
      Alert.alert(
        t<string>('attendance.noteCab'),
        t<string>('attendance.already_clocked_in_out'),
        [
          {
            text: t<string>('attendance.ok'),
          },
        ],
      );
    }
  };

  const handleAnyLocationClockInOut = async (coords: any) => {
    const clockOutTime = new Date().toLocaleTimeString('en', options);
    if (
      status === 'success' &&
      updatedActualIn === null &&
      updatedActualOut === null
    ) {
      const requestData = {
        actualIn: clockInTime,
        actualOut: null,
        deviceId: deviceId,
        latitude: coords.latitude,
        longitude: coords.longitude,
      };
      try {
        const data = await mutateAsync(requestData);
        setUpdatedActualIn(clockInTime);
        setActualIn(clockInTime);
        setClockedIn(true);
        refetch();
        refetchContext();
        Alert.alert(t<string>('attendance.clockedin_time'), formattedTime, [
          {
            text: t<string>('attendance.ok'),
          },
        ]);
      } catch (error) {
        handleMutateError(error);
      }
    } else if (
      status === 'success' &&
      updatedActualIn !== null &&
      updatedActualOut === null
    ) {
      Alert.alert(
        t<string>('attendance.clock_out'),
        t<string>('attendance.confirm_clock_out'),
        [
          {
            text: t<string>('attendance.cancel'),
            style: 'cancel',
          },
          {
            text: t<string>('attendance.ok'),
            onPress: async () => {
              const requestData = {
                actualIn: null,
                actualOut: clockOutTime,
                deviceId: deviceId,
                latitude: coords.latitude,
                longitude: coords.longitude,
              };
              try {
                const data = await mutateAsync(requestData);
                setActualOut(clockOutTime);
                setUpdatedActualOut(clockOutTime);
                setClockedIn(false);
                refetch();
                refetchContext();
                Alert.alert(
                  t<string>('attendance.clockedout_time'),
                  formattedTime,
                  [
                    {
                      text: t<string>('attendance.ok'),
                    },
                  ],
                );
              } catch (error) {
                handleMutateError(error);
              }
            },
          },
        ],
        {cancelable: false},
      );
    } else {
      // Already clocked in and out
      Alert.alert(
        t<string>('attendance.noteCab'),
        t<string>('attendance.already_clocked_in_out'),
        [
          {
            text: t<string>('attendance.ok'),
          },
        ],
      );
    }
  };
  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ) => {
    const R = 6371; // Radius of the earth in kilometers
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) *
        Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c * 1000; // Convert to meters

    return distance;
  };

  const getLocation = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app requires access to your location.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            t<string>('attendance.permission_required'),
            t<string>('attendance.grant_permission'),
            [
              {text: t<string>('attendance.cancel'), style: 'cancel'},
              {
                text: t<string>('attendance.open_settings'),
                onPress: openAppSettings,
              },
            ],
          );
          return; // Exit early, loading will be reset by onPressHandler
        }
      }

      // Wait for GPS to get position
      const position = await new Promise<any>((resolve, reject) => {
        Geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 1000,
        });
      });
      const {latitude, longitude} = position.coords;
      const coords = {latitude, longitude};

      const targetLocation = {
        latitude: employeePosition?.office?.latitude,
        longitude: employeePosition?.office?.longitude,
        id: employeePosition?.office?.id,
      };

      const targetMultipleLocations = employeeOffices.map(
        (location: {latitude: any; longitude: any; id: any}) => ({
          id: location.id,
          latitude: location.latitude,
          longitude: location.longitude,
        }),
      );

      const radius = employeePosition?.office?.rangeFromOffice ?? 150;

      let isInsideAnyLocation = false;
      let locationName = null;
      for (const targetLocationMultiple of targetMultipleLocations) {
        const distance = calculateDistance(
          latitude,
          longitude,
          targetLocationMultiple.latitude,
          targetLocationMultiple.longitude,
        );
        if (distance <= radius) {
          isInsideAnyLocation = true;
          locationName = targetLocationMultiple?.id;
          break;
        }
      }

      const distanceOneOffice = calculateDistance(
        latitude,
        longitude,
        targetLocation.latitude,
        targetLocation.longitude,
      );

      // Handle all scenarios and wait for them to complete
      if (employeePosition?.office === null) {
        Alert.alert(
          t<string>('attendance.error'),
          t<string>('attendance.not_assigned_to_office'),
          [{text: t<string>('attendance.ok')}],
        );
      } else if (
        employeePosition?.office?.latitude === null &&
        employeePosition?.office?.longitude === null
      ) {
        Alert.alert(
          t<string>('attendance.error'),
          t<string>('attendance.location_not_set'),
          [{text: t<string>('attendance.ok')}],
        );
      } else {
        if (employeegetmultiple?.attendsAnyLocation === true) {
          await handleAnyLocationClockInOut(coords);
        } else if (
          employeegetmultiple?.attendsMultipleLocations === true
            ? isInsideAnyLocation
            : distanceOneOffice <= radius
        ) {
          const locationId = employeegetmultiple?.attendsMultipleLocations
            ? locationName
            : targetLocation.id;
          await handleUpdatedClockInOut(locationId, coords);
        } else if (filteredData.length > 0) {
          await hanleUpdatedClockInOutMeeting(coords);
        } else {
          Alert.alert(
            t<string>('attendance.error'),
            t<string>('attendance.not_in_office'),
            [{text: t<string>('attendance.ok')}],
          );
        }
      }
    } catch (error) {
      console.error('Error in getLocation:', error);
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code !== 2
      ) {
        // Don't show alert for timeout
        Alert.alert(t<string>('attendance.error'), t<string>('locationerror'), [
          {text: t<string>('attendance.ok')},
        ]);
      }
    }
  };

  // const onPressHandler = () => {
  //     setButtonDisabled(true);
  //     setIsLoading(true);
  //     let locationFunctionCompleted = false;
  //     const timeoutId = setTimeout(() => {
  //         if (!locationFunctionCompleted) {
  //             Alert.alert(t<string>("attendance.error"), t<string>("locationerror"), [
  //                 {
  //                     text: t<string>("attendance.ok"),
  //                     onPress: () => {
  //                         clearTimeout(timeoutId);
  //                         setIsLoading(false);
  //                         setButtonDisabled(false);
  //                     },
  //                 },
  //             ]);
  //         }
  //     }, 2000);
  //     getLocation()
  //         .then(() => {
  //             locationFunctionCompleted = true;
  //             setIsLoading(false);
  //             setButtonDisabled(false);
  //         })
  //         .catch(error => {
  //             console.error("Error:", error);
  //         })
  //         .finally(() => {
  //             clearTimeout(timeoutId);
  //             setIsLoading(false);
  //             setButtonDisabled(false);
  //         });
  // };

  const onPressHandler = async () => {
    setButtonDisabled(true);
    setIsLoading(true);

    try {
      await getLocation();
      // Wait a bit for any remaining async operations to complete
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
      setButtonDisabled(false);
    }
  };

  return (
    <SafeAreaView style={{flex: 1}}>
      <ScrollView
        style={{marginTop: isEmployee?.authorities?.length > 1 ? '-10%' : 10}}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {/* {isEmployee?.authorities?.length > 1 ? null : <AppAvatarHeader />} */}
        <View style={{alignItems: 'center', marginVertical: 20}}>
          {isFetching && (
            <ActivityIndicator
              color="#00ff00"
              size="large"
              style={{marginTop: '50%', marginBottom: '20%'}}
            />
          )}
          {employeeAtendance && !isFetching && isSuccess && (
            <>
              <Text style={styles.dateText}>{formattedDate}</Text>
              <Text style={styles.timeText}>{formattedTime}</Text>
              <TouchableOpacity
                onPress={onPressHandler}
                disabled={buttonDisabled}
                style={styles.clockButton(clockedIn)}>
                <Text style={styles.buttonText}>
                  {clockedIn
                    ? t<string>('attendance.clock_out')
                    : t<string>('attendance.clock_in')}
                </Text>
                {isLoading && (
                  <ActivityIndicator color="#ffffff" size="small" />
                )}
              </TouchableOpacity>
              <View style={styles.rowTitles}>
                <Text style={styles.expectedTextTitle}>
                  {t<string>('attendance.expected_in')}
                </Text>
                <Text style={styles.expectedTextTitle}>
                  {t<string>('attendance.expected_out')}
                </Text>
              </View>
              <View style={styles.rowValues}>
                <Text style={styles.expectedTextValue}>
                  {expectedIn === null ? '--:--' : expectedIn?.slice(0, 5)}
                </Text>
                <Text style={styles.expectedTextValue}>
                  {expectedOut === null ? '--:--' : expectedOut?.slice(0, 5)}
                </Text>
              </View>
              <View style={styles.rowTitles}>
                <Text style={styles.actualTextTitle}>
                  {t<string>('attendance.actual_in')}
                </Text>
                <Text style={styles.actualTextTitle}>
                  {t<string>('attendance.actual_out')}
                </Text>
              </View>
              <View style={styles.rowValues}>
                <Text style={styles.actualTextValue}>
                  {actualIn ? actualIn?.slice(0, 5) : '--:--'}
                </Text>
                <Text style={styles.actualTextValue}>
                  {actualOut ? actualOut?.slice(0, 5) : '--:--'}
                </Text>
              </View>
              <View style={{alignItems: 'center', marginVertical: 15}}>
                <Text style={styles.actualTextValue}>
                  {t<string>('attendance.hours_worked')}
                </Text>
                <Text
                  style={[
                    styles.actualTextValue,
                    {
                      color:
                        actualIn &&
                        actualOut &&
                        !isWorkingHoursExceeded(
                          expectedIn?.slice(0, 5),
                          expectedOut?.slice(0, 5),
                          actualIn?.slice(0, 5),
                          actualOut?.slice(0, 5),
                        )
                          ? 'red'
                          : 'black',
                    },
                  ]}>
                  {actualIn && actualOut
                    ? calculateTimeDifference(actualIn, actualOut)
                    : '--:--'}
                </Text>
              </View>
            </>
          )}
          {!employeeAtendance && !isFetching && isSuccess && (
            <View style={{marginTop: '50%', marginBottom: '20%'}}>
              <Text style={{color: '#000'}}>
                {t<string>('attendance.generate_plan')}
              </Text>
            </View>
          )}
          <View
            style={{
              width: '95%',
              marginHorizontal: 10,
              backgroundColor: '#fff',
            }}>
            <CustomButton
              title={t<string>('attendance.view_time_card')}
              onPress={() => {
                navigation.navigate('TimeCard');
              }}
              style={styles.viewTimeCardButton}
              textStyle={styles.viewTimeCardText}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AttendanceScreen;
