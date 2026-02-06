import i18next from '../../assets/i18n/i18n';
import CustomButton from '../../components/buttons/CustomButton';
import Layout from '../../constants/Layout';
import {useAuthState} from '../../context/AuthContext';
import {t} from 'i18next';
import {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Avatar} from 'react-native-paper';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  useCompanySettings,
  useGetEmployee,
  useGetEmployeePosition,
} from '../../services/EmployeeService';
import appConfg from '../../../config';
import {RootTabScreenProps} from '../../types';
import {Employee} from '../../models/Employee';
import {useAccountDetails} from '../../services/UserService';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 22,
  },
  cardContainer: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#EEF2FA',
    borderRadius: 10,
    marginTop: 1,
    padding: 15,
    width: '100%',
    marginBottom: 10,
  },
  typeText: {
    fontFamily: 'poppins-reg',
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  boldBlackText: {
    fontWeight: '700',
    color: '#000',
    fontFamily: 'poppins-reg',
    fontSize: 16,
    lineHeight: 24,
  },
  boldGreyText: {
    color: '#919CB4',
    fontWeight: '700',
    fontFamily: 'poppins-reg',
    fontSize: 12,
    lineHeight: 18,
  },
  boldGreenText: {
    color: '#4AB74B',
    fontWeight: '700',
    fontFamily: 'poppins-reg',
    fontSize: 14,
    lineHeight: 18,
    paddingVertical: 5,
  },
  normalBlackText: {
    fontWeight: '400',
    color: '#000',
    fontFamily: 'poppins-reg',
    fontSize: 13,
  },
  greenUnderline: {
    color: '#919CB4',
    fontSize: 13,
    fontFamily: 'poppins-reg',
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
});

const getIdAsString = (num: number | undefined) => {
  if (num) {
    return num.toString();
  }
  return null;
};

