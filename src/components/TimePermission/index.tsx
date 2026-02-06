import CustomButton from '../../components/buttons/CustomButton';
import InputBase from '../../components/inputs/InputBase';
import Colors from '../../constants/Colors';
import i18next, {t} from 'i18next';
import * as React from 'react';
import {Alert, Keyboard, TextInput, View} from 'react-native';
import {Text} from 'react-native-paper';
import useAxios from '../../utils/AxiosInstance';
import {containsOnlyNumbers} from '../../utils/helperFunctions';
import appConfg from '../../../config';
import styles from './style';

interface TimePermissionProps {
  permission: string;
  day: any;
  setIsLoading?: any;
  closeAllSheets: () => void;
}

const TimePermission = (props: TimePermissionProps) => {
  const [minutes, setMinutes] = React.useState({value: '', error: ''});
  const [note, setNotes] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const {axiosApiInstance} = useAxios();
  const API_URL = appConfg.extra.apiUrl + '/attendance/permission/request';

  const handleMinutesChange = text => {
    if (text == '') {
      setMinutes({
        value: '',
        error: t<string>('time_card.permissions.empty_minutes_error'),
      });
    } else {
      if (containsOnlyNumbers(text)) {
        setMinutes({value: text, error: ''});
      } else {
        setMinutes({
          value: '',
          error: t<string>('time_card.permissions.invalid_minutes_error'),
        });
      }
    }
  };
  const onRequest = () => {
    Keyboard.dismiss();
    if (!minutes.value) {
      return Alert.alert(
        '',
        t<string>('time_card.permissions.empty_minutes_error'),
        [
          {
            text: t<string>('attendance.ok'),
          },
        ],
      );
    }

    setIsLoading(true);
    axiosApiInstance
      .post(API_URL, {
        askedFor: props.permission,
        day: props.day,
        askedMinutes: Number(minutes.value),
        requesterNote: note,
      })
      .then(response => {
        if (response?.data) {
          Alert.alert('', t<string>('time_card.permissions.success_message'), [
            {
              text: t<string>('attendance.ok'),
            },
          ]);
          props.closeAllSheets();
        } else {
          console.log('response ', response?.data);
        }
      })
      .catch(error => {
        Alert.alert('', t<string>('time_card.permissions.error_message'), [
          {
            text: t<string>('attendance.ok'),
          },
        ]);
        console.log('error', error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };
  return (
    <View style={styles.container}>
      <View style={{marginHorizontal: 20, marginVertical: 10}}>
        <InputBase label={t<string>('time_card.permissions.minutes')}>
          <TextInput
            placeholder="10"
            style={{color: '#000'}}
            placeholderTextColor="#000"
            keyboardType="numeric"
            onChangeText={handleMinutesChange}
            textAlign={i18next.language === 'ar' ? 'right' : 'left'}
          />
        </InputBase>
        {minutes.error ? (
          <Text style={styles.error}>{minutes.error}</Text>
        ) : null}
      </View>
      <View style={{marginHorizontal: 20, marginVertical: 10}}>
        <InputBase label={t<string>('time_card.permissions.notes')}>
          <TextInput
            value={note}
            placeholder={t<string>('time_card.permissions.notes')}
            style={{color: '#000'}}
            placeholderTextColor="#000"
            onChangeText={(noteInput: any) => setNotes(noteInput)}
            textAlign={i18next.language === 'ar' ? 'right' : 'left'}
          />
        </InputBase>
      </View>
      <View style={{marginHorizontal: 20, marginVertical: 10}}>
        <CustomButton
          title={t<string>('attendance.request')}
          onPress={onRequest}
          style={{
            backgroundColor:
              isLoading || minutes.error != '' || minutes.value == ''
                ? 'grey'
                : Colors.light.tabIconSelected,
          }}
          disabled={
            isLoading ||
            (minutes.error != '' || minutes.value == '' ? true : false)
          }
          isLoading={isLoading}
        />
      </View>
    </View>
  );
};

export default TimePermission;
