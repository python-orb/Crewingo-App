// import { AntDesign } from "@expo/vector-icons";
import Icon from 'react-native-vector-icons/AntDesign';
import CustomButton from '../../../components/buttons/CustomButton';
import {useAuthState} from '../../../context/AuthContext';
import DownloadIcon from '../../../assets/svg/download.svg';
// import * as FileSystem from "react-native-fs";
// import * as MediaLibrary from "expo-media-library";
import {t} from 'i18next';
import {Document} from '../../../models/Documents';
import moment from 'moment';
import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  deleteDoc,
  useGetDocuments,
  useGetFileInfo,
  useGetFilesByDocument,
} from '../../../services/DocumentService';
import useAxios from '../../../utils/AxiosInstance';
import appConfg from '../../../../config';
// import { RootTabScreenProps } from "../../../../types";
import {RootTabScreenProps} from '../../../../types';
import AppAvatarHeader from '../AppAvatarHeader';
import UploadDoc from './UploadDoc';
import {useQueryClient} from 'react-query';

// const { StorageAccessFramework } = FileSystem;

const API_URL = appConfg.extra.apiUrl;
console.log(API_URL, 'api url');
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 22,
  },
  item: {
    padding: 10,
    fontSize: 18,
    height: 44,
  },
  cardContainer: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#EEF2FA',
    borderRadius: 10,
    margin: 5,
    marginTop: 1,
    padding: 15,
    alignItems: 'flex-start',
  },
  nameText: {
    fontFamily: 'poppins-reg',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#323C47',
  },
  typeText: {
    fontFamily: 'poppins-reg',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4AB74B',
  },
  dateText: {
    fontFamily: 'poppins-reg',
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 10,
    color: '#919CB4',
  },
  boldDateText: {
    fontFamily: 'poppins-reg',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#919CB4',
  },
  approvedText: {
    fontFamily: 'poppins-reg',
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 10,
  },
  pendingText: {
    fontFamily: 'poppins-reg',
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 10,
  },
  downLoadText: {
    fontFamily: 'poppins-reg',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
});

type DocCardType = {
  docId?: string;
  fileId?: string;
  name?: string;
  type?: string;
  reminderDate?: string;
  validUntil?: string;
  storeId?: string;
  folder?: string;
  uploaded?: string;
};

