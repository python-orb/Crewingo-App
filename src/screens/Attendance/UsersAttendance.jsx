import RNDateTimePicker from '@react-native-community/datetimepicker';
import i18next from '../../assets/i18n/i18n';
import Calendar from '../../assets/svg/calendar.svg';
import InputBase from '../../components/inputs/InputBase';
import {useAuthState} from '../../context/AuthContext';
import {t} from 'i18next';
import React, {useEffect, useState} from 'react';
import {
  FlatList,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {ActivityIndicator} from 'react-native-paper';
import {
  useGetEmployeesAttendance,
  useGetEmployeesReports,
} from '../../services/EmployeeService';
import {useAccountDetails} from '../../services/UserService';
import {closeDatePickerIosButtonAttendance} from '../../utils/DateUtils';
import {calculateTimeDifference} from '../../utils/helperFunctions';

const isArabic = i18next.language === 'ar';
const styles = StyleSheet.create({
  container: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#E7E7E7',
    borderRadius: 10,
    marginTop: 1,
    height: 'auto',
    padding: 8,
    alignItems: isArabic ? 'flex-end' : '',
  },
  containers: {
    borderRadius: 10,
    height: 'auto',
    padding: 8,
    alignItems: isArabic ? 'flex-end' : '',
    width: '100%',
  },
  cardTextHeader: {
    fontFamily: 'poppins-reg',
    color: '#2E374A',
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 10,
  },
  amountText: {
    fontFamily: 'poppins-reg',
    color: '#2E374A',
    fontWeight: '700',
    fontSize: 40,
    marginBottom: 10,
  },
  cardFooterText: {
    fontFamily: 'poppins-reg',
    color: '#919CB4',
    fontWeight: '700',
    fontSize: 12,
    marginBottom: 10,
  },
  typeStyle: {
    fontFamily: 'poppins-reg',
    color: '#000',
    fontSize: 18,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 13,
    color: '#000',
    fontWeight: '600',
    marginBottom: 10,
  },
  headerDateText: {
    fontFamily: 'poppins-reg',
    fontSize: 15,
    color: '#000',
    fontWeight: '700',
    display: 'flex',
    alignSelf: 'center',
  },
  typeText: {
    fontFamily: 'poppins-reg',
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
});

const UsersAttendance = () => {
  const {user} = useAuthState();
  const currentDate = new Date();
  const [dayOfMonth, setDayOfMonth] = useState(currentDate.getDate());
  const [month, setMonth] = useState(currentDate.getMonth() + 1); // months are 0-indexed
  const [year, setYear] = useState(currentDate.getFullYear());
  const {data: adminData} = useAccountDetails();
  console.log(adminData, 'is admin');
  const allIfHR = adminData?.authorities?.includes('ROLE_HR');
  const {
    data: employeesReport,
    isLoading,
    isFetching,
    isSuccess,
  } = useGetEmployeesReports(
    user.login ? user.login.substring(1, 7) : null,
    allIfHR,
  );
  const employeeIds = employeesReport
    ? employeesReport?.map(emp => emp.id)
    : [];
  const {
    data: employeesAttendance,
    refetch: refetchEmployeesAttendance,
    isFetching: isFetchingEmployees,
    isSuccess: isSuccessEmployees,
    isLoading: isLoadingEmployees,
  } = useGetEmployeesAttendance(employeeIds, year, month);
  const [startDate, setStartDate] = useState({
    isDateVisible: false,
    dateValue: null,
  });

  useEffect(() => {
    if (startDate.dateValue) {
      console.log('startDate ', startDate);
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

  const onCloseDatePicker = () => {
    if (startDate.dateValue) {
      refetchEmployeesAttendance();
    }
    console.log('employeesAttendance ', employeesAttendance);
  };

  const [tempStartDate, setTempStartDate] = useState(startDate.dateValue);

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'dismissed') {
      console.log('Date picker canceled');
      setStartDate(prev => ({
        ...prev,
        isDateVisible: false,
      }));
      return;
    }

    const currentDate = selectedDate || tempStartDate;
    setTempStartDate(currentDate);

    if (Platform.OS === 'android') {
      setStartDate({
        ...startDate,
        dateValue: currentDate,
        isDateVisible: false,
      });
      onCloseDatePicker(); // Trigger refetch logic
    }
  };

  const handleDateClose = () => {
    console.log('Date picker closed');
    setStartDate(prev => ({
      ...prev,
      dateValue: tempStartDate,
      isDateVisible: false,
    }));
    onCloseDatePicker();
  };

  const openGoogleMaps = (latitude, longitude) => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url).catch(err =>
      console.error('Error opening Google Maps:', err),
    );
  };
  const isLoadingData =
    isFetchingEmployees || isFetching || isLoadingEmployees || isLoading;
  const renderItem = ({item}) => {
    const {id, firstName, familyName, employeeNumber} = item;
    const attendanceData = employeesAttendance?.find(
      attendance => attendance?.employee?.id === id,
    );
    const days = attendanceData?.days || [];
    const attendanceForDay = days[Number(dayOfMonth) - 1] || {};
    const latitudeIn = attendanceForDay.latitudeIn || '-';
    const longitudeIn = attendanceForDay.longitudeIn || '-';
    const latitudeOut = attendanceForDay.latitudeOut || '-';
    const longitudeOut = attendanceForDay.longitudeOut || '-';
    const timeOff = attendanceForDay.timeOffType || '-';

    console.log(attendanceData, 'attendance data');
    console.log(attendanceForDay, 'attendance for day data');
    return (
      <View style={[{marginBottom: '5%', width: '100%'}, styles.container]}>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {employeeNumber || '-'}
              </Text>
              <Text style={[styles.dateText, {}]}>
                {i18next.t('attendance.empNumb')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText, {}]}>
                {i18next.t('attendance.empNumb')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {employeeNumber || '-'}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {firstName || '-'} {familyName || ''}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.name')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.name')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {firstName || '-'} {familyName || ''}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}>
          <View
            style={{
              paddingVertical: '1%',
              flexDirection: 'row',
              alignItems: 'center',
              marginEnd: 5,
            }}>
            {isArabic ? (
              <>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.start === '00:00:00'
                    ? '-'
                    : attendanceForDay.start ?? '-'}
                </Text>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.expClockIn')} :{' '}
                </Text>
              </>
            ) : (
              <>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.expClockIn')} :{' '}
                </Text>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.start === '00:00:00'
                    ? '-'
                    : attendanceForDay.start ?? '-'}
                </Text>
              </>
            )}
          </View>
          <Text>| </Text>
          <View
            style={{
              paddingVertical: '1%',
              flexDirection: 'row',
              alignItems: 'center',
              marginEnd: 5,
            }}>
            {isArabic ? (
              <>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.end === '00:00:00'
                    ? '-'
                    : attendanceForDay.end ?? '-'}
                </Text>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.expClockOut')} :{' '}
                </Text>
              </>
            ) : (
              <>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.expClockOut')} :{' '}
                </Text>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.end === '00:00:00'
                    ? '-'
                    : attendanceForDay.end ?? '-'}
                </Text>
              </>
            )}
          </View>
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}>
          <View
            style={{
              paddingVertical: '2%',
              flexDirection: 'row',
              alignItems: 'center',
              marginEnd: 5,
            }}>
            {isArabic ? (
              <>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.actualIn || '-'}
                </Text>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.actClockIn')} :{' '}
                </Text>
              </>
            ) : (
              <>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.actClockIn')} :{' '}
                </Text>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.actualIn || '-'}
                </Text>
              </>
            )}
          </View>
          <Text>| </Text>
          <View
            style={{
              paddingVertical: '2%',
              flexDirection: 'row',
              alignItems: 'center',
              marginEnd: 5,
            }}>
            {isArabic ? (
              <>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.actualOut || '-'}
                </Text>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.actClockOut')} :{' '}
                </Text>
              </>
            ) : (
              <>
                <Text style={{fontWeight: '600', color: '#000'}}>
                  {i18next.t('attendance.actClockOut')} :{' '}
                </Text>
                <Text style={{marginStart: 5, color: '#000'}}>
                  {attendanceForDay.actualOut || '-'}
                </Text>
              </>
            )}
          </View>
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.locationIn?.name || '-'}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.inLocation')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.inLocation')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 1,
                  color: '#000',
                }}>
                {attendanceForDay.locationIn?.name || '-'}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.locationOut?.name || '-'}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.outLocation')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.outLocation')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.locationOut?.name || '-'}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.actualIn && attendanceForDay.actualOut
                  ? calculateTimeDifference(
                      attendanceForDay.actualIn,
                      attendanceForDay.actualOut,
                    )
                  : '--:--'}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.WorkingHours')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.WorkingHours')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.actualIn && attendanceForDay.actualOut
                  ? calculateTimeDifference(
                      attendanceForDay.actualIn,
                      attendanceForDay.actualOut,
                    )
                  : '--:--'}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.actualIn && attendanceForDay.actualOut
                  ? calculateTimeDifference(
                      attendanceForDay.actualIn,
                      attendanceForDay.actualOut,
                    )
                  : '--:--'}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.WorkingHours')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.WorkingHours')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay.actualIn && attendanceForDay.actualOut
                  ? calculateTimeDifference(
                      attendanceForDay.actualIn,
                      attendanceForDay.actualOut,
                    )
                  : '--:--'}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {attendanceForDay?.timeOffType || '-'}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.timeOffStatus')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.timeOffStatus')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#666',
                }}>
                {attendanceForDay?.timeOffType || '-'}
              </Text>
            </>
          )}
        </View>
        <View style={{width: '100%', height: 1, backgroundColor: '#E7E7E7'}} />
        <View
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            alignSelf: 'center',
            justifyContent: 'space-evenly',
          }}>
          <View
            style={{
              paddingVertical: '2%',
              flexDirection: 'row',
              alignItems: 'center',
              marginEnd: 5,
            }}>
            {isArabic ? (
              <>
                <TouchableOpacity
                  style={[
                    styles.container,
                    {
                      backgroundColor:
                        latitudeIn !== '-' || longitudeIn !== '-'
                          ? '#4ab74b'
                          : '#D3D3D3',
                    },
                  ]}
                  onPress={() => openGoogleMaps(latitudeIn, longitudeIn)}
                  disabled={latitudeIn === '-' || longitudeIn === '-'}>
                  <Text style={{fontWeight: '600'}}>
                    {i18next.t('attendance.latitudeIn')}{' '}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={[
                    styles.container,
                    {
                      backgroundColor:
                        latitudeIn !== '-' || longitudeIn !== '-'
                          ? '#4ab74b'
                          : '#D3D3D3',
                    },
                  ]}
                  onPress={() => openGoogleMaps(latitudeIn, longitudeIn)}
                  disabled={latitudeIn === '-' || longitudeIn === '-'}>
                  <Text style={{fontWeight: '600'}}>
                    {i18next.t('attendance.latitudeIn')}{' '}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
          <Text>| </Text>
          <View
            style={{
              paddingVertical: '2%',
              flexDirection: 'row',
              alignItems: 'center',
              marginEnd: 5,
            }}>
            {isArabic ? (
              <>
                <TouchableOpacity
                  style={[
                    styles.container,
                    {
                      backgroundColor:
                        latitudeOut !== '-' || longitudeOut !== '-'
                          ? '#4ab74b'
                          : '#D3D3D3',
                    },
                  ]}
                  onPress={() => openGoogleMaps(latitudeOut, longitudeOut)}
                  disabled={latitudeOut === '-' || longitudeOut === '-'}>
                  <Text style={{fontWeight: '600'}}>
                    {i18next.t('attendance.latitudeOut')}{' '}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={[
                    styles.container,
                    {
                      backgroundColor:
                        latitudeOut !== '-' || longitudeOut !== '-'
                          ? '#4ab74b'
                          : '#D3D3D3',
                    },
                  ]}
                  onPress={() => openGoogleMaps(latitudeOut, longitudeOut)}
                  disabled={latitudeOut === '-' || longitudeOut === '-'}>
                  <Text style={{fontWeight: '600'}}>
                    {i18next.t('attendance.latitudeOut')}{' '}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
        <View style={{width: '100%', height: 1, backgroundColor: '#E7E7E7'}} />
      </View>
    );
  };

  return (
    <View style={{height: '100%'}}>
      {isLoadingData && (
        <ActivityIndicator
          color="#00ff00"
          size="large"
          style={{alignSelf: 'center', margin: 'auto'}}
        />
      )}
      {!isFetchingEmployees &&
      !isFetching &&
      isSuccess &&
      isSuccessEmployees &&
      !isLoadingEmployees ? (
        <>
          <View style={styles.containers}>
            <TouchableOpacity
              style={{width: '100%'}}
              onPress={() => {
                setStartDate({
                  ...startDate,
                  isDateVisible: true,
                });
              }}>
              <InputBase label={t('home.starting')} style={{}}>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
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
                textColor="#000"
                onTouchCancel={() => {}}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                value={tempStartDate || new Date()}
                // onChange={event => {
                //     dateHandler(event, setStartDate, startDate);
                // }}
                // value={startDate.dateValue || new Date()}
              />
            )}
            {/* {startDate.isDateVisible && <Button title="Close" onPress={handleDateClose} />} */}
            {closeDatePickerIosButtonAttendance(
              startDate,
              setStartDate,
              handleDateClose,
            )}
          </View>
          <FlatList
            contentContainerStyle={{
              width: '100%',
              marginTop: '5%',
            }}
            data={employeesReport || []}
            showsVerticalScrollIndicator={false}
            renderItem={renderItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
          />
        </>
      ) : null}
    </View>
  );
};

export default UsersAttendance;
