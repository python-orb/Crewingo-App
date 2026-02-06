import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppAvatarHeader from '../dashboard/AppAvatarHeader';
import i18next from 'i18next';
import CreateTask from '../../components/task/CreateTask';
import ArchivedTasks from '../../components/task/ArchivedTasks';
import ActiveTasks from '../../components/task/ActiveTasks';
import {useAccountDetails} from '../../services/UserService';
import {useGetTasks} from '../../services/TaskService';

export default function ManageTasks() {
  const [isCreateModelOpen, setCreateModelOpen] = useState(false);
  const [isArchivedTasksOpen, setIsArchivedTasksOpen] = useState(false);
  const [isActiveTasksOpen, setIsActiveTasksOpen] = useState(false);
  const [archivedTasks, setArchivedTasks] = useState(null);
  const [activeTasks, setActiveTasks] = useState(null);

  const {data: tasks, isLoading, refetch} = useGetTasks();

  useEffect(() => {
    if (tasks?.length == 0) return;
    const allArchivedTasks = tasks?.filter(
      (task: any) => task?.approve == true,
    );
    const allActiveTasks = tasks?.filter((task: any) => task?.approve == false);
    setArchivedTasks(allArchivedTasks);
    setActiveTasks(allActiveTasks);
  }, [tasks]);

  console.log(activeTasks, 'active tasks');
  console.log(archivedTasks, 'archived tasks');

  return (
    <View style={styles.container}>
      {isCreateModelOpen ? (
        <View>
          <CreateTask
            goBack={() => {
              setCreateModelOpen(false);
            }}
            refetch={refetch}
          />
        </View>
      ) : isArchivedTasksOpen ? (
        <View>
          <ArchivedTasks
            tasks={archivedTasks}
            goBack={() => {
              setIsArchivedTasksOpen(false);
            }}
          />
        </View>
      ) : isActiveTasksOpen ? (
        <View>
          <ActiveTasks
            tasks={activeTasks}
            isLoading={isLoading}
            goBack={() => {
              setIsActiveTasksOpen(false);
            }}
            refetch={refetch}
          />
        </View>
      ) : (
        <View>
          <View style={styles.centerView}>
            <Text style={styles.titleText}>
              {`${i18next.t('taskManager.title')}`}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => setCreateModelOpen(true)}>
            <Text style={styles.cardText}>
              {`${i18next.t('taskManager.createTask')}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => setIsArchivedTasksOpen(true)}>
            <Text style={styles.cardText}>
              {`${i18next.t('taskManager.archivedTasks')}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cardButton}
            onPress={() => setIsActiveTasksOpen(true)}>
            <Text style={styles.cardText}>
              {`${i18next.t('taskManager.activeTasks')}`}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },

  centerView: {
    alignItems: 'center',
    marginVertical: 10,
  },

  titleText: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#2E374A',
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
