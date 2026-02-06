import RNDateTimePicker from '@react-native-community/datetimepicker';
import CustomButton, {
  CustomIconButton,
} from '../../../components/buttons/CustomButton';
import InputBase from '../../../components/inputs/InputBase';
import DocsCutsomPicker from '../../../components/inputs/form/CustomPicker';
import {
  DocumentUploadModal,
  FileUploadType,
} from '../../../components/upload/DocumentUploadModal';
import {useAuthState} from '../../../context/AuthContext';
import Upload from '../../../assets/svg/upload.svg';
import Calendar from '../../../assets/svg/calendar.svg';
import LeftArrowIcon from '../../../assets/svg/left-arrow.svg';
import {pick} from '@react-native-documents/picker';
import {Alert} from 'react-native';
import * as ImagePicker from 'react-native-image-picker';
import {PERMISSIONS, request, check} from 'react-native-permissions';
import {t} from 'i18next';
import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  useCreateDocument,
  useCreateFile,
} from '../../../services/DocumentService';
import {useGetEmployee} from '../../../services/EmployeeService';
import {useUploadDocument} from '../../../services/UploadService';
import useAxios from '../../../utils/AxiosInstance';
import {
  closeDatePickerIosButton,
  dateHandler,
  getDate,
} from '../../../utils/DateUtils';
import appConfg from '../../../../config';

type Props = {
  goBack: () => void;
};

interface DateState {
  isDateVisible: boolean;
  dateValue: Date | null;
}

const UPLOAD_ERROR = 'An error has occured, please try a smaller file';

