import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAccountDetails} from '../../services/UserService';
import i18next from 'i18next';
import {useGetTasksById} from '../../services/TaskService';
import {useAuthState} from '../../context/AuthContext';
import ActiveTasks from '../../components/task/ActiveTasks';

interface MyTasksProps {
  isEmployee?: boolean;
}

export default function MyTasks({isEmployee}: MyTasksProps) {
  const {user, authToken} = useAuthState();

  const {
    data: tasks,
    refetch,
    isLoading,
  } = useGetTasksById(user?.login ? user?.login.substring(1, 7) : null);
  console.log(tasks, 'tasks');

  return (
    <View style={styles.container}>
      <View>
        <View>
          <ActiveTasks
            tasks={tasks}
            isMyTask={isEmployee}
            refetch={refetch}
            isLoading={isLoading}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },

  centerView: {
    alignItems: 'center',
  },

  titleText: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    color: 'red',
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
