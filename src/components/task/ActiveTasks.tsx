import i18next, {t} from 'i18next';
import {
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Modal,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import {useEffect, useState} from 'react';
import LeftArrow from '../../assets/svg/left-arrow.svg';
import {useNavigation} from '@react-navigation/native';
import {
  taskApprove,
  useLinkFile,
  useUpdateSubTask,
} from '../../services/TaskService';
import appConfg from '../../../config';
import CustomButton from '../buttons/CustomButton';
import {useAuthState} from '../../context/AuthContext';
import {useAccountDetails} from '../../services/UserService';
import {
  DocumentUploadModal,
  FileUploadType,
} from '../upload/DocumentUploadModal';
import {useTaskFileUpload} from '../../hooks/UseTaskFileUpload';

interface Props {
  tasks: any;
  goBack?: () => void;
  refetch?: any;
  isMyTask?: boolean;
  isLoading?: boolean;
}

export default function ActiveTasks({
  tasks,
  goBack,
  refetch,
  isMyTask,
  isLoading,
}: Props) {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isIosFileModalOpen, setIsIosFileModalOpen] = useState(false);
  const [fileToUpload, setFileToUpload] = useState();
  const {mutateAsync: linkFile} = useLinkFile();

  const API_URL = appConfg.extra.apiUrl;

  const {
    fileInfo,
    fileToUploadList,
    fileUploadName,
    isFileUploading,
    permissionsGranted,
    setFileInfo,
  } = useTaskFileUpload({fileToUpload});

  const navigation = useNavigation();
  const {authToken} = useAuthState();
  const {data: UserDetails} = useAccountDetails();
  console.log(UserDetails, 'userDetails');

  useEffect(() => {
    const admin = UserDetails?.authorities?.includes('ROLE_BIZADMIN');
    setIsAdmin(admin);
  }, [UserDetails]);

  console.log(isAdmin, 'isAdmin');

  const openModal = (task: any) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedTask(null);
    setShowModal(false);
    setFileInfo(null);
  };

  const updateSubTaskMutation = useUpdateSubTask();

  const toggleSubtask = (index: number) => {
    const current = selectedTask.taskDetails[index];

    const newStatus = !current.completed;

    const updated = [...selectedTask.taskDetails];
    updated[index].completed = newStatus;
    setSelectedTask({...selectedTask, taskDetails: updated});

    updateSubTaskMutation.mutate(
      {
        taskId: selectedTask.id,
        subtaskId: current.id,
        status: newStatus,
      },
      {
        onSuccess: () => {
          refetch();

          console.log('Subtask updated!');
        },
        onError: (error: any) => {
          console.log('Update failed:', error);
        },
      },
    );
  };

  const downloadFile = async (id: any) => {
    let path = API_URL + '/file/' + id;
    console.log(path, 'path for download file ');
    Linking.openURL(path);
    return;
  };

  const handleApproveTask = async (id: number) => {
    try {
      const response = await taskApprove(id, authToken);
      Alert.alert('Task approved successfully!');
      refetch();
      console.log('Task approved:', response);
    } catch (err) {
      Alert.alert('fail to approve task!');
      console.log('Error approving task:', err);
    }
  };

  console.log(tasks, 'tasks');

  const getDoc = () => {
    setIsIosFileModalOpen(true);
  };

  const taskFileLink = async () => {
    if (!fileToUploadList) return;
    if (fileToUploadList.storeId) {
      try {
        const fileUploadPayload = {
          folder: '*',
          storeId: fileToUploadList.storeId,
          uploaded: fileToUploadList.uploaded,
          task: selectedTask,
        };
        console.log(fileUploadPayload);
        const res = await linkFile(fileUploadPayload);
        Alert.alert('File uploaded succesfully!');
        refetch();
        console.log(res);
      } catch (error) {
        Alert.alert('Error uploading file.');
        console.log(error, 'error in link file api call');
      }
    }
  };

  useEffect(() => {
    taskFileLink();
  }, [fileToUploadList]);

  console.log(fileToUploadList, 'filetoupload list');
  console.log(fileInfo, 'filetoupload info');

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        {isMyTask ? (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}>
            <Text style={styles.backText}>
              <LeftArrow />
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={goBack} style={styles.backButton}>
            <Text style={styles.backText}>
              <LeftArrow />
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.title}>
          {isMyTask
            ? `${i18next.t('taskManager.myTask')}`
            : `${i18next.t('taskManager.activeTasks')}`}
        </Text>
      </View>

      {tasks?.length === 0 && (
        <Text style={styles.noTasks}>No {isMyTask ? '' : 'active'} tasks.</Text>
      )}

      {isLoading ? (
        <ActivityIndicator
          color="#00ff00"
          size="large"
          style={{marginTop: '50%', marginBottom: '20%'}}
        />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <TouchableOpacity onPress={() => openModal(item)}>
              <View style={styles.taskCard}>
                <Text style={styles.taskTitle}>
                  {`${i18next.t('taskManager.name')}`} - {item?.taskName}
                </Text>

                {isMyTask ? (
                  <Text
                    style={[
                      styles.taskItem,
                      {color: item?.completionPercentage ? 'green' : 'red'},
                    ]}>
                    {`${i18next.t('taskManager.status')}`} -{' '}
                    {item?.completionPercentage === 100
                      ? 'Completed'
                      : 'Pending'}
                  </Text>
                ) : (
                  <Text style={styles.taskItem}>
                    {`${i18next.t('taskManager.assignedTo')}`} -{' '}
                    {item?.assignedTo}
                  </Text>
                )}

                <Text style={styles.taskItem}>
                  {`${i18next.t('taskManager.dueDate')}`} - {item?.dueDate}
                </Text>

                <Text style={styles.taskItem}>
                  {`${i18next.t('taskManager.approvedDate')}`} -{' '}
                  {item.approveDate}
                </Text>

                <Text style={styles.taskItem}>
                  {`${i18next.t('taskManager.priority')}`} - {item.priority}
                </Text>

                <Text style={styles.taskItem}>
                  {`${i18next.t('taskManager.completion')}`} -{' '}
                  {item.completionPercentage.toFixed(2)}
                </Text>

                {item?.approve === false &&
                isAdmin &&
                item?.completionPercentage === 100 ? (
                  <View style={{paddingBottom: 10}}>
                    <CustomButton
                      style={{
                        marginTop: 20,
                        height: 48,
                        paddingBottom: 10,
                        backgroundColor: '#4AB74B',
                      }}
                      title={`${i18next.t('taskManager.approve')}`}
                      onPress={() => {
                        handleApproveTask(item?.id);
                      }}
                    />
                  </View>
                ) : (
                  ''
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={closeModal}>
        <Pressable onPress={closeModal} style={styles.modalOverlay}>
          <Pressable onPress={() => {}} style={styles.modalBox}>
            <Text style={styles.modalTitle}>Task Details</Text>

            <View style={styles.headerRow}>
              <Text style={[styles.headerText, {flex: 1}]}>Status</Text>
              <Text style={[styles.headerText, {flex: 2}]}>Name</Text>
              <Text style={[styles.headerText, {flex: 2}]}>Description</Text>
            </View>

            {selectedTask?.taskDetails?.map((detail: any, index: number) => (
              <View key={index} style={styles.detailRow}>
                <TouchableOpacity
                  onPress={() => {
                    toggleSubtask(index);
                  }}
                  style={styles.checkbox}>
                  {detail.completed && (
                    <Text style={styles.checkboxTick}>✓</Text>
                  )}
                </TouchableOpacity>

                <Text style={styles.detailName}>{detail.name}</Text>
                <Text style={styles.detailDesc}>{detail.description}</Text>
              </View>
            ))}

            <Text style={styles.noteLabel}>Note:</Text>

            <View style={styles.noteBox}>
              <Text style={styles.noteText}>
                {selectedTask?.notes || 'No notes available'}
              </Text>
            </View>

            {selectedTask?.files?.length === 0 ? (
              ''
            ) : (
              <>
                <Text style={styles.filesLabel}>Files:</Text>
                <View style={styles.files}>
                  {selectedTask?.files.map((file: any, index: number) => (
                    <View style={styles.downloadBox} key={file.storeId}>
                      <Pressable onPress={() => downloadFile(file?.storeId)}>
                        <Text style={styles.downloadText}>
                          {selectedTask?.files?.length === 1
                            ? `Download file  ${`${file?.storeId.slice(0, 6)}`}`
                            : `Download file ${
                                index + 1
                              } ${`${file?.storeId.slice(0, 6)}`}`}
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              </>
            )}

            <Pressable
              onPress={() => getDoc()}
              style={{
                flexDirection: 'row',
                borderColor: '#4AB74B',
                borderWidth: 1,
                borderRadius: 8,
                padding: 10,
                marginTop: 10,
                marginBottom: 10,
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
              }}>
              <Text
                style={{
                  color: '#4AB74B',
                  fontWeight: '700',
                  fontFamily: 'poppins-reg',
                  fontSize: 16,
                  textAlign: 'center',
                  marginRight: isFileUploading ? 8 : 0,
                }}>
                {t<string>('docs.upload_file')}
              </Text>

              {isFileUploading && (
                <ActivityIndicator color="#00ff00" size="small" />
              )}
            </Pressable>

            {fileInfo?.name && (
              <>
                <Text style={{color: 'black'}}>File Uploaded :-</Text>
                <Text style={{color: 'blue', fontSize: 12}}>
                  {fileInfo && fileInfo?.name}
                </Text>
              </>
            )}
            <DocumentUploadModal
              isOpen={isIosFileModalOpen}
              setIsModalOpen={(isOpen: boolean) =>
                setIsIosFileModalOpen(isOpen)
              }
              uploadDoc={(fileToUpload: FileUploadType) =>
                setFileToUpload(fileToUpload)
              }
            />

            <View style={styles.buttonRow}>
              <TouchableOpacity
                onPress={() => {
                  console.log('SAVE', selectedTask);
                  closeModal();
                }}
                style={styles.saveButton}>
                <Text style={styles.saveText}>SAVE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={closeModal}
                style={styles.cancelButton}>
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, padding: 16},
  headerContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  backButton: {marginBottom: 16},
  backText: {fontSize: 16, color: 'gray'},

  title: {fontSize: 22, fontWeight: '600', marginBottom: 20, color: '#2E374A'},

  noTasks: {fontSize: 16, opacity: 0.6, color: '#2E374A', textAlign: 'center'},

  taskCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'gray',
  },
  taskTitle: {fontSize: 18, fontWeight: '500', color: '#2E374A'},
  taskItem: {marginTop: 6, opacity: 0.7, color: '#2E374A'},

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modalBox: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    elevation: 8,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#2E374A',
  },

  headerRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },

  headerText: {fontWeight: '600', color: '#2E374A'},

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: '#555',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#2E374A',
    marginRight: 12,
  },

  checkboxTick: {fontSize: 16, fontWeight: 'bold', color: '#2E374A'},

  detailName: {flex: 2, fontSize: 15, color: '#777'},
  detailDesc: {flex: 2, fontSize: 14, color: '#777'},

  noteLabel: {marginTop: 16, fontWeight: '700', fontSize: 16, color: 'black'},
  noteBox: {
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
  },
  noteText: {color: '#555'},

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },

  saveButton: {
    flex: 1,
    backgroundColor: '#41B06E',
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
    alignItems: 'center',
  },

  saveText: {color: 'white', fontWeight: '700', fontSize: 16},

  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#999',
    alignItems: 'center',
  },

  filesLabel: {
    color: 'black',
    marginTop: 16,
    fontWeight: '700',
    fontSize: 16,
  },

  downloadBox: {
    backgroundColor: '#41B06E',
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },

  downloadText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },

  files: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  cancelText: {color: '#555', fontWeight: '700', fontSize: 16},
});
