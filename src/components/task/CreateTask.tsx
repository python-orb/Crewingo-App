import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import RNDateTimePicker from '@react-native-community/datetimepicker';
import CustomButton from '../../components/buttons/CustomButton';
import DocsCutsomPicker from '../../components/inputs/form/CustomPicker';
import InputBase from '../../components/inputs/InputBase';
import i18next, {t} from 'i18next';
import {useGetEmployees} from '../../services/EmployeeService';
import {
  getFileInfo,
  useCreateTask,
  useLinkFile,
} from '../../services/TaskService';
import LeftArrow from '../../assets/svg/left-arrow.svg';
import {
  DocumentUploadModal,
  FileUploadType,
} from '../upload/DocumentUploadModal';
import {check, PERMISSIONS, request} from 'react-native-permissions';
import {useUploadDocument} from '../../services/UploadService';
import {useAuthState} from '../../context/AuthContext';
import Upload from '../../assets/svg/upload.svg';

export default function CreateTask({goBack, refetch}: any) {
  const [taskName, setTaskName] = useState('');
  const [priority, setPriority] = useState(null);
  const [dueDate, setDueDate] = useState(null);
  const [assignedTo, setAssignedTo] = useState(null);
  const [taskDetails, setTaskDetails] = useState([{name: '', description: ''}]);
  const [notes, setNotes] = useState('');
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [isIosFileModalOpen, setIsIosFileModalOpen] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);
  const [fileUploadName, setFileUploadName] = useState<string | null>(null);
  const [fileToUploadList, setFileToUploadList] = useState<any>();

  const [permissionsGranted, setPermissionsGranted] = useState(false);

  const {data: employees, isLoading, isSuccess} = useGetEmployees();
  const createTaskMutation = useCreateTask();
  const {mutateAsync: linkFile} = useLinkFile();

  const {authToken} = useAuthState();

  const {
    isLoading: isFileUploading,
    mutateAsync: uploadAsync,
    error: uploadError,
  } = useUploadDocument();

  const employeeOptions = React.useMemo(() => {
    if (!isSuccess || !employees) {
      return [];
    }

    return employees.map((emp: any) => ({
      label: `${emp.employeeNumber ? emp.employeeNumber : ''} - ${
        emp.firstName
      } ${emp.familyName}`,
      value: emp.id,
    }));
  }, [employees, isSuccess]);

  const PRIORITY_LIST = [
    {label: 'Low', value: 'LOW'},
    {label: 'Medium', value: 'MEDIUM'},
    {label: 'High', value: 'HIGH'},
  ];

  const closeIosFileModal = () => {
    Platform.OS === 'ios' && setIsIosFileModalOpen(false);
  };

  const checkPermissions = async () => {
    const cameraPermission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;
    const photoPermission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.PHOTO_LIBRARY
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

    try {
      const cameraResult = await check(cameraPermission);
      const photoResult = await check(photoPermission);

      if (cameraResult === 'granted' && photoResult === 'granted') {
        setPermissionsGranted(true);
      } else {
        const [cameraStatus, photoStatus] = await Promise.all([
          request(cameraPermission),
          request(photoPermission),
        ]);

        setPermissionsGranted(
          cameraStatus === 'granted' && photoStatus === 'granted',
        );
      }
    } catch (error) {
      console.error('Error checking permissions:', error);
      setPermissionsGranted(false);
    }
  };

  useEffect(() => {
    checkPermissions();
  }, []);

  const addTaskDetail = () => {
    setTaskDetails([...taskDetails, {name: '', description: ''}]);
  };

  const updateTaskDetail = (index: number, key: number, value: any) => {
    const updated = [...taskDetails];
    updated[index][key] = value;
    setTaskDetails(updated);
  };

  const onDateChange = (event: any, selectedDate: any) => {
    setIsDatePickerVisible(false);
    if (selectedDate) setDueDate(selectedDate);
  };

  const validateForm = () => {
    if (!taskName.trim()) {
      Alert.alert('Error', 'Please enter a task name');
      return false;
    }
    if (!priority) {
      Alert.alert('Error', 'Please select a priority');
      return false;
    }
    if (!dueDate) {
      Alert.alert('Error', 'Please select a due date');
      return false;
    }
    if (!assignedTo) {
      Alert.alert('Error', 'Please assign the task to an employee');
      return false;
    }

    const validTaskDetails = taskDetails.filter(
      detail => detail.name.trim() !== '',
    );
    if (validTaskDetails.length === 0) {
      Alert.alert('Error', 'Please add at least one task detail with a name');
      return false;
    }

    return true;
  };

  const uploadDocRequest = async (fileToUpload: FileUploadType) => {
    try {
      console.log(fileToUpload, 'file to upload');

      const res: any = await uploadAsync(fileToUpload);

      setFileUploadName(fileToUpload.name || '');

      const newUpload = {
        storeId: res?.link.substring(10),
        uploaded: new Date().toISOString(),
      };

      const fileInfoRes = await getFileInfo(newUpload.storeId, authToken);
      console.log(fileInfoRes, 'file info res');

      setFileToUploadList(newUpload);
      setFileInfo(fileInfoRes);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    const validTaskDetails = taskDetails
      .filter(detail => detail.name.trim() !== '')
      .map(detail => ({
        name: detail.name,
        description: detail.description,
        completed: false,
      }));

    const payload = {
      taskName: taskName.trim(),
      dueDate: dueDate.toISOString(),
      taskDetails: validTaskDetails,
      notes: notes.trim(),
      completed: false,
      assignedTo: assignedTo,
      priority: priority,
    };

    try {
      const response = await createTaskMutation.mutateAsync(payload);

      console.log(response, 'response from create task');

      if (isSuccess) {
        refetch();
      }

      if (response) {
        Alert.alert('Success', 'Task created successfully', [
          {
            text: 'OK',
            onPress: () => goBack(),
          },
        ]);
      }

      console.log(response, 'response from the create task.');

      if (!fileToUploadList) return;
      if (fileToUploadList.storeId) {
        try {
          const fileUploadPayload = {
            folder: '*',
            storeId: fileToUploadList.storeId,
            uploaded: fileToUploadList.uploaded,
            task: response,
          };
          console.log(fileUploadPayload);
          const res = await linkFile(fileUploadPayload);
          console.log(res);
        } catch (error) {
          console.log(error, 'error in link file api call');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create task. Please try again.');
      console.error('Task creation error:', error);
    }
  };

  const getDoc = () => {
    setIsIosFileModalOpen(true);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={goBack} style={styles.headerBack}>
          <Text style={styles.headerBackText}>
            <LeftArrow /> {`${i18next.t('taskManager.createTask')}`}
          </Text>
        </TouchableOpacity>

        <Text onPress={goBack} style={styles.cancelText}>
          {`${i18next.t('cancel')}`}
        </Text>
      </View>
      <View style={styles.topLine} />

      {/* FORM */}
      <View style={styles.formContainer}>
        <InputBase label={`${i18next.t('taskManager.name')}`}>
          <TextInput
            style={styles.input}
            placeholder={t('taskManager.name')}
            onChangeText={setTaskName}
            value={taskName}
          />
        </InputBase>

        {/* Priority */}
        <View style={styles.itemRow}>
          <DocsCutsomPicker
            label={`${i18next.t('taskManager.priority')}`}
            labelValue={t('taskManager.select')}
            selectedValue={priority}
            setSelectedValue={setPriority}
            values={PRIORITY_LIST}
          />
        </View>

        {/* Due Date */}
        <TouchableOpacity onPress={() => setIsDatePickerVisible(true)}>
          <InputBase label={`${i18next.t('taskManager.dueDate')}`}>
            <View style={styles.dateRow}>
              <Text style={styles.dateText}>
                {dueDate
                  ? dueDate.toDateString()
                  : t('taskManager.select_date')}
              </Text>
            </View>
          </InputBase>
        </TouchableOpacity>

        {isDatePickerVisible && (
          <RNDateTimePicker
            mode="date"
            value={dueDate || new Date()}
            onChange={onDateChange}
          />
        )}

        {/* Assigned Employees */}
        <DocsCutsomPicker
          label={`${i18next.t('taskManager.assignedTo')}`}
          labelValue={
            isLoading
              ? t('taskManager.loading')
              : t('taskManager.select_employees')
          }
          selectedValue={assignedTo}
          setSelectedValue={setAssignedTo}
          values={employeeOptions}
          disabled={isLoading}
        />

        <Text style={styles.sectionTitle}>
          {`${i18next.t('taskManager.details')}`}
        </Text>

        {taskDetails.map((detail, index) => (
          <View key={index} style={styles.taskDetailBox}>
            <InputBase label={`${i18next.t('taskManager.name')}`}>
              <TextInput
                style={styles.input}
                value={detail.name}
                onChangeText={text => updateTaskDetail(index, 'name', text)}
              />
            </InputBase>
            <InputBase label={`${i18next.t('taskManager.description')}`}>
              <TextInput
                style={styles.input}
                value={detail.description}
                onChangeText={text =>
                  updateTaskDetail(index, 'description', text)
                }
              />
            </InputBase>
          </View>
        ))}

        <TouchableOpacity onPress={addTaskDetail} style={styles.addDetailBtn}>
          <Text style={styles.addDetailText}>
            {`${i18next.t('taskManager.addTask')}`}
          </Text>
        </TouchableOpacity>

        <InputBase label={t('taskManager.notes')}>
          <TextInput
            style={styles.notesInput}
            multiline
            value={notes}
            onChangeText={setNotes}
          />
        </InputBase>
        <View
          style={{
            borderColor: '#4AB74B',
            borderStyle: 'dashed',
            borderWidth: 1,
            borderRadius: 10,
            marginTop: 20,
            padding: 10,
          }}>
          <Text style={{color: '#919CB4', fontSize: 12, fontWeight: '700'}}>
            {t<string>('docs.attach')}
          </Text>
          <Pressable
            onPress={() => getDoc()}
            style={{
              display: 'flex',
              flexDirection: 'row',
              borderColor: '#4AB74B',
              borderStyle: 'solid',
              borderWidth: 1,
              borderRadius: 8,
              alignSelf: 'center',
              padding: 10,
              paddingRight: 40,
              paddingLeft: 40,
              marginTop: 10,
              marginBottom: 10,
            }}>
            <Upload style={{marginEnd: 10}} />
            <Text
              style={{
                color: '#4AB74B',
                fontWeight: '700',
                fontFamily: 'poppins-reg',
                fontSize: 16,
              }}>
              {t<string>('docs.upload_file')}
            </Text>
            {isFileUploading && (
              <ActivityIndicator color="#00ff00" size="small" />
            )}
          </Pressable>
        </View>
        {fileInfo?.name && (
          <>
            <Text style={{color: 'black'}}>File Uploaded:-</Text>
            <Text style={{color: 'blue'}}>{fileInfo?.name}</Text>
          </>
        )}
        <DocumentUploadModal
          isOpen={isIosFileModalOpen}
          setIsModalOpen={(isOpen: boolean) => setIsIosFileModalOpen(isOpen)}
          uploadDoc={(fileToUpload: FileUploadType) =>
            uploadDocRequest(fileToUpload)
          }
        />

        <CustomButton
          title={
            createTaskMutation.isLoading
              ? t('taskManager.creating')
              : t('taskManager.createTask')
          }
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={createTaskMutation.isLoading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {backgroundColor: '#fff', marginBottom: 50},
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 5,
    paddingBottom: 20,
  },
  headerBack: {flexDirection: 'row', alignItems: 'center'},
  headerBackText: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 10,
  },
  cancelText: {
    color: '#919CB4',
    fontSize: 12,
    fontWeight: '700',
  },
  topLine: {height: 1, backgroundColor: '#EBEFF2'},
  formContainer: {padding: 10, flexDirection: 'column', gap: 10},
  input: {color: '#000'},
  itemRow: {},
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
  },
  dateText: {color: '#919CB4'},
  sectionTitle: {
    marginTop: 20,
    fontWeight: '700',
    fontSize: 16,
    color: '#000',
  },
  taskDetailBox: {
    marginTop: 20,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EBEFF2',
    borderRadius: 10,
  },
  addDetailBtn: {
    backgroundColor: '#4AB74B',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 15,
  },
  addDetailText: {color: '#fff', fontWeight: '700'},
  notesInput: {
    height: 100,
    textAlignVertical: 'top',
    color: '#000',
  },
  submitBtn: {
    marginTop: 30,
    backgroundColor: '#4AB74B',
    height: 48,
  },
});