export default function ProfileScreen({
  navigation,
}: RootTabScreenProps<'Profile'>) {
  const [directReport, setDirectReport] = useState<Employee | undefined>();
  const {user, logout} = useAuthState();
  const {data, isLoading, error} = useGetEmployee(
    user.login ? user.login.substring(1, 7) : null,
  );
  const {data: reportData} = useGetEmployee(
    directReport ? getIdAsString(directReport.id) : null,
  );
  const {data: employeePosition} = useGetEmployeePosition(
    user.login ? user.login.substring(1, 7) : null,
  );
  const {data: reportPosition} = useGetEmployeePosition(
    directReport ? getIdAsString(directReport.id) : null,
  );
  const {authToken} = useAuthState();
  const {
    data: companySettingsData,
    isFetching,
    isSuccess,
  } = useCompanySettings();
  useEffect(() => {
    employeePosition && setDirectReport(employeePosition.primaryApprover);
  }, [employeePosition]);
  const {data: isEmployee} = useAccountDetails();

  const [disabled, setDisabled] = useState(false);

  const handlePress = async () => {
    if (disabled) return;

    setDisabled(true); // disable after first press

    try {
      await Layout.changeLang();
      Alert.alert(t('killApp'));
    } catch (error) {
      console.error('Error changing language:', error);
      setDisabled(false); // re-enable if something fails
    }
  };

  const employeeUser =
    isEmployee?.authorities?.length === 1 &&
    isEmployee?.authorities[0] === 'ROLE_EMPLOYEE';

  console.log(companySettingsData, 'company setting data');

  const renderProfileView = () => {
    return (
      <>
        {isFetching && (
          <ActivityIndicator
            color="#00ff00"
            size="large"
            style={{marginTop: '50%', marginBottom: '20%'}}
          />
        )}
        {!isFetching && isSuccess && (
          <SafeAreaView>
            <View
              style={{
                justifyContent: 'space-between',
                flexDirection: 'row',
                alignItems: 'center',
                margin: 10,
              }}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: 'Poppins_500Medium',
                    color: '#000',
                  }}>
                  {i18next.t<string>('back')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handlePress} disabled={disabled}>
                <Text
                  style={{
                    textAlign: 'center',
                    fontSize: 16,
                    color: '#4AB74B',
                    paddingHorizontal: 16,
                    fontFamily: 'Poppins_500Medium',
                  }}>
                  {i18next.t<string>('lang')}
                </Text>
              </TouchableOpacity>
            </View>

            {/*contentContainerStyle={{paddingBottom: 100}}*/}
            <ScrollView
              style={{marginBottom: 130}}
              contentContainerStyle={{paddingBottom: 50}}>
              <View style={{alignItems: 'center', marginBottom: 30}}>
                {(isLoading && !error) || user.login === undefined ? (
                  <ActivityIndicator color="#00ff00" size="large" style={{}} />
                ) : (
                  <>
                    {data?.photo ? (
                      <Avatar.Image
                        source={{
                          uri: appConfg.extra.apiUrl + '/file/' + data.photo,
                        }}
                        style={{
                          backgroundColor: 'transparent',
                          marginBottom: 5,
                        }}
                      />
                    ) : (
                      <Avatar.Image
                        source={
                          user.imageUrl
                            ? user.imageUrl
                            : require('../../assets/images/avatarIcon.jpg')
                        }
                        style={{
                          backgroundColor: 'transparent',
                          marginBottom: 5,
                        }}
                      />
                    )}
                  </>
                )}
                <Text style={styles.boldBlackText}>
                  {user.firstName} {user.lastName}
                </Text>
                <Text style={styles.boldGreyText}>
                  {employeePosition?.title?.name}
                </Text>
              </View>
              <View style={{marginRight: 10, marginLeft: 10, marginTop: 10}}>
                <View style={styles.cardContainer}>
                  <View
                    style={{
                      marginRight: 10,
                      marginLeft: 10,
                      alignItems: 'flex-start',
                    }}>
                    <Text style={styles.boldGreenText}>
                      {t<string>('profile.report')}
                    </Text>
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        marginTop: 10,
                      }}>
                      {(isLoading && !error) || user.login === undefined ? (
                        <ActivityIndicator
                          color="#00ff00"
                          size="large"
                          style={{}}
                        />
                      ) : (
                        <>
                          {reportData?.photo ? (
                            <Avatar.Image
                              source={{
                                uri:
                                  appConfg.extra.apiUrl +
                                  '/file/' +
                                  reportData?.photo,
                              }}
                              style={{
                                backgroundColor: 'transparent',
                                marginBottom: 5,
                              }}
                            />
                          ) : (
                            <Avatar.Image
                              source={
                                user.imageUrl
                                  ? user.imageUrl
                                  : require('../../assets/images/placeholder.png')
                              }
                              style={{
                                backgroundColor: 'transparent',
                                marginBottom: 5,
                              }}
                            />
                          )}
                        </>
                      )}
                      <View style={{marginStart: 10, alignItems: 'flex-start'}}>
                        <Text style={styles.boldBlackText}>
                          {employeePosition?.primaryApprover?.firstName}{' '}
                          {employeePosition?.primaryApprover?.familyName}
                        </Text>
                        <Text style={styles.boldGreyText}>
                          {reportPosition?.title?.name}
                        </Text>
                        <Text style={styles.normalBlackText}>
                          {reportData?.workEmail}
                        </Text>
                        <TouchableOpacity
                          onPress={() => navigation.navigate('ProfileForm')}>
                          <Text style={styles.boldGreyText}>
                            {t<string>('profile.editInfo')}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
                {companySettingsData?.showPayrollToAll === true && (
                  <TouchableOpacity
                    onPress={() => navigation.navigate('PayslipMonths')}
                    style={styles.cardContainer}>
                    <View
                      style={{
                        marginRight: 10,
                        marginLeft: 10,
                        alignItems: 'flex-start',
                      }}>
                      <Text style={styles.boldGreenText}>
                        {t<string>('profile.payslip')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}

                <View style={styles.cardContainer}>
                  <View
                    style={{
                      marginRight: 10,
                      marginLeft: 10,
                      alignItems: 'flex-start',
                    }}>
                    <Text style={styles.boldGreenText}>
                      {t<string>('profile.team')}
                    </Text>
                    <Text style={styles.boldBlackText}>
                      {employeePosition?.department?.name}
                    </Text>
                  </View>
                </View>
                <View style={styles.cardContainer}>
                  <View
                    style={{
                      marginRight: 10,
                      marginLeft: 10,
                      alignItems: 'flex-start',
                    }}>
                    <Text style={styles.boldGreenText}>
                      {t<string>('profile.office')}
                    </Text>
                    <Text style={styles.boldBlackText}>
                      {employeePosition?.office?.name}
                    </Text>
                    <Text
                      style={{
                        color: '#919CB4',
                        fontSize: 13,
                        fontFamily: 'poppins-reg',
                      }}>
                      {employeePosition?.office?.addressLine1}
                    </Text>
                    <Text style={styles.greenUnderline}>
                      {employeePosition?.office?.phone}
                    </Text>
                  </View>
                </View>
              </View>
              <View
                style={{
                  //   alignItems: 'center',
                  //   justifyContent: 'center',
                  paddingHorizontal: 10,
                  //   bottom: 100,
                  width: '100%',
                }}>
                <CustomButton
                  title={
                    employeeUser
                      ? t<string>('taskManager.empTitle')
                      : t<string>('taskManager.title')
                  }
                  onPress={() =>
                    navigation.navigate('taskManager')
                  }></CustomButton>
              </View>
            </ScrollView>
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 5,
                position: 'absolute',
                bottom: 100,
                width: '100%',
              }}>
              <CustomButton
                title={t<string>('profile.sign_out_button')}
                onPress={() => logout()}></CustomButton>
            </View>
          </SafeAreaView>
        )}
      </>
    );
  };

  return (
    <>
      <View style={{flex: 1}}>{renderProfileView()}</View>
    </>
  );
}
