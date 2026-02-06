import {Picker} from '@react-native-picker/picker';
import i18next from '../../assets/i18n/i18n';
import {useAuthState} from '../../context/AuthContext';
import React, {useEffect, useState} from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {ActivityIndicator} from 'react-native-paper';
import {usePermissionRequest} from '../../services/LeavesService';
import useAxios from '../../utils/AxiosInstance';
import appConfg from '../../../config';

const isArabic = i18next.language === 'ar';

const styles = StyleSheet.create({
  container: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#E7E7E7',
    borderRadius: 10,
    marginTop: 1,
    height: 'auto',
    padding: 15,
    alignItems: isArabic ? 'flex-end' : '',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTextHeader: {
    fontFamily: 'poppins-reg',
    color: '#2E374A',
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 10,
  },
  amountText: {
    fontFamily: 'poppins-reg',
    color: '#2E374A',
    fontWeight: '700',
    fontSize: 40,
    marginBottom: 10,
  },
  cardFooterText: {
    fontFamily: 'poppins-reg',
    color: '#919CB4',
    fontWeight: '700',
    fontSize: 12,
    marginBottom: 10,
  },
  typeStyle: {
    fontFamily: 'poppins-reg',
    color: '#000',
    fontSize: 18,
    fontWeight: '500',
  },
  dateText: {
    // fontFamily: "poppins-reg",
    color: '#000',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
  },
  headerDateText: {
    fontFamily: 'poppins-reg',
    fontSize: 15,
    color: '#000',
    fontWeight: '700',
    display: 'flex',
    alignSelf: 'center',
  },
  typeText: {
    fontFamily: 'poppins-reg',
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
});

export default function PermissionRequests() {
  const [permissionsGranted, setPermissionsGranted] = useState(null);
  const [uriImage, setUriImage] = useState('');
  const {user} = useAuthState();
  // const { refetch, isFetching, isSuccess } = useUpcomingTimeOffRequestsApprover();
  const {mutateAsync: permissionRequestAsync} = usePermissionRequest();
  const [refreshing, setRefreshing] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [dataPermissions, setDataPermissions] = useState([]);
  const API_URL = appConfg.extra.apiUrl;
  const {axiosApiInstance} = useAxios();
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [overtimeData, setOverTimeData] = useState([]);
  const [selectedPercentage, setSelectedPercentage] = useState(
    overtimeData[0]?.factor,
  );
  const [selectedItem, setSelectedItem] = useState();
  // const timeOffRequestIds = data?.length > 0 ? data?.map(item => item?.timeOffRequest?.id) : [1];

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await axiosApiInstance.get(
        API_URL + '/attendance/permission',
      );
      setDataPermissions(response?.data);
    } catch (error) {
      setError(error.response?.data || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // overtimne

  const getOvertimeData = async () => {
    try {
      setLoading(true);
      const response = await axiosApiInstance.get(
        API_URL + '/payroll/parameterByType/Overtime',
      );

      // console.log("res res::!", JSON.stringify(response));
      setOverTimeData(response?.data);
    } catch (error) {
      console.log(error.response?.data, 'error');
      setError(error.response?.data || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    getOvertimeData();
  }, []);
  const handleTransactionTimeOff = async (
    requestId,
    decision,
    overtimeFactor,
  ) => {
    try {
      console.log(
        'requestId ',
        requestId,
        'decision ',
        decision,
        'overtimeFactor ',
        overtimeFactor,
      );
      const payload = {requestId, decision};

      // Only add overtimeFactor to the payload if it has a value
      if (overtimeFactor) {
        payload.overtimeFactor = overtimeFactor;
      }

      // Send the payload
      // console.log("payload ", payload);
      const response = await permissionRequestAsync(payload);
      // console.log(response);
      // const response = await permissionRequestAsync({ requestId, decision, overtimeFactor });
      // console.log(response.status);
      // if (response.status === 200) {
      // refetch();
      // }
    } catch (error) {
      console.error('Error occurred while submitting data:', error);
    }
  };
  const handleDialogApprove = async () => {
    setShowDialog(false);
    setIsApproving(true);
    try {
      console.log(
        'item?.id ',
        selectedItemId,
        'statius ',
        'Accepted',
        'selectedPercentage ',
        selectedPercentage,
      );
      console.log(selectedItemId, 'selectedItemId');
      await handleTransactionTimeOff(
        selectedItemId,
        'Accepted',
        selectedPercentage,
      );
      fetchData();
    } catch (error) {
      console.error('Error occurred while approving:', error);
    } finally {
      setIsApproving(false);
    }
  };
  const renderItem = ({item, index}) => {
    // console.log("item data ", item);
    // const handleApprove = async () => {
    //     setIsApproving(true);
    //     try {
    //         console.log("item ", item?.id);
    //         await handleTransactionTimeOff(item?.id, "Accepted");
    //         fetchData();
    //         // refetch();
    //     } catch (error) {
    //         console.error("Error occurred while approving:", error);
    //     } finally {
    //         setIsApproving(false);
    //     }
    // };
    const handleApprove = async () => {
      // console.log("item ", item);
      // console.log("item id", item?.id);
      if (item?.askedFor === 'Overtime') {
        setSelectedItemId(item?.id);
        setSelectedItem(item);
        console.log('overTime ');
        setShowDialog(true);
      } else {
        setIsApproving(true);
        try {
          console.log('item?.id ', item?.id, 'status ', 'Accepted');
          await handleTransactionTimeOff(item?.id, 'Accepted');
          fetchData();
          // console.log("approved ");
        } catch (error) {
          console.error('Error occurred while approving:', error);
        } finally {
          setIsApproving(false);
        }
      }
    };

    const handleDecline = async () => {
      setIsDeclining(true);
      try {
        await handleTransactionTimeOff(item?.id, 'Declined');
        fetchData();
        // refetch();
      } catch (error) {
        console.error('Error occurred while declining:', error);
      } finally {
        setIsDeclining(false);
      }
    };
    return (
      <View style={[{marginBottom: '5%', width: '100%'}, styles.container]}>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.day?.expectations?.employee?.employeeNumber}
              </Text>
              <Text style={[styles.dateText, {}]}>
                {' '}
                {i18next.t('attendance.empNumb')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText, {}]}>
                {' '}
                {i18next.t('attendance.empNumb')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.day?.expectations?.employee?.employeeNumber}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.day?.expectations?.employee?.firstName +
                  ' ' +
                  item?.day?.expectations?.employee?.familyName}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.name')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.name')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.day?.expectations?.employee?.firstName +
                  ' ' +
                  item?.day?.expectations?.employee?.familyName}
              </Text>
            </>
          )}
        </View>

        <View
          style={{display: 'flex', flexDirection: 'row', alignItems: 'center'}}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.day?.startsOn}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  marginBottom: 10,
                  marginEnd: 5,
                  color: '#000',
                }}>
                {i18next.t('attendance.day')} :
              </Text>
            </>
          ) : (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  marginBottom: 10,
                  marginEnd: 5,
                  color: '#000',
                }}>
                {i18next.t('attendance.day')} :
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.day?.startsOn}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
            color: '#000',
          }}>
          {isArabic ? (
            <>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.askedFor}
              </Text>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.requestType')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={[styles.dateText]}>
                {i18next.t('attendance.requestType')} :{' '}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '400',
                  marginBottom: 10,
                  color: '#000',
                }}>
                {item?.askedFor}
              </Text>
            </>
          )}
        </View>
        {/* <View style={{ width: "100%", height: 1, backgroundColor: "#E7E7E7" }}></View> */}
        <View
          style={{
            paddingVertical: '2%',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
            color: '#000',
          }}>
          {isArabic ? (
            <>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.askedMinutes}
              </Text>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.timeMin')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.timeMin')} :{' '}
              </Text>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.askedMinutes}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            paddingVertical: '2%',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.requestedIn}
              </Text>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.actClockIn')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.actClockIn')} :{' '}
              </Text>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.requestedIn}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            paddingVertical: '2%',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.requestedOut}
              </Text>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.actClockOut')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.actClockOut')} :{' '}
              </Text>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.requestedOut}
              </Text>
            </>
          )}
        </View>
        <View
          style={{
            paddingVertical: '2%',
            flexDirection: 'row',
            alignItems: 'center',
            marginEnd: 5,
          }}>
          {isArabic ? (
            <>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.requesterNote}
              </Text>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.note')} :{' '}
              </Text>
            </>
          ) : (
            <>
              <Text style={{fontWeight: '600', color: '#000'}}>
                {i18next.t('attendance.note')} :{' '}
              </Text>
              <Text style={{marginStart: 5, color: '#000'}}>
                {item?.requesterNote}
              </Text>
            </>
          )}
        </View>
        <View
          style={{width: '100%', height: 1, backgroundColor: '#E7E7E7'}}></View>
        <View
          style={{width: '100%', height: 1, backgroundColor: '#E7E7E7'}}></View>
        <View
          style={{
            paddingTop: '5%',
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'center',
            paddingBottom: '2%',
          }}>
          <TouchableOpacity
            onPress={() => {
              handleApprove();
            }}
            disabled={isApproving}
            style={{
              backgroundColor: '#fff',
              padding: 10,
              borderRadius: 12,
              borderStyle: 'solid',
              borderWidth: 1,
              borderColor: '#4ab74b',
              marginEnd: 8,
            }}>
            <Text style={{color: '#4ab74b'}}>
              {i18next.t('attendance.approve')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              handleDecline();
            }}
            disabled={isDeclining}
            style={{
              backgroundColor: '#fff',
              padding: 10,
              borderRadius: 12,
              borderStyle: 'solid',
              borderWidth: 1,
              borderColor: '#f7685b',
              marginStart: 8,
            }}>
            <Text style={{color: '#f7685b'}}>
              {i18next.t('attendance.decline')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderModal = () => {
    return (
      <Modal
        visible={showDialog}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDialog(false)}>
        <TouchableOpacity
          onPressOut={() => setShowDialog(false)}
          style={styles.modalContainer}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {}}
            style={styles.modalContent}>
            <Text>Overtime Coefficient</Text>
            {selectedItem?.overtimeName === 'Automated Overtime' ? (
              <Text
                style={{
                  marginTop: 4,
                  marginLeft: 4,
                  fontSize: 16,
                  fontWeight: 'bold',
                  color: '#000',
                }}>
                {selectedItem?.overtimeCoef}
              </Text>
            ) : (
              <>
                <Picker
                  selectedValue={selectedPercentage}
                  onValueChange={itemValue => setSelectedPercentage(itemValue)}>
                  {overtimeData.map(item => (
                    <Picker.Item
                      key={item.id}
                      label={item.name}
                      value={item.factor}
                    />
                  ))}
                </Picker>
                <Text style={{marginTop: 8, marginLeft: 8}}>
                  {selectedPercentage}
                </Text>
              </>
            )}
            <TouchableOpacity
              disabled={isApproving}
              onPress={handleDialogApprove}
              style={{
                backgroundColor: '#4ab74b',
                padding: 10,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#4ab74b',
                display: 'flex',
                alignItems: 'center',
                marginTop: 20,
              }}>
              <Text style={{color: '#fff'}}>
                {i18next.t('attendance.approve')}
              </Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    );
  };

  return (
    <>
      <View style={{height: '100%'}}>
        {/* {!loading && isSuccess && data.length === 0 && (
                    <View style={{ alignSelf: "center", marginTop: "10%" }}>
                        <Text>No Permission Requests</Text>
                    </View>
                )} */}
        {loading && (
          <ActivityIndicator
            color="#00ff00"
            size="small"
            style={{alignSelf: 'center', margin: 'auto'}}
          />
        )}
        {/* {!isFetching && isSuccess && data.length !== 0 && ( */}
        {!loading && (
          <FlatList
            // refreshControl={<RefreshControl refreshing={refreshing}
            //  onRefresh={onRefresh}

            //  />
            //  }
            contentContainerStyle={{
              width: '100%',
              marginTop: '5%',
            }}
            data={dataPermissions}
            showsVerticalScrollIndicator={false}
            renderItem={renderItem}
          />
        )}
        {/* )} */}
      </View>
      {renderModal()}
    </>
  );
}