export default function DocsScreen({navigation}: RootTabScreenProps<'Docs'>) {
  const {user} = useAuthState();
  const [docs, setDocs] = useState<DocCardType[]>([]);
  const {data, refetch, isLoading, error, isFetched, isSuccess} =
    useGetDocuments(user.login ? user.login.substring(1, 7) : null);
  const {axiosApiInstance} = useAxios();
  // const [downloadProgress, setDownloadProgress] = React.useState();
  // const downloadPath = FileSystem.documentDirectory + (Platform.OS == "android" ? "" : "");
  // const [status, requestPermission] = MediaLibrary.usePermissions();
  const [isUploadScreen, setIsUploadScreen] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const {mutateAsync} = deleteDoc();
  const {data: docInfo, isLoading: filesLoading} = useGetFilesByDocument('1');

  const queryClient = useQueryClient();

  const setDocMetaData = (data: Document[] | undefined) => {
    if (data) {
      let requests = data.map(obj => {
        return axiosApiInstance.get(API_URL + '/files/byDocument/' + obj.id);
      });

      const newDocs: DocCardType[] = [];
      Promise.all(requests)
        .then(function (resultValues) {
          setIsLoadingFiles(true);
          resultValues.forEach(res => {
            const arrayRes = res.data;
            arrayRes &&
              arrayRes.forEach((element: any) => {
                const doc = data.find(doc => doc.id === element?.document.id);
                if (doc?.name === 'X') {
                  // debugger;
                }
                console.log(element, 'element');
                newDocs.push({
                  docId: element?.document?.id,
                  fileId: element.id,
                  name: doc?.name,
                  type: doc?.documentType?.name,
                  reminderDate: doc?.reminderDate,
                  validUntil: doc?.validUntil,
                  storeId: element?.storeId,
                  folder: element?.folder,
                  uploaded: element?.uploaded,
                });
              });
          });
          console.log(newDocs, 'new docs');
          setIsLoadingFiles(false);
          setDocs(newDocs);
        })
        .catch(() => setIsLoadingFiles(false));
    }
  };

  const deleteItem = (documentId: string, fileId: string) => {
    Alert.alert(t('alert'), t('docs.delete_sure'), [
      {
        text: t('ok'),
        onPress: () => {
          mutateAsync({fileId, documentId})
            .then(response => {
              queryClient.invalidateQueries([
                'docs' + user.login?.substring(1, 7),
              ]);
            })
            .catch(e => {
              console.log(e);
            });
        },
      },
      {
        text: t('cancel'),
        onPress: () => {},
      },
    ]);
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    refetch().then(result => {
      const data = result.data;
      setRefreshing(false);
      setDocMetaData(data);
    });
  }, []);

  const getDateFormat = (date: string | undefined) => {
    return date ? moment(date).format('dddd DD MMM yyyy') : '';
  };

  const getStatus = (doc: DocCardType) => {
    switch (doc?.folder) {
      case '*':
        return (
          <Text style={{color: '#F7C25B', fontWeight: '700', fontSize: 14}}>
            {t<string>('docs.status_pending')}
          </Text>
        );
      case '':
        return (
          <Text style={{color: '#4AB74B', fontWeight: '700', fontSize: 14}}>
            {t<string>('docs.status_approved')}
          </Text>
        );
      default:
        return (
          <Text style={{color: '#4AB74B', fontWeight: '700', fontSize: 14}}>
            N/A
          </Text>
        );
    }
  };

  const downloadFile = async (doc: DocCardType) => {
    let path = API_URL + '/file/' + doc.storeId;
    Linking.openURL(path);
    return;
  };

  // const saveAndroidFile = async (fileUri: FileSystem.FileSystemDownloadResult, fileName = "File") => {
  //     try {
  //         const fileString = await FileSystem.readAsStringAsync(fileUri.uri, {
  //             encoding: FileSystem.EncodingType.Base64,
  //         });
  //         const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();
  //         if (!permissions.granted) {
  //             return;
  //         }
  //         try {
  //             await StorageAccessFramework.createFileAsync(
  //                 permissions.directoryUri,
  //                 fileName,
  //                 fileUri.headers["Content-Type"]
  //             )
  //                 .then(async uri => {
  //                     await FileSystem.writeAsStringAsync(uri, fileString, {
  //                         encoding: FileSystem.EncodingType.Base64,
  //                     });
  //                     alert("Downloaded Successfully");
  //                 })
  //                 .catch(e => {});
  //         } catch (e) {
  //             console.log(e);
  //         }
  //     } catch (err) {}
  // };

  console.log(docs, 'docssssss');

  const renderLeaveCard = (doc: DocCardType) => {
    console.log(doc, 'doc');
    return (
      <>
        <View style={styles.cardContainer}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
            }}>
            <Text style={styles.nameText}>{doc?.name}</Text>
            {doc?.folder === '*' ? (
              <TouchableOpacity
                onPress={() => {
                  deleteItem(doc?.docId ?? '', doc?.fileId ?? '');
                }}
                style={{width: '10%'}}>
                <Icon name={'delete'} size={25} color={'red'} />
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}>
              <Text style={styles.typeText}>{doc?.type}</Text>
              <View style={{display: 'flex', flexDirection: 'row'}}>
                <Text style={styles.dateText}>{`${getDateFormat(
                  doc?.uploaded,
                )} ${
                  doc && doc.validUntil
                    ? ` ${t<string>('to')} ` + getDateFormat(doc?.validUntil)
                    : ''
                }`}</Text>
                {/* {
                                    doc?.validUntil && <Text style={styles.dateText}> 
                                    <Text style={styles.dateText}> {''} </Text>
                                    {getDateFormat(doc?.validUntil)}</Text>
                                } */}
              </View>
              {getStatus(doc)}
            </View>
          </View>
          <TouchableOpacity
            style={{
              alignItems: 'center',
              display: 'flex',
              marginStart: 20,
              alignSelf: 'center',
            }}
            onPress={() => downloadFile(doc)}>
            <DownloadIcon />
            <Text style={styles.downLoadText}>
              {t<string>('docs.download')}
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  // const Card = renderLeaveCard;

  // const _renderitem = (item: DocCardType) => <Card doc={item} />;

  useEffect(() => {
    setDocMetaData(data);
  }, [data]);

  console.log(docs, 'docs');

  return (
    <>
      <SafeAreaView style={{flex: 1}}>
        {isUploadScreen ? (
          <View style={{flex: 1}}>
            <UploadDoc
              goBack={() => {
                setIsUploadScreen(false);
                refetch();
              }}
            />
          </View>
        ) : (
          <>
            <View style={{marginTop: 10}}>
              <AppAvatarHeader />
            </View>
            <View style={{marginTop: 10, flex: 1}}>
              <View
                style={{
                  marginRight: 5,
                  marginLeft: 5,
                  flex: 1,
                  marginTop: 0,
                  marginBottom: 10,
                }}>
                <View style={{flex: 1, marginBottom: 10}}>
                  {(isLoading || isLoadingFiles) && !error ? (
                    <ActivityIndicator
                      color="#00ff00"
                      size="small"
                      style={{alignSelf: 'center', margin: 'auto'}}
                    />
                  ) : (
                    <FlatList
                      refreshControl={
                        <RefreshControl
                          refreshing={refreshing}
                          onRefresh={onRefresh}
                        />
                      }
                      initialNumToRender={4}
                      data={docs ? [...docs].reverse() : []}
                      keyExtractor={(item, index) => index.toString() || ''}
                      renderItem={({item}) => renderLeaveCard(item)}
                    />
                  )}
                </View>
                <View>
                  <CustomButton
                    style={{height: 48}}
                    title={t<string>('docs.upload')}
                    onPress={() => {
                      setIsUploadScreen(true);
                    }}
                  />
                </View>
              </View>
            </View>
          </>
        )}
      </SafeAreaView>
    </>
  );
}
