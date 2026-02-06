import {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {monthsFilter, yearsFilter} from '../../../utils/AttendanceFilterTypes';
import AttendanceCustomPicker from '../../../components/attendance/AttendanceCustomPicker';
import {useAuthState} from '../../../context/AuthContext';
import {useGetEmployeeAttendace} from '../../../services/EmployeeService';
import {
  tabLabelStyle,
  tabStyle,
} from '../../../screens/taskManager/TaskManager';
import Requests from './Requests';
import Violations from './Violations';
import i18next from 'i18next';

export default function MyRequests() {
  const {user, authToken} = useAuthState();
  const [requests, setRequests] = useState();
  const [violations, setViolations] = useState();
  const [selectedTab, setSelectedTab] = useState('requests');

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();
  const [selectedMonth, setSelectedMonth] = useState<number | null>(
    currentMonth,
  );
  const [selectedYear, setSelectedYear] = useState<number | null>(currentYear);
  const {
    data: employeeAtendance,
    isFetching,
    isSuccess,
    refetch,
  } = useGetEmployeeAttendace(
    user.login ? user.login.substring(1, 7) : null,
    selectedYear || currentYear,
    selectedMonth || currentMonth,
  );

  useEffect(() => {
    refetch();
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    if (isFetching) return;
    if (employeeAtendance?.days?.length < 0) return;
    const allRequests = employeeAtendance?.days
      ?.filter((attendance: any) => attendance?.permissionDTOList?.length > 0)
      .flatMap((data: any) => data?.permissionDTOList)
      .filter((data: any) => data.decision !== 'Registered');

    const allViolations = employeeAtendance?.days
      ?.filter((attendance: any) => attendance?.violationDTOList?.length > 0)
      .flatMap((data: any) => data?.violationDTOList)
      .filter((data: any) => data.decision !== 'Registered');

    setRequests(allRequests);
    setViolations(allViolations);
  }, [currentYear, currentMonth, employeeAtendance]);

  console.log(violations, 'employee attendance');

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView nestedScrollEnabled={true}>
        <View style={styles.filterContainer}>
          <View style={styles.filter}>
            <AttendanceCustomPicker
              selectedValue={selectedMonth}
              values={monthsFilter}
              label={'select month'}
              labelValue={String(selectedMonth)}
              setSelectedValue={setSelectedMonth}
            />
          </View>
          <View style={styles.filter}>
            <AttendanceCustomPicker
              selectedValue={selectedYear}
              values={yearsFilter}
              label={'select month'}
              labelValue={String(selectedYear)}
              setSelectedValue={setSelectedYear}
            />
          </View>
        </View>

        <View style={styles.tabs}>
          <Pressable
            onPress={() => setSelectedTab('requests')}
            style={tabStyle(selectedTab === 'requests')}>
            <Text style={tabLabelStyle(selectedTab === 'requests')}>
              {i18next.t<string>('attendance.requests')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedTab('violations')}
            style={tabStyle(selectedTab === 'violations')}>
            <Text
              style={tabLabelStyle(selectedTab === 'violations')}
              onPress={() => setSelectedTab('violations')}>
              {i18next.t<string>('attendance.violations')}
            </Text>
          </Pressable>
        </View>
        {isFetching ? (
          <ActivityIndicator color="#00ff00" size="small" />
        ) : (
          <View>
            {selectedTab === 'requests' ? (
              <Requests requests={requests} />
            ) : (
              <Violations violations={violations} />
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 10,
    paddingHorizontal: 16,
  },
  filter: {
    flex: 1,
  },
  tabs: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 30,
    alignItems: 'center',
  },
});
