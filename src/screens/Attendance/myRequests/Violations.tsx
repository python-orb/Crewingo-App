import i18next from 'i18next';
import {Text, View, FlatList, TouchableOpacity, StyleSheet} from 'react-native';
import {useState} from 'react';

interface Props {
  violations: any;
  goBack?: () => void;
}

export default function Violations({violations, goBack}: Props) {
  console.log(violations, 'dataaaaa');
  const list = Array.isArray(violations) ? violations : [];

  return (
    <View style={styles.container}>
      {list?.length === 0 ? (
        <Text style={styles.noTasks}>
          {i18next.t<string>('attendance.noData')}
        </Text>
      ) : (
        <FlatList
          data={violations}
          keyExtractor={item => item.id.toString()}
          renderItem={({item}) => (
            <TouchableOpacity>
              <View style={styles.taskCard}>
                <Text style={styles.taskTitle}>
                  {i18next.t<string>('attendance.day')} - {item?.day?.startsOn}
                </Text>

                <Text style={styles.taskItem}>
                  {i18next.t<string>('attendance.violationType')} - {item?.type}
                </Text>

                <Text style={styles.taskItem}>
                  {i18next.t<string>('attendance.time')} -{' '}
                  {item?.violatedMinutes}
                </Text>

                <Text style={styles.taskItem}>
                  {i18next.t<string>('attendance.status')} - {item?.decision}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {padding: 16},

  backButton: {marginBottom: 16},
  backText: {fontSize: 16, color: 'gray'},

  title: {fontSize: 22, fontWeight: '600', marginBottom: 20},

  noTasks: {fontSize: 16, opacity: 0.6, color: 'black', textAlign: 'center'},

  taskCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'gray',
  },
  taskTitle: {fontSize: 18, fontWeight: '500', color: '#2E374A'},
  taskItem: {marginTop: 6, opacity: 0.7, color: '#2E374A'},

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
    marginRight: 12,
  },

  checkboxTick: {fontSize: 16, fontWeight: 'bold'},

  detailName: {flex: 2, fontSize: 15, color: '#2E374A'},
  detailDesc: {flex: 2, fontSize: 14, color: '#777'},

  noteLabel: {marginTop: 16, fontWeight: '700', fontSize: 16},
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

  cancelText: {color: '#555', fontWeight: '700', fontSize: 16},
});
