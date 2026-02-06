import {createNativeStackNavigator} from '@react-navigation/native-stack';
import * as React from 'react';
import {StyleSheet} from 'react-native';
import AttendanceScreen from '../../screens/Attendance';
import AttendanceScreens from '../../screens/Attendance/AttendanceScreens';
import TimeCardScreen from '../../screens/Attendance/TimeCard';
import {useAccountDetails} from '../../services/UserService';
import EmpAttendanceScreens from '../../screens/Attendance/EmpAttendanceScreens';

interface AttendanceStackProps {}
const stack = createNativeStackNavigator();
const AttendanceStack = (props: AttendanceStackProps) => {
  const {data} = useAccountDetails();
  return (
    <stack.Navigator
      screenOptions={{
        contentStyle: {
          backgroundColor: '#FFFFFF',
          height: '100%',
        },
      }}>
      <stack.Screen
        name="Atendance"
        component={
          data?.authorities?.length > 1
            ? AttendanceScreens
            : EmpAttendanceScreens
        }
        options={{headerShown: false}}
      />
      <stack.Screen
        name="TimeCard"
        component={TimeCardScreen}
        options={{headerShown: false}}
      />
    </stack.Navigator>
  );
};

export default AttendanceStack;

const styles = StyleSheet.create({
  container: {},
});
