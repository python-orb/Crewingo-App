import RNDateTimePicker from '@react-native-community/datetimepicker';
import {useNavigation} from '@react-navigation/native';
import i18next from '../../assets/i18n/i18n';
import Calendar from '../../assets/svg/calendar.svg';
import LeftArrowIcon from '../../assets/svg/left-arrow.svg';
import CustomButton, {
  CustomIconButton,
} from '../../components/buttons/CustomButton';
import CustomPicker from '../../components/inputs/form/CustomPicker';
import InputBase from '../../components/inputs/InputBase';
import {useAuthState} from '../../context/AuthContext';
import {t} from 'i18next';
import {useEffect, useState} from 'react';
import CountryPicker from 'react-native-country-picker-modal';
import countriesList from 'react-native-country-picker-modal/lib/assets/data/countries-emoji.json';
import {useQueryClient} from 'react-query';
import {
  updateEmployeeInfo,
  useGetEmployee,
} from '../../services/EmployeeService';
import {useGetLookup} from '../../services/LookupService';
import {useAccountDetails} from '../../services/UserService';

import {
  ActivityIndicator,
  Alert,
  I18nManager,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const timeOfDayTypeArrayEnd = (lan: string) => [
  {
    label: lan === 'ar' ? 'يوم كامل' : 'Full Day',
    value: 'Whole',
  },
  {
    label: lan === 'ar' ? 'صباحا' : 'Morning',
    value: 'FirstHalf',
  },
];

const genderOptions = (lan: string) => [
  {
    label: lan === 'ar' ? 'ذكر' : 'Male',
    value: 'Male',
  },
  {
    label: lan === 'ar' ? 'انثي' : 'Female',
    value: 'Female',
  },
];

const maritalStatusOptions = (lan: string) => [
  {
    label: lan === 'ar' ? 'أعزب' : 'Single',
    value: 'Single',
  },
  {
    label: lan === 'ar' ? 'متزوج' : 'Married',
    value: 'Married',
  },
  {
    label: lan === 'ar' ? 'مطلق' : 'Divorced',
    value: 'Divorced',
  },
  {
    label: lan === 'ar' ? 'أرمل' : 'Widowed',
    value: 'Widowed',
  },
];

const religionOptions = (lan: string) => [
  {
    label: lan === 'ar' ? 'مسلم' : 'Muslim',
    value: 'Muslim',
  },
  {
    label: lan === 'ar' ? 'مسيحي' : 'Christian',
    value: 'Christian',
  },
  {
    label: lan === 'ar' ? 'آخر' : 'Other',
    value: 'Other',
  },
];

const relationOptions = (lan: string) => [
  {
    label: lan === 'ar' ? 'زوج/زوجة' : 'Spouse',
    value: 'Spouse',
  },
  {
    label: lan === 'ar' ? 'والد/والدة' : 'Parent',
    value: 'Parent',
  },
  {
    label: lan === 'ar' ? 'أخ/أخت' : 'Sibling',
    value: 'Sibling',
  },
  {
    label: lan === 'ar' ? 'ابن/ابنة' : 'Child',
    value: 'Child',
  },
  {
    label: lan === 'ar' ? 'قريب' : 'Relative',
    value: 'Relative',
  },
  {
    label: lan === 'ar' ? 'صديق' : 'Friend',
    value: 'Friend',
  },
  {
    label: lan === 'ar' ? 'آخر' : 'Other',
    value: 'Other',
  },
];

const ProfileForm = () => {
  const navigation: any = useNavigation();
  const {authToken, user, setUser} = useAuthState();
  const {data} = useGetEmployee(user.login ? user.login.substring(1, 7) : null);
  const {data: countriesData} = useGetLookup('/countries/all');
  const {data: citiesData} = useGetLookup('/cities/all');

  console.log(data, 'dataaaaaaaa');

  const {data: banksData} = useGetLookup('/banks');
  const {refetch} = useAccountDetails();
  const queryClient = useQueryClient();
  const {data: AccountDetails} = useAccountDetails();
  const isEmployee =
    (AccountDetails?.authorities?.includes('ROLE_EMPLOYEE') &&
      AccountDetails?.authorities.length === 1) ||
    AccountDetails?.authorities.length === 2;

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);
  const [formData, setFormData] = useState({
    accountNumber: null,
    addressLine1: null,
    addressLine2: null,
    annualAllowance: 50,
    attendanceClass: '',
    attendsAnyLocation: null,
    attendsMultipleLocations: false,
    bank: null,
    bankAddress: null,
    branch: '',
    carryOverDaysAllowed: null,
    carryOverExpiryDate: null,
    company: null,
    city: null,
    country: null,
    countryCodeMobileNumber: null,
    countryCodePhoneNumber: null,
    dateOfBirth: null,
    degreeName: '',
    department: null,
    eligibleForOvertime: false,
    employeeNumber: '',
    facebook: null,
    familyName: '',
    fatherName: '',
    firstName: '',
    gender: '',
    graduationYear: '',
    iDNumber: null,
    id: 1,
    instagram: null,
    linkedIn: null,
    maritalStatus: '',
    mobileNumber: null,
    nationalInsuranceExempt: false,
    nationality: null,
    nextOfKinPhoneNumber: null,
    office: null,
    periodResults: null,
    periodValues: null,
    periodZZZSummaryDTO: null,
    personalEmail: '',
    phoneNumber: '',
    photo: null,
    placeOfBirth: null,
    position: null,
    preferredName: null,
    qualification: null,
    relationship: '',
    religion: '',
    secondaryEmployment: false,
    socialInsuranceNumber: null,
    taxExempt: false,
    twitter: null,
    usePhoneForNotifications: false,
    workEmail: '',
    isDateOfBirthVisible: false,
    nextOfKinName: '',
  });
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [countryCca2, setCountryCca2] = useState('EG');

  const [countryCode, setCountryCode] = useState('+20');

  const getCountryCodeByCallingCode = (code: string) => {
    return Object.entries(countriesList).find(([countryCode, countryData]) =>
      countryData.callingCode?.includes(code),
    )?.[0]; // returns the country code like 'AF'
  };

  // useEffect(() => {
  //     if (data) {
  //         const parsedNumber = data.phoneNumber?.replace(`+${data?.countryCodePhoneNumber}`, "");
  //         setCountryCode(data?.countryCodePhoneNumber?.replace("+", "") || ""); // "20" for Egypt
  //         const country = getCountryCodeByCallingCode(data?.countryCodePhoneNumber?.replace("+", ""));
  //         setCountryCca2(country);
  //         setFormData(
  //             preForm =>
  //             ({
  //                 ...preForm,
  //                 ...data,
  //                 phoneNumber: parsedNumber,
  //                 placeOfBirth: data?.placeOfBirth?.id ?? null,
  //                 nationality: data?.nationality?.id ?? null,
  //                 country: data?.country?.id ?? null,
  //                 city: data?.city?.id ?? null,
  //                 bank: data?.bank?.id ?? null,
  //             } as any)
  //         );
  //     }
  // }, [data]);

  useEffect(() => {
    if (!data) return;

    const parsedNumber = data.phoneNumber?.replace(
      `+${data?.countryCodePhoneNumber}`,
      '',
    );
    setCountryCode(data?.countryCodePhoneNumber?.replace('+', '') || '');
    const country = getCountryCodeByCallingCode(
      data?.countryCodePhoneNumber?.replace('+', ''),
    );
    setCountryCca2(country);

    setFormData(prev => {
      // Normalize values: support both shapes:
      // - nationality: { id: 123 }  OR  nationality: 123
      const nationalityId =
        data?.nationality?.id ?? data?.nationality ?? prev.nationality ?? null;
      const placeOfBirthId =
        data?.placeOfBirth?.id ??
        data?.placeOfBirth ??
        prev.placeOfBirth ??
        null;
      const countryId =
        data?.country?.id ?? data?.country ?? prev.country ?? null;
      const cityId = data?.city?.id ?? data?.city ?? prev.city ?? null;
      const bankId = data?.bank?.id ?? data?.bank ?? prev.bank ?? null;

      return {
        ...prev,
        ...data, // keep other fields, but override the ones we normalized below
        phoneNumber: parsedNumber,
        placeOfBirth: placeOfBirthId !== null ? String(placeOfBirthId) : null,
        nationality: nationalityId !== null ? String(nationalityId) : null,
        country: countryId !== null ? String(countryId) : null,
        city: cityId !== null ? String(cityId) : null,
        bank: bankId !== null ? String(bankId) : null,
        graduationYear: data?.graduationYear ?? '',
        degreeName: data?.degreeName ?? '',
      } as any;
    });

    // Set loading to false once formData is populated with employee data
    setIsLoading(false);
  }, [data]);

  // State for showing date picker
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Handle form input changes
  const handleChange = (field, value) => {
    setFormData({
      ...formData,
      [field]: value ?? null,
    });
  };

  // Save form data
  const handleSave = async () => {
    try {
      const employeeId = user.login?.substring(1, 7);
      if (!employeeId) return;

      const formattedData = {
        ...formData,
        nationality: formData.nationality
          ? {
              id: formData.nationality,
            }
          : null,
        placeOfBirth: formData.placeOfBirth
          ? {
              id: formData.placeOfBirth,
            }
          : null,
        city: formData.city
          ? {
              id: formData.city,
            }
          : null,
        company: data.company,
        country: formData.country
          ? {
              id: formData.country,
            }
          : null,
        bank: formData.bank
          ? {
              id: formData.bank,
            }
          : null,
        countryCodePhoneNumber: countryCode?.replace('+', ''),
        phoneNumber: formData.phoneNumber
          ? countryCode + formData.phoneNumber
          : null,
      };
      const response = await updateEmployeeInfo(
        authToken.idToken ? authToken.idToken : '',
        formattedData,
        +employeeId,
        setIsLoadingEdit,
      );

      if (response && 'status' in response && response.status === 200) {
        refetch()
          .then(data => {
            data.data && setUser(data.data);
            Alert.alert(
              i18next.t('success'),
              i18next.t('The info is changed successfully'),
            );
          })
          .catch(() => {
            setUser({});
          });
        queryClient.invalidateQueries(['employee-position' + employeeId]); // or whatever key you're using for employee data

        navigation.goBack();
      } else {
        Alert.alert(
          i18next.t('errorEditInfoTitle'),
          i18next.t('errorEditInfoDesc'),
        );
      }
    } catch (error) {
      console.error('Error updating employee info:', error);
      Alert.alert(
        i18next.t('errorEditInfoTitle'),
        i18next.t('errorEditInfoDesc'),
      );
    }
  };

  const closeDatePickerIosButton = () => {
    if (showDatePicker === false || Platform.OS != 'ios') {
      return;
    }
    return (
      <CustomButton
        title={t<string>('close')}
        style={{width: 150, height: 50, marginTop: 5, alignSelf: 'center'}}
        onPress={() => {
          !formData.dateOfBirth
            ? setShowDatePicker(false)
            : setShowDatePicker(false);
        }}></CustomButton>
    );
  };
  const onSelectCountry = country => {
    setCountryCode(`+${country.callingCode[0]}`);
    setCountryCca2(country.cca2);
    setIsPickerVisible(false);
  };

  console.log(formData, 'form data');

  return (
    <SafeAreaView style={styles.container}>
      {isLoading ||
      !formData ||
      !formData.id ||
      !countriesData ||
      !banksData ||
      !citiesData ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator color="#00ff00" size="large" />
          <Text style={styles.loadingText}>
            {t<string>('loading') || 'Loading...'}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={[styles.headerContainer]}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignSelf: 'center',
                marginStart: 10,
              }}>
              <CustomIconButton
                onPress={() => {
                  navigation.goBack();
                }}
                style={{display: 'flex', flexDirection: 'row'}}>
                <LeftArrowIcon
                  style={{
                    alignSelf: 'center',
                    transform: [
                      {rotate: i18next.language === 'ar' ? '180deg' : '0deg'},
                    ],
                  }}
                  onPress={() => {
                    navigation.goBack();
                  }}
                />
                <Text
                  onPress={() => {
                    navigation.goBack();
                  }}
                  style={{
                    fontFamily: 'poppins-reg',
                    fontSize: 16,
                    fontWeight: '700',
                    marginStart: 10,
                    color: '#000',
                  }}>
                  {i18next.t<string>('back')}
                </Text>
              </CustomIconButton>
            </View>
            <Text
              onPress={() => {
                navigation.goBack();
              }}
              style={{
                fontFamily: 'poppins-reg',
                fontSize: 16,
                fontWeight: '700',
                color: '#919CB4',
                marginEnd: 20,
              }}>
              {i18next.t<string>('cancel')}
            </Text>
          </View>
          {/* Basic Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t<string>('profileForm.basicInfo')}
            </Text>
            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.employeeNumber')}
                  style={isEmployee ? {backgroundColor: '#ddd'} : {}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.employeeNumber')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('employeeNumber', text)}
                    value={formData.employeeNumber}
                    editable={!isEmployee}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.firstName')}
                  style={isEmployee ? {backgroundColor: '#ddd'} : {}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.firstName')}
                    maxLength={255}
                    style={{color: '#000'}}
                    onChangeText={text => handleChange('firstName', text)}
                    value={formData.firstName}
                    editable={!isEmployee}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.fatherName')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.fatherName')}
                    maxLength={255}
                    style={{color: '#000'}}
                    onChangeText={text => handleChange('fatherName', text)}
                    value={formData.fatherName}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.familyName')}
                  style={isEmployee ? {backgroundColor: '#ddd'} : {}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.familyName')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('familyName', text)}
                    value={formData.familyName}
                    editable={!isEmployee}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <TouchableOpacity
              onPress={() => {
                setShowDatePicker(true);
              }}
              disabled={isEmployee && !!formData?.dateOfBirth}>
              <InputBase
                label={t<string>('profileForm.dateOfBirth')}
                style={
                  isEmployee && formData.dateOfBirth
                    ? {backgroundColor: '#ddd', marginTop: 5, marginBottom: 5}
                    : {marginTop: 5, marginBottom: 5}
                }>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 10,
                  }}>
                  <Text style={{color: '#C8CFDF', fontFamily: 'poppins-reg'}}>
                    {formData.dateOfBirth || 'dd/mm/yy'}
                  </Text>
                  <Calendar />
                </View>
              </InputBase>
            </TouchableOpacity>
            {showDatePicker && (
              <RNDateTimePicker
                textColor="black"
                onTouchCancel={() => {}}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, selectedDate) => {
                  if (event.type === 'set' && selectedDate) {
                    handleChange(
                      'dateOfBirth',
                      selectedDate.toISOString().split('T')[0],
                    );
                    if (Platform.OS !== 'ios') {
                      setShowDatePicker(false);
                    }
                  } else {
                    setShowDatePicker(false);
                  }
                }}
                value={new Date(formData.dateOfBirth)}
              />
            )}
            {closeDatePickerIosButton()}

            <View style={{marginTop: 5, marginBottom: 5}}>
              <CustomPicker
                selectedValue={formData.gender}
                values={genderOptions(i18next.language)}
                labelValue={genderOptions(i18next.language)[0].label || null}
                label={t('profileForm.gender')}
                setSelectedValue={text => handleChange('gender', text)}
                keyProp="bca"
              />
            </View>

            <View style={{marginTop: 5, marginBottom: 5}}>
              <CustomPicker
                selectedValue={formData.maritalStatus}
                values={maritalStatusOptions(i18next.language)}
                labelValue={maritalStatusOptions(i18next.language)[0].label}
                label={t('profileForm.maritalStatus')}
                setSelectedValue={text => handleChange('maritalStatus', text)}
                keyProp="bca"
              />
            </View>

            <View style={{marginTop: 5, marginBottom: 5}}>
              <CustomPicker
                selectedValue={formData.religion}
                values={religionOptions(i18next.language)}
                labelValue={religionOptions(i18next.language)[0].label}
                label={t('profileForm.religion')}
                setSelectedValue={text => handleChange('religion', text)}
                keyProp="bca"
              />
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.nationalId')}
                  style={
                    isEmployee && data?.iDNumber
                      ? {backgroundColor: '#ddd'}
                      : {}
                  }>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.nationalId')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('iDNumber', text)}
                    value={formData.iDNumber}
                    editable={!isEmployee || !data?.iDNumber}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.socialInsurance')}
                  style={
                    isEmployee && data?.socialInsuranceNumber
                      ? {backgroundColor: '#ddd'}
                      : {}
                  }>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.socialInsurance')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text =>
                      handleChange('socialInsuranceNumber', text)
                    }
                    value={formData.socialInsuranceNumber}
                    editable={!isEmployee || !data?.socialInsuranceNumber}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            {countriesData?.length > 0 && (
              <View style={{marginVertical: 5}}>
                <CustomPicker
                  selectedValue={
                    typeof formData?.placeOfBirth === 'object'
                      ? `${formData.placeOfBirth?.id}`
                      : `${formData?.placeOfBirth || ''}`
                  }
                  values={[
                    {
                      value: '',
                      label:
                        t('profileForm.selectCountryOfBirth') ||
                        'Select country of birth',
                    },
                    ...countriesData.map(x => ({
                      value: `${x.id}`,
                      label: x.name,
                    })),
                  ]}
                  labelValue={
                    countriesData.find(
                      x => `${x.id}` === `${formData?.placeOfBirth}`,
                    )?.name
                  }
                  label={t('profileForm.countryOfBirth')}
                  setSelectedValue={text => handleChange('placeOfBirth', text)}
                  keyProp="bca"
                />
              </View>
            )}

            {countriesData?.length > 0 && (
              <View style={{marginTop: 5, marginBottom: 5}}>
                <CustomPicker
                  selectedValue={formData?.nationality ?? ''}
                  values={countriesData.map(x => ({
                    value: `${x.id}`,
                    label: x.name,
                  }))}
                  labelValue={
                    countriesData.find(
                      x => `${x.id}` === `${formData?.nationality}`,
                    )?.name
                  }
                  label={t('profileForm.nationality')}
                  setSelectedValue={text => handleChange('nationality', text)}
                  keyProp="bca"
                />
              </View>
            )}

            <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
              <InputBase
                label={t<string>('profileForm.universityDegree')}
                style={{backgroundColor: 'white'}}>
                <TextInput
                  placeholderTextColor="#919CB4"
                  placeholder={t<string>('profileForm.universityDegree')}
                  style={{color: '#000'}}
                  maxLength={255}
                  onChangeText={text => handleChange('degreeName', text)}
                  value={String(formData.degreeName)}
                />
              </InputBase>
            </KeyboardAvoidingView>

            <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
              <InputBase
                label={t<string>('profileForm.graduationYear')}
                style={{backgroundColor: 'white'}}>
                <TextInput
                  placeholderTextColor="#919CB4"
                  placeholder={t<string>('profileForm.graduationYear')}
                  style={{color: '#000'}}
                  maxLength={255}
                  keyboardType="numeric"
                  onChangeText={text => handleChange('graduationYear', text)}
                  value={String(formData.graduationYear)}
                />
              </InputBase>
            </KeyboardAvoidingView>
          </View>

          {/* Contact Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t<string>('profileForm.contactInfo')}
            </Text>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.workEmail')}
                  style={isEmployee ? {backgroundColor: '#ddd'} : {}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.workEmail')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('workEmail', text)}
                    value={formData.workEmail}
                    editable={!isEmployee}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.personalEmail')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.personalEmail')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('personalEmail', text)}
                    value={formData.personalEmail}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.phoneNumber')}
                  style={isEmployee ? {backgroundColor: '#ddd'} : {}}>
                  <View style={{flexDirection: 'row', alignItems: 'center'}}>
                    <TouchableOpacity
                      onPress={() => setIsPickerVisible(true)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        borderBottomWidth: 1,
                        borderColor: '#ccc',
                        paddingVertical: 10,
                      }}>
                      <Text style={{marginRight: 10, color: 'black'}}>
                        {countryCode && countryCca2
                          ? `${countryCca2} ${countryCode}`
                          : ''}
                      </Text>
                    </TouchableOpacity>
                    <CountryPicker
                      onSelect={onSelectCountry}
                      visible={isPickerVisible}
                      onClose={() => setIsPickerVisible(false)}
                      countryCode={countryCca2 as any}
                      renderFlagButton={() => (
                        <View>
                          <Text></Text>
                        </View>
                      )}
                      withFilter={true}
                      withFlag={true}
                      withCallingCode={true}
                      withEmoji={true}
                    />
                    <TextInput
                      style={{
                        paddingTop: 0,
                        minWidth: '70%',
                        color: '#000',
                        fontFamily: 'poppins-reg',
                        textAlign: I18nManager.isRTL ? 'right' : 'left',
                        marginLeft: 10,
                      }}
                      placeholder={t<string>('profileForm.phoneNumber')}
                      maxLength={255}
                      onChangeText={text => handleChange('phoneNumber', text)}
                      value={formData.phoneNumber}
                      editable={!isEmployee}
                    />
                  </View>
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase label={t<string>('profileForm.address')} style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.address')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('addressLine1', text)}
                    value={formData.addressLine1}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            {countriesData?.length > 0 && (
              <View style={{marginTop: 5, marginBottom: 5}}>
                <CustomPicker
                  selectedValue={formData.country}
                  values={countriesData?.map(x => {
                    return {value: `${x.id}`, label: x.name};
                  })}
                  labelValue={
                    countriesData?.find(
                      x => `${x.id}` === `${formData?.country}`,
                    )?.name || ''
                  }
                  label={t('profileForm.country')}
                  setSelectedValue={text => handleChange('country', text)}
                  keyProp="bca"
                />
              </View>
            )}
            {countriesData?.length > 0 && (
              <View style={{marginTop: 5, marginBottom: 5}}>
                <CustomPicker
                  selectedValue={formData.city}
                  values={citiesData?.map(x => {
                    return {value: `${x.id}`, label: x.name};
                  })}
                  labelValue={
                    citiesData?.find(x => `${x.id}` === `${formData?.city}`)
                      ?.name || ''
                  }
                  label={t('profileForm.city')}
                  setSelectedValue={text => handleChange('city', text)}
                  keyProp="bca"
                />
              </View>
            )}
            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase label={t<string>('profileForm.linkedin')} style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.linkedin')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('linkedIn', text)}
                    value={formData.linkedIn}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase label={t<string>('profileForm.facebook')} style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.facebook')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('facebook', text)}
                    value={formData.facebook}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.instagram')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.instagram')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('instagram', text)}
                    value={formData.instagram}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase label={t<string>('profileForm.twitter')} style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.twitter')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('twitter', text)}
                    value={formData.twitter}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
          </View>

          {/* Bank Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t<string>('profileForm.bankInfo')}
            </Text>

            {banksData?.length > 0 && (
              <View style={{marginTop: 5, marginBottom: 5}}>
                <CustomPicker
                  selectedValue={`${formData?.bank}`}
                  values={banksData?.map(x => {
                    return {value: `${x.id}`, label: x.name};
                  })}
                  labelValue={
                    banksData?.find(x => `${x.id}` === `${formData?.bank}`)
                      ?.name
                  }
                  label={t('profileForm.bank')}
                  setSelectedValue={text => handleChange('bank', text)}
                  keyProp="bca"
                />
              </View>
            )}

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase label={t<string>('profileForm.branch')} style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.branch')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('branch', text)}
                    value={formData.branch}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.bankAddress')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.bankAddress')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('bankAddress', text)}
                    value={formData.bankAddress}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.accountNumber')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.accountNumber')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('accountNumber', text)}
                    value={formData.accountNumber}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
          </View>

          {/* Emergency Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {' '}
              {t<string>('profileForm.emergencyInfo')}
            </Text>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.nextOfKin')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.nextOfKin')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text => handleChange('nextOfKinName', text)}
                    value={formData.nextOfKinName}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
            <View style={{marginTop: 5, marginBottom: 5}}>
              <CustomPicker
                selectedValue={formData.relationship}
                values={relationOptions(i18next.language)}
                labelValue={relationOptions(i18next.language)[0].label}
                label={t('profileForm.relationship')}
                setSelectedValue={text => handleChange('relationship', text)}
                keyProp="bca"
              />
            </View>

            <View>
              <KeyboardAvoidingView style={{marginTop: 5, marginBottom: 5}}>
                <InputBase
                  label={t<string>('profileForm.enterEmergencyPhone')}
                  style={{}}>
                  <TextInput
                    placeholderTextColor="#919CB4"
                    placeholder={t<string>('profileForm.enterEmergencyPhone')}
                    style={{color: '#000'}}
                    maxLength={255}
                    onChangeText={text =>
                      handleChange('nextOfKinPhoneNumber', text)
                    }
                    value={formData.nextOfKinPhoneNumber}
                  />
                </InputBase>
              </KeyboardAvoidingView>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={() => {
                navigation.goBack();
              }}
              style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={isLoadingEdit}
              style={styles.saveButton}
              onPress={handleSave}>
              <Text style={styles.saveButtonText}>SAVE</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    padding: 16,
    marginTop: 15,
  },
  headerContainer: {
    display: 'flex',
    flexDirection: 'row',
    width: '100%',
    padding: 0,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  section: {
    borderRadius: 10,
    padding: 8,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: I18nManager.isRTL ? 'right' : 'left',
  },

  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    marginRight: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#4caf50',
    borderRadius: 8,
    padding: 15,
    marginLeft: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default ProfileForm;
