import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuthState} from '../../context/AuthContext';
import i18next from '../../assets/i18n/i18n';
import AppAvatarHeader from '../../screens/dashboard/AppAvatarHeader';
import AttendanceScreen from './';
import {RootTabScreenProps} from '../../../types';
import PermissionRequests from './PermissionRequests';
import UsersAttendance from './UsersAttendance';
import {
  EmployeePosition,
  OfficeLocation,
  EmployeeMultiple,
  Position,
  Tab,
} from './types';
import MyRequests from './myRequests/MyRequests';

interface AttendanceScreenProps {
  navigation: any;
  route: any;
  employeePosition: EmployeePosition;
  employeeOffices: OfficeLocation[];
  employeegetmultiple: EmployeeMultiple | null;
  deviceId: string;
  setDeviceId: (deviceId: string) => void;
  buttonDisabled: boolean;
  setButtonDisabled: (disabled: boolean) => void;
  handleAnyLocationClockInOut: (coords: Position) => void;
  handleUpdatedClockInOut: (data: any) => void;
  handleMutateError: (error: any) => void;
}

const styles = StyleSheet.create({
  tabs: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingLeft: 30,
    paddingRight: 30,
    paddingTop: 30,
    paddingBottom: 10,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  tab: selected => ({
    height: 25,
    // marginEnd: "3%",
    // width: "35%",
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: selected ? '#4AB74B' : '#fff',
  }),
  tab_label: selected => ({
    fontFamily: 'poppins-reg',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '500',
    color: selected ? '#4AB74B' : '#919CB4',
    textAlign: 'center',
  }),
  selectedLine: {
    width: 50,
    backgroundColor: 'green',
    height: 2,
  },
  deselectedLine: {
    width: 40,
    backgroundColor: '#EBEFF2',
    height: 2,
  },
});

function AttendanceScreens({navigation}: RootTabScreenProps<'MyAttendance'>) {
  const [isLoading, setIsLoading] = useState(false);
  const {user} = useAuthState();
  const [selectedTab, setSelectedTab] = useState<Tab>('MyAttendance');

  const handleAnyLocationClockInOut = (coords: Position) => {
    // TODO: Implement handler
  };

  const handleUpdatedClockInOut = (data: any) => {
    // TODO: Implement handler
  };

  const handleMutateError = (error: any) => {
    // TODO: Implement error handler
  };

  const renderTabButtons = () => {
    return (
      <>
        <View style={styles.tabs}>
          <Pressable
            onPress={() => setSelectedTab('MyAttendance')}
            style={styles.tab(selectedTab === 'MyAttendance')}>
            <Text style={styles.tab_label(selectedTab === 'MyAttendance')}>
              {i18next.t<string>('home.MyAttendance')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedTab('PermissionRequests')}
            style={[
              styles.tab(selectedTab === 'PermissionRequests'),
              {marginStart: '5%'},
            ]}>
            <Text
              style={styles.tab_label(selectedTab === 'PermissionRequests')}
              onPress={() => setSelectedTab('PermissionRequests')}>
              {i18next.t<string>('home.PermissionRequests')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedTab('EmployeeAttendance')}
            style={[
              styles.tab(selectedTab === 'EmployeeAttendance'),
              // {marginStart: '5%'},
            ]}>
            <Text
              style={styles.tab_label(selectedTab === 'EmployeeAttendance')}
              onPress={() => setSelectedTab('EmployeeAttendance')}>
              {i18next.t<string>('home.EmployeeAttendance')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSelectedTab('MyRequests')}
            style={[
              styles.tab(selectedTab === 'MyRequests'),
              {marginTop: '12%', marginLeft: '5%'},
            ]}>
            <Text
              style={styles.tab_label(selectedTab === 'MyRequests')}
              onPress={() => setSelectedTab('MyRequests')}>
              {i18next.t<string>('home.MyRequests')}
            </Text>
          </Pressable>
          {/* <Pressable onPress={() => setSelectedTab("history")} style={styles.tab(selectedTab === "history")}>
                        <Text
                            style={styles.tab_label(selectedTab === "history")}
                            onPress={() => setSelectedTab("history")}>
                            {i18next.t<string>("home.leaves_history")}
                        </Text>
                    </Pressable> */}
        </View>
        <View style={{marginRight: 5, marginLeft: 5, flex: 1, marginTop: 0}}>
          <View style={{flex: 1, marginBottom: 10}}>
            {selectedTab === 'MyAttendance' ? (
              <AttendanceScreen setIsLoading={setIsLoading} />
            ) : selectedTab === 'PermissionRequests' ? (
              <PermissionRequests />
            ) : selectedTab === 'MyRequests' ? (
              <MyRequests />
            ) : (
              <UsersAttendance />
            )}
          </View>
        </View>
      </>
    );
  };

  // const renderContent = () => {
  //     switch (selectedTab) {
  //         case "MyAttendance":
  //             return (
  //                 <AttendanceScreen
  //                     navigation={navigation}
  //                     route={{ key: "MyAttendance" }}
  //                     employeePosition={user.employeePosition || { office: undefined, officeId: undefined }}
  //                     employeeOffices={user.employeeOffices || []}
  //                     employeegetmultiple={user.employeegetmultiple || null}
  //                     deviceId=""
  //                     setDeviceId={() => { }}
  //                     buttonDisabled={false}
  //                     setButtonDisabled={() => { }}
  //                     handleAnyLocationClockInOut={handleAnyLocationClockInOut}
  //                     handleUpdatedClockInOut={handleUpdatedClockInOut}
  //                     handleMutateError={handleMutateError}
  //                 />
  //             );
  //         case "PermissionRequests":
  //             return <PermissionRequests />;
  //         case "UsersAttendance":
  //             return <UsersAttendance />;
  //         default:
  //             return null;
  //     }
  // };

  return (
    <>
      <SafeAreaView style={{flex: 1}}>
        <View style={{marginTop: 10, flex: 1}}>
          <AppAvatarHeader />
          {renderTabButtons()}
        </View>
      </SafeAreaView>
    </>
  );
}

export default AttendanceScreens;
