import {Picker} from '@react-native-picker/picker';
import ArrowDown from '../../../assets/svg/arrow-down.svg';
import {useTranslation} from 'react-i18next';
import {t} from 'i18next';
import React, {useEffect, useRef, useState} from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import InputBase from '../InputBase';
type Props = {
  label: string;
  selectedValue: string | number | null;
  setSelectedValue: (value: string | number) => void;
  values: PickerOption[];
  labelValue: string;
  keyProp?: string;
};
type PickerOption = {
  label: string;
  value: string | number | null;
};
export default function CustomPicker(props: Props) {
  const {t} = useTranslation();
  const [value, setValue] = useState(props.selectedValue || null);
  const [labelValue, setLabelValue] = useState(props.labelValue || null);
  const key = props.keyProp || '';
  const [modalVisible, setModalVisible] = useState(false);
  const pickerRef = useRef<any>(null);

  const handleOpenPicker = () => {
    pickerRef.current?.focus();
  };

  const handleClosePicker = () => {
    pickerRef.current?.blur();
  };

  const openIosModal = () => {
    setModalVisible(true);
  };

  const {selectedValue, labelValue: labelValueProp} = props;
  useEffect(() => {
    setValue(selectedValue);
  }, [selectedValue]);

  // useEffect(() => {
  //     setLabelValue(labelValueProp);
  // }, []);

  // useEffect(() => {
  //     return () => {
  //         setValue(null);
  //         setLabelValue(null);
  //     };
  // }, []);

  return (
    <TouchableOpacity
      onPress={Platform.OS === 'ios' ? openIosModal : handleOpenPicker}>
      <InputBase label={props.label}>
        {Platform.OS === 'ios' ? (
          <>
            <View style={styles.centeredView}>
              <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                  setModalVisible(!modalVisible);
                }}>
                <View style={styles.centeredView}>
                  <View style={styles.modalView}>
                    <Picker
                      style={styles.picker}
                      ref={pickerRef}
                      selectedValue={value}
                      itemStyle={{color: 'black'}}
                      onValueChange={(itemValue, itemIndex) => {
                        setLabelValue(
                          props.values.find(v => v.value == itemValue)?.label ||
                            '',
                        );
                        setValue(itemValue);
                        itemValue && props.setSelectedValue(itemValue);
                      }}>
                      {props.values.map((obj, index) => {
                        if (obj.value === '') {
                          return (
                            <Picker.Item
                              label={obj.label}
                              value={obj.value}
                              color="black"
                              key={index}
                              style={{
                                display: 'none',
                                opacity: 0,
                                height: 0,
                                width: 0,
                              }}
                            />
                          );
                        }
                        return (
                          <Picker.Item
                            label={obj.label}
                            color="black"
                            value={obj.value}
                            key={index}
                          />
                        );
                      })}
                    </Picker>
                    <Pressable
                      style={[styles.button, styles.buttonClose]}
                      onPress={() => {
                        setModalVisible(!modalVisible);
                        if (!value) {
                          setValue(props.values[0]?.value);
                          setLabelValue(props.values[0]?.label);
                          props.setSelectedValue(props.values[0]?.value);
                        }
                      }}>
                      <Text style={styles.textStyle}>{t('confirm')}</Text>
                    </Pressable>
                  </View>
                </View>
              </Modal>
            </View>
          </>
        ) : (
          <Picker
            mode="dialog"
            style={{display: 'none', opacity: 0, height: 0, width: 0}}
            ref={pickerRef}
            itemStyle={{height: 24}}
            selectedValue={value}
            onValueChange={(itemValue, itemIndex) => {
              setLabelValue(
                props.values.find(v => v.value == itemValue)?.label || '',
              );
              setValue(itemValue);
              itemValue && props.setSelectedValue(itemValue);
            }}>
            {props.values.map((obj, index) => {
              if (obj.value === '') {
                return (
                  <Picker.Item
                    label={obj.label}
                    value={obj.value}
                    color="black"
                    key={index}
                    style={{display: 'none', opacity: 0, height: 0, width: 0}}
                  />
                );
              }
              return (
                <Picker.Item
                  label={obj.label}
                  value={obj.value}
                  key={index + key}
                  style={{}}
                />
              );
            })}
          </Picker>
        )}
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 5,
          }}>
          {value ? (
            <Text key={key} style={{fontFamily: 'poppins-reg', color: '#000'}}>
              {labelValue}
            </Text>
          ) : (
            <Text style={{fontFamily: 'poppins-reg', color: '#C8CFDF'}}>
              {t('select')}
            </Text>
          )}
          <ArrowDown />
        </View>
      </InputBase>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.2)',
    // marginTop: 22
  },
  modalView: {
    width: '90%',
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 15,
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
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    width: 100,
  },
  buttonOpen: {
    backgroundColor: '#F194FF',
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
  picker: {
    marginBottom: 40,
    width: '95%',
    padding: 0,
    paddingTop: 0,
    // height: 200
  },
});
