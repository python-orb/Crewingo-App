import {useNavigation} from '@react-navigation/native';
import i18next from '../../assets/i18n/i18n';
import {useAuthState} from '../../context/AuthContext';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Avatar} from 'react-native-paper';
import {useGetEmployee} from '../../services/EmployeeService';
import appConfg from '../../../config';

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'row',
    width: '100%',
    paddingBottom: 8,
    marginRight: 22,
    marginLeft: 22,
    //height: 79,
  },
  textContainer: {
    display: 'flex',
    textTransform: 'uppercase',
    color: '#000',
    alignSelf: 'center',
    fontFamily: 'poppins-reg',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '700',
  },
});

export default function AppAvatarHeader() {
  const {user} = useAuthState();
  const navigation = useNavigation();
  const {data, isSuccess, isLoading, error} = useGetEmployee(
    user?.login ? user?.login.substring(1, 7) : null,
  );

  return (
    <>
      <View style={[styles.container]}>
        {(isLoading && !error) || user?.login === undefined ? (
          <ActivityIndicator color="#00ff00" size="large" style={{}} />
        ) : (
          <>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              {data?.photo ? (
                <Avatar.Image
                  source={{uri: appConfg.extra.apiUrl + '/file/' + data.photo}}
                  style={{marginEnd: 14, backgroundColor: 'transparent'}}
                />
              ) : (
                <Avatar.Image
                  source={
                    user?.imageUrl
                      ? user?.imageUrl
                      : require('../../assets/images/avatarIcon.jpg')
                  }
                  style={{marginEnd: 14, backgroundColor: 'transparent'}}
                />
              )}
            </TouchableOpacity>
          </>
        )}
        {isSuccess && (
          <Text style={styles.textContainer}>{`${i18next.t('home.welcome')} , ${
            user?.firstName
          }!`}</Text>
        )}
      </View>
      <View style={{backgroundColor: '#919cb4cf', height: 4, opacity: 0.2}} />
      <View style={{backgroundColor: '#EBEFF2', height: 1}} />
    </>
  );
}
