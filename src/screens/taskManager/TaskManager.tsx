import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ViewStyle,
  TextStyle,
  ScrollView,
} from 'react-native';
import i18next from 'i18next';
import MyTasks from './MyTasks';
import ManageTasks from './ManageTasks';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAccountDetails} from '../../services/UserService';
import {useNavigation} from '@react-navigation/native';
import LeftArrow from '../../assets/svg/left-arrow.svg';

export const tabStyle = (selected: boolean): ViewStyle => ({
  height: 40,
  width: '35%',
  alignItems: 'center',
  borderBottomWidth: 2,
  borderBottomColor: selected ? '#4AB74B' : '#fff',
});

export const tabLabelStyle = (selected: boolean): TextStyle => ({
  fontFamily: 'poppins-reg',
  fontSize: 16,
  lineHeight: 18,
  fontWeight: '500',
  color: selected ? '#4AB74B' : '#919CB4',
  textAlign: 'center',
});

export default function TaskManager() {
  const [isCreateModelOpen, setCreateModelOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'manageTasks' | 'myTasks'>(
    'manageTasks',
  );
  const navigation = useNavigation();

  const {data: AccountDetails} = useAccountDetails();
  const isEmployee =
    AccountDetails?.authorities?.includes('ROLE_EMPLOYEE') &&
    AccountDetails?.authorities.length === 1;

  console.log(isEmployee, 'isEmployee');
  console.log(AccountDetails, 'accont details');

  return (
    <SafeAreaView>
      <ScrollView nestedScrollEnabled={true}>
        {isEmployee ? (
          ''
        ) : (
          <Pressable
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <LeftArrow />
          </Pressable>
        )}
        {isEmployee ? null : (
          <View style={styles.tabs}>
            <Pressable
              onPress={() => setSelectedTab('manageTasks')}
              style={tabStyle(selectedTab === 'manageTasks')}>
              <Text style={tabLabelStyle(selectedTab === 'manageTasks')}>
                {i18next.t<string>('taskManager.manageTasks')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSelectedTab('myTasks')}
              style={tabStyle(selectedTab === 'myTasks')}>
              <Text
                style={tabLabelStyle(selectedTab === 'myTasks')}
                onPress={() => setSelectedTab('myTasks')}>
                {i18next.t<string>('taskManager.myTask')}
              </Text>
            </Pressable>
          </View>
        )}

        <View>
          {isEmployee ? (
            <MyTasks isEmployee={true} />
          ) : selectedTab === 'manageTasks' ? (
            <ManageTasks />
          ) : (
            <MyTasks isEmployee={true} />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    paddingHorizontal: 16,
  },
  backButton: {
    height: 20,
    width: 20,
    paddingHorizontal: 30,
  },
  tabs: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 30,
    alignItems: 'center',
  },
  centerView: {
    alignItems: 'center',
    // marginVertical: 10,
  },
  titleText: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cardButton: {
    backgroundColor: '#F7F7F7',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D3D6DE',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  cardText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3540',
    textAlign: 'center',
  },
});