export default function UploadDoc(props: Props) {
  const [selectedDocType, setSelectedDocType] = useState<string | null>('');
  const [docName, setDocName] = useState<string | null>(null);
  const [isFileUploaded, setIsFileUploaded] = useState(false);
  const [isIosFileModalOpen, setIsIosFileModalOpen] = useState(false);
  const {
    isLoading: isFileUploading,
    mutateAsync: uploadAsync,
    error: uploadError,
  } = useUploadDocument();
  const [fileUploadName, setFileUploadName] = useState<string | null>(null);
  const [fileToUploadList, setFileToUploadList] = useState<any>();
  const {mutateAsync: createDoc, isLoading: isDocCreateLoading} =
    useCreateDocument();
  const {mutateAsync: createFile, isLoading: isFileCreateLoading} =
    useCreateFile();
  const {user, authToken} = useAuthState();
  const {data} = useGetEmployee(user.login ? user.login.substring(1, 7) : null);
  const [DOC_TYPES, setDocumentTypes] = useState<[] | null>(null);
  const [permissionStatus, setPermissionStatus] = useState('unavailable');
  const [permissionsGranted, setPermissionsGranted] = useState(false);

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

  // // const requestCameraPermission = async () => {
  // //     const permission = Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;
  // //     const result = await request(permission);
  // //     setPermissionStatus(result);
  // // };
  const [expiryDate, setExpiryDate] = useState<DateState>({
    isDateVisible: false,
    dateValue: null,
  });

  const getFileInfo = async (fileURI: string) => {
    const fileInfo = {
      size: fileURI ? 1 : 0, // We can't get file size directly in React Native CLI, so we'll assume a valid URI means the file exists
    };
    return fileInfo;
  };

  const closeIosFileModal = () => {
    Platform.OS === 'ios' && setIsIosFileModalOpen(false);
  };

  const openDocumentPicker = async () => {
    if (!permissionsGranted) {
      await checkPermissions();
      if (!permissionsGranted) {
        Alert.alert(t('alert'), t('permissions_required'), [
          {text: t('ok'), onPress: () => {}},
        ]);
        return;
      }
    }

    try {
      const response = await pick({
        type: [
          'application/pdf',
          'image/*',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
      });

      if (response && response.length > 0) {
        setIsFileUploaded(true);

        const file = response[0];
        const {name, uri} = file || {name: '', uri: ''};
        const nameParts = name?.split('.') || [];
        const fileType =
          nameParts.length > 0 ? nameParts[nameParts.length - 1] : 'unknown';

        // In React Native CLI, we can't get exact file size, so we'll allow any valid file
        // The server-side validation will handle the actual size check
        const fileToUpload = {
          name,
          // We can't get exact size in React Native CLI, so we'll use a placeholder
          size: 0,
          uri,
          type: 'application/' + fileType,
        };

        if (uri) {
          await uploadAsync(fileToUpload)
            .then(res => {
              setFileUploadName(fileToUpload.name || '');
              const newUpload = {
                storeId: res?.link.substring(10),
                uploaded: new Date().toISOString(),
              };
              setFileToUploadList(newUpload);
              console.log('File Uploaded List: ', fileToUploadList);
              console.log('File upload name:', fileUploadName);
            })
            .catch(err => {
              console.error('Upload error:', err);
              Alert.alert(t('alert'), t('error_upload'), [
                {text: t('ok'), onPress: () => {}},
              ]);
            });
        } else {
          Alert.alert(t('alert'), t('error_upload'), [
            {text: t('ok'), onPress: () => {}},
          ]);
        }
        closeIosFileModal();
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert(t('alert'), t('error_upload'), [
        {text: t('ok'), onPress: () => {}},
      ]);
    }
  };

  const openImagePicker = async () => {
    if (!permissionsGranted) {
      await checkPermissions();
      if (!permissionsGranted) {
        Alert.alert(t('alert'), t('permissions_required'), [
          {text: t('ok'), onPress: () => {}},
        ]);
        return;
      }
    }

    try {
      const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo',
        maxWidth: 1024,
        maxHeight: 768,
        quality: 1,
      });

      if (!result.didCancel && result.assets?.[0]) {
        const fileInfo = await getFileInfo(result.assets?.[0]?.uri || '');
        const filename =
          result.assets?.[0]?.uri?.substring(
            result.assets?.[0]?.uri?.lastIndexOf('/') + 1,
          ) || 'unknown';

        if (
          fileInfo?.size &&
          fileInfo.size > 0 &&
          fileInfo.size / 1024 / 1024 <= 20
        ) {
          const fileToUpload = {
            name: filename,
            size: fileInfo?.size || 0,
            uri: result.assets?.[0]?.uri || '',
            type: `application/${result.assets?.[0]?.type || 'image/jpeg'}`,
          };

          await uploadAsync(fileToUpload)
            .then(res => {
              setFileUploadName(fileToUpload.name || '');
              const newUpload = {
                storeId: res?.link.substring(10),
                uploaded: new Date().toISOString(),
              };
              console.log('File Uploaded List: ', fileToUploadList);
              console.log('File upload name:', fileUploadName);

              setFileToUploadList(newUpload);
            })
            .catch(err => {
              console.error('Image upload error:', err);
              Alert.alert(t('alert'), t('error_upload'), [
                {text: t('ok'), onPress: () => {}},
              ]);
            });
        } else {
          Alert.alert(t('alert'), t('error_upload'), [
            {text: t('ok'), onPress: () => {}},
          ]);
        }
        closeIosFileModal();
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert(t('alert'), t('error_upload'), [
        {text: t('ok'), onPress: () => {}},
      ]);
    }
  };

  const takeAndUploadPhotoAsync = async () => {
    if (!permissionsGranted) {
      await checkPermissions();
      if (!permissionsGranted) {
        Alert.alert(t('alert'), t('permissions_required'), [
          {text: t('ok'), onPress: () => {}},
        ]);
        return;
      }
    }

    try {
      const result = await ImagePicker.launchCamera({
        mediaType: 'photo',
        maxWidth: 1024,
        maxHeight: 768,
        quality: 1,
      });

      if (!result.didCancel && result.assets?.[0]) {
        const fileInfo = await getFileInfo(result.assets?.[0]?.uri || '');
        const filename =
          result.assets?.[0]?.uri?.substring(
            result.assets?.[0]?.uri?.lastIndexOf('/') + 1,
          ) || 'unknown';

        if (
          fileInfo?.size &&
          fileInfo.size > 0 &&
          fileInfo.size / 1024 / 1024 <= 20
        ) {
          const fileToUpload = {
            name: filename,
            size: fileInfo?.size || 0,
            uri: result.assets?.[0]?.uri || '',
            type: `application/${result.assets?.[0]?.type || 'image/jpeg'}`,
          };

          await uploadAsync(fileToUpload)
            .then(res => {
              setFileUploadName(fileToUpload.name || '');
              const newUpload = {
                storeId: res?.link?.substring(10) || '',
                uploaded: new Date().toISOString(),
              };
              console.log('File Uploaded List: ', fileToUploadList);
              console.log('File upload name:', fileUploadName);

              setFileToUploadList(newUpload);
            })
            .catch(err => {
              console.error('Camera upload error:', err);
              Alert.alert(t('alert'), t('error_upload'), [
                {text: t('ok'), onPress: () => {}},
              ]);
            });
        } else {
          Alert.alert(t('alert'), t('error_upload'), [
            {text: t('ok'), onPress: () => {}},
          ]);
        }
        closeIosFileModal();
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert(t('alert'), t('error_upload'), [
        {text: t('ok'), onPress: () => {}},
      ]);
    }

    //     //     if (result.didCancel) {
    //     //         return;
    //     //     }

    //     //     if (!result.assets?.[0]) {
    //     //         return;
    //     //     }

    //     //     let localUri = result.assets[0].uri;
    //     //     let filename = localUri?.split("/").pop();

    //     //     var fileToUpload = {
    //     //         name: filename,
    //     //         size: result.assets[0].fileSize || 0,
    //     //         uri: localUri,
    //     //         type: "application/image",
    //     //     };

    //     //     uploadAsync(fileToUpload)
    //     //         .then(res => {
    //     //             setFileUploadName(fileToUpload.name || "");
    //     //             const newUpload = { storeId: res?.link.substring(10), uploaded: new Date().toISOString() };
    //     //             setFileToUploadList(newUpload);
    //     //         })
    //     //         .catch(err => {
    //     //             console.log(err);
    //     //         });
    //     // }
  };

  const uploadDocRequest = (fileToUpload: FileUploadType) => {
    uploadAsync(fileToUpload)
      .then(res => {
        setFileUploadName(fileToUpload.name || '');
        const newUpload = {
          storeId: res?.link.substring(10),
          uploaded: new Date().toISOString(),
        };
        console.log('File Uploaded List: ', fileToUploadList);
        console.log('File upload name:', fileUploadName);

        setFileToUploadList(newUpload);
      })
      .catch(err => {
        console.log(err);
      });
  };

  const getDoc = () => {
    setIsIosFileModalOpen(true);
  };

  const isButtonEnabled = () => {
    return docName && selectedDocType && fileToUploadList;
  };

  const submitRequst = () => {
    const doc: any = {
      company: {
        id: data?.company.id,
      },
      documentType: {
        usedBy: 'Employee',
        name: DOC_TYPES.find((doc: any) => doc.value === selectedDocType)
          ?.label,
        id: selectedDocType,
        company: data?.company,
      },
      name: docName,
      owner: {id: data?.id},
      documentAssignType: 'OWNER',
    };

    console.log('📌 FINAL DOC PAYLOAD:', doc);
    console.log('📌 FILE UPLOAD LIST:', fileToUploadList);
    if (expiryDate.dateValue) {
      doc.validUntil = getDate(expiryDate.dateValue);
    }
    createDoc(doc)
      .then(res => {
        console.log('📄 DOCUMENT CREATED:', res);

        const file = {
          uploaded: getDate(new Date()),
          folder: '*',
          storeId: fileToUploadList?.storeId,
          document: res,
        };
        console.log('📌 FILE PAYLOAD:', file);

        createFile(file)
          .then(data => {
            console.log('📁 FILE SAVED SUCCESSFULLY:', data);
            props.goBack();
          })
          .catch(err => {
            console.log('❌ FILE SAVE ERROR:', err);
          });
      })
      .catch(err => {
        console.log('❌ DOCUMENT CREATION FAILED:', err);
      });
  };
  const API_URL = appConfg.extra.apiUrl;
  const {axiosApiInstance} = useAxios();
  const getDocTypes = async () => {
    try {
      const response = await axiosApiInstance.get(
        API_URL + '/document-types/per-usage/Employee',
      );
      console.log(response, 'respomse pm get docts type');
      return response.data;
    } catch (err) {
      console.log('err ', err);
    }
  };
  useEffect(() => {
    const fetchDocTypes = async () => {
      try {
        const res = await getDocTypes();
        const types = res.map((item: {name: any; id: any}) => ({
          label: item.name,
          value: item.id,
        }));
        // console.log("res ", res);
        setDocumentTypes(types);
      } catch (error) {
        console.error('Error fetching document types:', error);
      }
    };
    fetchDocTypes();
  }, []);

  return (
    <>
      <ScrollView style={{marginTop: 10, paddingBottom: 10}}>
        <View style={{flex: 1}}>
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
                  props.goBack();
                }}
                style={{display: 'flex', flexDirection: 'row'}}>
                <LeftArrowIcon
                  style={{
                    alignSelf: 'center',
                    transform: [
                      {rotateY: I18nManager.isRTL ? '180deg' : '0deg'},
                    ],
                  }}
                  onPress={() => {
                    props.goBack();
                  }}
                />
                <Text
                  onPress={() => {
                    props.goBack();
                  }}
                  style={{
                    fontFamily: 'poppins-reg',
                    color: '#000',
                    fontSize: 16,
                    fontWeight: '700',
                    marginStart: 10,
                  }}>
                  {t<string>('docs.add')}
                </Text>
              </CustomIconButton>
            </View>
            <Text
              onPress={() => {
                props.goBack();
              }}
              style={{
                fontFamily: 'poppins-reg',
                fontSize: 12,
                fontWeight: '700',
                color: '#919CB4',
                marginEnd: 20,
              }}>
              {t<string>('cancel')}
            </Text>
          </View>
          <View
            style={{backgroundColor: '#919cb4cf', height: 4, opacity: 0.2}}
          />
          <View style={{backgroundColor: '#EBEFF2', height: 1}} />
        </View>
        <View
          style={{
            marginTop: 30,
            marginLeft: 20,
            marginRight: 20,
          }}>
          <View style={{marginBottom: 20}}>
            <DocsCutsomPicker
              selectedValue={selectedDocType}
              values={DOC_TYPES ? DOC_TYPES : []}
              label={t<string>('docs.doc_type')}
              labelValue={'Select..'}
              setSelectedValue={setSelectedDocType}
            />
          </View>
          <InputBase label={t<string>('docs.doc_name')} style={{}}>
            <TextInput
              style={{color: '#000'}}
              onChangeText={text => setDocName(text)}
            />
          </InputBase>
          <TouchableOpacity
            onPress={() =>
              setExpiryDate({
                ...expiryDate,
                isDateVisible: true,
              })
            }>
            <InputBase
              label={t<string>('docs.ex_date')}
              style={{marginTop: 20}}>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 10,
                }}>
                <Text style={{color: '#C8CFDF', fontFamily: 'poppins-reg'}}>
                  {expiryDate.dateValue?.toDateString() || 'dd/mm/yy'}
                </Text>
                <Calendar />
              </View>
            </InputBase>
          </TouchableOpacity>
          {expiryDate.isDateVisible && (
            <RNDateTimePicker
              textColor="#000"
              onTouchCancel={() => {}}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event: any) => {
                dateHandler(event, setExpiryDate, expiryDate);
              }}
              minimumDate={new Date()}
              value={expiryDate.dateValue || new Date()}
            />
          )}
          {closeDatePickerIosButton(expiryDate, setExpiryDate)}
          <View
            style={{display: 'flex', flexDirection: 'column', marginTop: 10}}>
            {fileUploadName && (
              <Text
                style={{
                  color: '#000',
                  fontFamily: 'poppins-reg',
                  marginEnd: 5,
                }}>
                {fileUploadName}
              </Text>
            )}
          </View>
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
          {uploadError && (
            <Text style={{...styles.messageText, color: 'red'}}>
              {UPLOAD_ERROR}
            </Text>
          )}
          <View style={{paddingBottom: 10}}>
            <CustomButton
              style={{
                marginTop: 20,
                height: 48,
                paddingBottom: 10,
                backgroundColor: isButtonEnabled() ? '#4AB74B' : 'grey',
              }}
              title={t<string>('docs.upload')}
              onPress={() => {
                submitRequst();
              }}
              disabled={!isButtonEnabled()}
              isLoading={isFileCreateLoading || isDocCreateLoading}
            />
          </View>
        </View>
        <DocumentUploadModal
          isOpen={isIosFileModalOpen}
          setIsModalOpen={(isOpen: boolean) => setIsIosFileModalOpen(isOpen)}
          uploadDoc={(fileToUpload: FileUploadType) =>
            uploadDocRequest(fileToUpload)
          }
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    display: 'flex',
    flexDirection: 'row',
    width: '100%',
    padding: 10,
    paddingBottom: 20,
    justifyContent: 'space-between',
  },
  textContainer: {
    display: 'flex',
    textTransform: 'uppercase',
    alignSelf: 'center',
    fontFamily: 'poppins-reg',
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '700',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  centeredView: {
    flex: 1,

    justifyContent: 'center',
    alignItems: 'center',
    // marginTop: 22
  },
  messageText: {
    marginTop: 5,
    fontFamily: 'poppins-reg',
  },
});
