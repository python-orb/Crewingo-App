import i18next from 'i18next';
import {
  Text,
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  Linking,
} from 'react-native';
import {useState} from 'react';
import LeftArrow from '../../assets/svg/left-arrow.svg';
import appConfg from '../../../config';

interface Props {
  tasks: any;
  goBack: () => void;
}

export default function ArchivedTasks({tasks, goBack}: Props) {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);

  const API_URL = appConfg.extra.apiUrl;

  const openModal = (task: any) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedTask(null);
    setShowModal(false);
  };

  const downloadFile = async (id: any) => {
    let path = API_URL + '/file/' + id;
    console.log(path, 'path for download file');
    Linking.openURL(path);
    return;
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Text style={styles.backIcon}>
            <LeftArrow />
          </Text>
        </TouchableOpacity>

        <Text style={styles.title}>
          {`${i18next.t('taskManager.archivedTasks')}`}
        </Text>
      </View>

      {tasks?.length === 0 && (
        <Text style={styles.noTasks}>No archived tasks.</Text>
      )}

      <FlatList
        data={tasks}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => (
          <TouchableOpacity onPress={() => openModal(item)}>
            <View style={styles.taskCard}>
              <Text style={styles.taskTitle}>
                {`${i18next.t('taskManager.name')}`} - {item.taskName}
              </Text>

              <Text style={styles.taskItem}>
                {`${i18next.t('taskManager.assignedTo')}`} - {item.assignedTo}
              </Text>

              <Text style={styles.taskItem}>
                {`${i18next.t('taskManager.dueDate')}`} - {item.dueDate}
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
                {item.completionPercentage}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <Modal
        visible={showModal}
        transparent
        animationType="fade"
        onRequestClose={closeModal}>
        <Pressable onPress={closeModal} style={styles.modalOverlay}>
          <Pressable onPress={() => {}} style={styles.modalBox}>
            <Text style={styles.modalTitle}>Task Details</Text>

            <View style={styles.headerRowModal}>
              <Text style={[styles.headerText, {flex: 1}]}>Name</Text>
              <Text style={[styles.headerText, {flex: 1}]}>Description</Text>
            </View>

            {selectedTask?.taskDetails?.map((detail: any, index: number) => (
              <View key={index} style={styles.detailRow}>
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
                            ? 'Download'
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

            <View style={styles.buttonRow}>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Text style={styles.closeText}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  backButton: {
    marginBottom: 16,
  },

  backIcon: {
    fontSize: 16,
  },

  title: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
    color: '#2E374A',
  },

  noTasks: {
    fontSize: 16,
    opacity: 0.6,
    color: '#2E374A',
    textAlign: 'center',
  },

  taskCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'gray',
  },

  taskTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#2E374A',
  },

  taskItem: {
    marginTop: 6,
    opacity: 0.7,
    color: '#2E374A',
  },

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

  headerRowModal: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },

  headerText: {
    fontWeight: '600',
    color: '#2E374A',
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },

  detailName: {
    flex: 1,
    fontSize: 15,
    color: '#777',
  },

  detailDesc: {
    flex: 1,
    fontSize: 14,
    color: '#777',
  },

  noteLabel: {
    marginTop: 16,
    fontWeight: '700',
    fontSize: 16,
    color: 'black',
  },

  noteBox: {
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
  },

  noteText: {
    color: '#555',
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

  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },

  closeButton: {
    flex: 1,
    backgroundColor: '#41B06E',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  closeText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});
