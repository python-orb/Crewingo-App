import RNDateTimePicker from '@react-native-community/datetimepicker';
import Calendar from '../../../../assets/svg/calendar.svg';
import ClockPermission from '../../../../components/ClockPermission';
import PermissionsView from '../../../../components/PermissionsView';
import TimePermission from '../../../../components/TimePermission';
import CustomButton from '../../../../components/buttons/CustomButton';
import InputBase from '../../../../components/inputs/InputBase';
import {useAuthState} from '../../../../context/AuthContext';
import {t} from 'i18next';
import React, {useEffect, useRef, useState} from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {Text} from 'react-native-paper';
import RBSheet from 'react-native-raw-bottom-sheet';
import useAxios from '../../../../utils/AxiosInstance';
import {
  DateState,
  closeDatePickerIosButton,
  dateHandler,
} from '../../../../utils/DateUtils';
import {
  calculateTimeDifference,
  isWorkingHoursExceeded,
} from '../../../../utils/helperFunctions';
import appConfg from '../../../../../config';
import styles from './style';

interface DailyViewProps {
  setIsLoading: any;
}

const DailyView = (props: DailyViewProps) => {
  const [dayOfMonth, setDayOfMonth] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const {axiosApiInstance} = useAxios();
  const {user} = useAuthState();
  const employeeId = user.login.substring(1, 7);
  const [error, setError] = useState('');
  const [day, setDay] = useState<any>(null);
  const [dayForRequest, setDayForRequest] = useState<any>(null);
  const API_URL = appConfg.extra.apiUrl + '/attendance/';

  const [startDate, setStartDate] = useState<DateState>({
    isDateVisible: false,
    dateValue: null,
  });
  useEffect(() => {
    if (startDate.dateValue) {
      if (Platform.OS == 'ios') {
        setYear(
          startDate?.dateValue?.toLocaleDateString('en', {year: 'numeric'}),
        );
        setMonth(
          startDate?.dateValue?.toLocaleDateString('en', {month: 'numeric'}),
        );
        setDayOfMonth(
          startDate?.dateValue?.toLocaleDateString('en', {day: 'numeric'}),
        );
      } else {
        setYear(String(startDate?.dateValue?.getFullYear()));
        setMonth(String(startDate?.dateValue?.getMonth() + 1));
        setDayOfMonth(String(startDate?.dateValue?.getDate()));
      }
    }
  }, [startDate]);
  const getReport = () => {
    if (!startDate.dateValue) {
      return Alert.alert('', t<string>('time_card.select_date'), [
        {
          text: t<string>('attendance.ok'),
        },
      ]);
    }

    props.setIsLoading(true);
    setError('');
    axiosApiInstance
      .get(API_URL + 'employee/' + employeeId + '/' + year + '/' + month)
      .then(response => {
        if (response?.data) {
          if (response?.data?.days[Number(dayOfMonth) - 1]) {
            let dayresponse = response?.data?.days[Number(dayOfMonth) - 1];
            console.log('dayresponse ', dayresponse);
            console.log('response?.data ', response?.data);
            setDayForRequest(dayresponse);
            if (
              Number(dayresponse?.start?.substring?.(0, 2)) == 0 &&
              Number(dayresponse?.end?.substring?.(0, 2)) == 0
            ) {
              dayresponse = {...dayresponse, start: '--:--', end: '--:--'};
            }
            setDay(dayresponse);
          }
        } else {
          console.log('response ', response?.data);
          setDay(null);
          setError(t<string>('time_card.error'));
        }
      })
      .catch(error => {
        setError(t<string>('server_error'));
        console.log('error', error);
      })
      .finally(() => {
        props.setIsLoading(false);
      });
  };
  const refRBSheet = useRef<RBSheet>();
  const refRBSheetChild = useRef<RBSheet>();
  const [permission, setPermission] = useState('');
  const closeAllSheets = () => {
    refRBSheetChild?.current?.close();
    refRBSheet?.current?.close();
  };
  const openGoogleMaps = (latitude, longitude) => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url).catch(err =>
      console.error('Error opening Google Maps:', err),
    );
  };
  console.log('day day ', day);
  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          setStartDate({
            ...startDate,
            isDateVisible: true,
          });
        }}>
        <InputBase label={t<string>('home.starting')} style={{marginTop: 20}}>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 10,
            }}>
            <Text style={{color: '#C8CFDF', fontFamily: 'poppins-reg'}}>
              {startDate?.dateValue?.toDateString() || 'dd/mm/yy'}
            </Text>
            <Calendar />
          </View>
        </InputBase>
      </TouchableOpacity>
      {startDate.isDateVisible && (
        <RNDateTimePicker
          textColor="black"
          onTouchCancel={() => {}}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event: any) => {
            dateHandler(event, setStartDate, startDate);
          }}
          value={startDate.dateValue || new Date()}
        />
      )}
      {closeDatePickerIosButton(startDate, setStartDate)}
      <CustomButton
        onPress={getReport}
        title={t('time_card.monthly_view.fetch')}
        style={{marginVertical: 20}}
      />
      {!error ? (
        day ? (
          <>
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
                {day?.start?.slice(0, 5) || '--:--'}
              </Text>
              <Text style={styles.expectedTextValue}>
                {day?.end?.slice(0, 5) || '--:--'}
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
                {day?.actualIn?.slice(0, 5) || '--:--'}
              </Text>
              <Text style={styles.actualTextValue}>
                {day?.actualOut?.slice(0, 5) || '--:--'}
              </Text>
            </View>
            <View style={styles.rowTitles}>
              <TouchableOpacity
                style={[
                  styles.containerBox,
                  {
                    backgroundColor:
                      day?.latitudeIn !== null || day?.longitudeIn !== null
                        ? '#00ff00'
                        : '#D3D3D3',
                  },
                ]}
                onPress={() =>
                  openGoogleMaps(day?.latitudeIn, day?.longitudeIn)
                }
                disabled={
                  day?.latitudeIn === null || day?.longitudeIn === null
                }>
                <Text
                  style={[
                    styles.actualTextTitle,
                    {
                      color:
                        day?.latitudeIn !== null || day?.latitudeIn !== null
                          ? 'white'
                          : '#000',
                    },
                  ]}>
                  {t<string>('attendance.latitudeIn')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.containerBox,
                  {
                    backgroundColor:
                      day?.latitudeOut !== null || day?.longitudeOut !== null
                        ? '#00ff00'
                        : '#D3D3D3',
                  },
                ]}
                onPress={() =>
                  openGoogleMaps(day?.latitudeOut, day?.longitudeOut)
                }
                disabled={
                  day?.latitudeOut === null || day?.longitudeOut === null
                }>
                <Text
                  style={[
                    styles.actualTextTitle,
                    {
                      color:
                        day?.latitudeOut !== null || day?.longitudeOut !== null
                          ? 'white'
                          : '#000',
                    },
                  ]}>
                  {t<string>('attendance.latitudeOut')}
                </Text>
              </TouchableOpacity>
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
                      day?.actualIn &&
                      day?.actualOut &&
                      !isWorkingHoursExceeded(
                        day?.start?.slice(0, 5),
                        day?.end?.slice(0, 5),
                        day?.actualIn?.slice(0, 5),
                        day?.actualOut?.slice(0, 5),
                      )
                        ? 'red'
                        : 'black',
                  },
                ]}>
                {day?.actualIn && day?.actualOut
                  ? calculateTimeDifference(day?.actualIn, day?.actualOut)
                  : '--:--'}
              </Text>
            </View>
            <View
              style={{
                width: '95%',
                marginHorizontal: 10,
                backgroundColor: '#fff',
              }}>
              <CustomButton
                title={t<string>('attendance.request')}
                onPress={() => refRBSheet?.current?.open()}
                style={styles.viewTimeCardButton}
                textStyle={styles.viewTimeCardText}
              />
            </View>
            <RBSheet
              ref={refRBSheet}
              closeOnDragDown={true}
              closeOnPressMask={true}
              height={500}
              customStyles={{
                draggableIcon: {
                  backgroundColor: '#000',
                },
              }}>
              <PermissionsView
                onPress={() => refRBSheetChild?.current?.open()}
                setPermission={setPermission}
                day={day}
              />
              <RBSheet
                ref={refRBSheetChild}
                closeOnDragDown={true}
                closeOnPressMask={true}
                height={400}
                customStyles={{
                  draggableIcon: {
                    backgroundColor: '#000',
                  },
                }}>
                {permission === 'NotClocked' ? (
                  <ClockPermission
                    permission={permission}
                    day={dayForRequest}
                    closeAllSheets={closeAllSheets}
                  />
                ) : (
                  <TimePermission
                    day={dayForRequest}
                    permission={permission}
                    closeAllSheets={closeAllSheets}
                  />
                )}
              </RBSheet>
            </RBSheet>
          </>
        ) : null
      ) : (
        <Text style={{textAlign: 'center', color: '#000'}}>{error}</Text>
      )}
    </ScrollView>
  );
};

export default DailyView;
