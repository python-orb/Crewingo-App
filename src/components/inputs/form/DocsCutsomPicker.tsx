import { Picker } from "@react-native-picker/picker";
import i18next from "../../../assets/i18n/i18n";
import ArrowDown from "../../../assets/svg/arrowDown.png";
import React, { useEffect, useRef, useState } from "react";
import { Modal, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import InputBase from "../InputBase";

type Props = {
    label: string;
    selectedValue: string | null;
    setSelectedValue: (value: string) => void;
    values: PickerOption[];
    labelValue: string;
    keyProp?: string;
};

type PickerOption = {
    label: string;
    value: string | null;
};

export default function DocsCutsomPicker(props: Props) {
    const [value, setValue] = useState(props?.selectedValue || null);
    const [labelValue, setLabelValue] = useState(props?.labelValue || null);
    const key = props.keyProp || "";
    const [modalVisible, setModalVisible] = useState(false);
    const ref = useRef<any>();
    const handleOpenPicker = () => {
        ref?.current.focus();
    };

    const handleClosePicker = () => {
        ref?.current.blur();
    };

    const openIosModal = () => {
        setModalVisible(true);
    };

    useEffect(() => {
        return () => {
            setValue(null);
            setLabelValue(null);
        };
    }, []);

    const handleConfirm = () => {
        setModalVisible(false);
        if (!value) {
            const firstValue = props.values[0];
            setValue(firstValue.value);
            setLabelValue(firstValue.label);
            props.setSelectedValue(firstValue.value);
        } else {
            const selectedItem = props.values.find(v => v.value === value);
            const selectedLabel = selectedItem ? selectedItem.label : "";
            setLabelValue(selectedLabel);
            props.setSelectedValue(value);
        }
    };

    return (
        <TouchableOpacity onPress={Platform.OS === "ios" ? openIosModal : handleOpenPicker}>
            <InputBase label={props.label}>
                {Platform.OS === "ios" ? (
                    <>
                        <View style={styles.centeredView} ref={ref}>
                            <Modal
                                animationType="slide"
                                transparent={true}
                                visible={modalVisible}
                                onRequestClose={() => setModalVisible(!modalVisible)}>
                                <View style={styles.centeredView}>
                                    <View style={styles.modalView}>
                                        <Picker
                                            style={styles.picker}
                                            ref={ref}
                                            selectedValue={value}
                                            onValueChange={itemValue => {
                                                const itemValueNumber = Number(itemValue);
                                                const selectedItem = props?.values?.find(
                                                    v => v?.value === itemValueNumber
                                                );
                                                const selectedLabel = selectedItem ? selectedItem?.label : "";
                                                setLabelValue(selectedLabel);
                                                setValue(itemValueNumber);
                                                itemValueNumber && props.setSelectedValue(itemValueNumber);
                                            }}>
                                            {props.values.map((obj, index) => (
                                                <Picker.Item
                                                    label={obj.label}
                                                    value={obj.value}
                                                    key={index + key}
                                                    style={
                                                        obj.value === ""
                                                            ? { display: "none", opacity: 0, height: 0, width: 0 }
                                                            : {}
                                                    }
                                                />
                                            ))}
                                        </Picker>
                                        <Pressable style={[styles.button, styles.buttonClose]} onPress={handleConfirm}>
                                            <Text style={styles.textStyle}>{i18next.t<string>("confirm")}</Text>
                                        </Pressable>
                                    </View>
                                </View>
                            </Modal>
                        </View>
                    </>
                ) : (
                    <Picker
                        mode="dialog"
                        style={{ display: "none", opacity: 0, height: 0, width: 0 }}
                        ref={ref}
                        selectedValue={value}
                        onValueChange={itemValue => {
                            const itemValueNumber = Number(itemValue);
                            const selectedItem = props?.values?.find(v => v?.value === itemValueNumber);
                            const selectedLabel = selectedItem ? selectedItem.label : "";
                            setLabelValue(selectedLabel);
                            setValue(itemValueNumber);
                            itemValueNumber && props.setSelectedValue(itemValueNumber);
                        }}>
                        {props.values.map((obj, index) => (
                            <Picker.Item
                                label={obj.label}
                                value={obj.value}
                                key={index + key}
                                style={obj.value === "" ? { display: "none", opacity: 0, height: 0, width: 0 } : {}}
                            />
                        ))}
                    </Picker>
                )}
                <View style={styles.infoContainer}>
                    {value ? (
                        <Text key={key} style={styles.selectedText}>
                            {labelValue}
                        </Text>
                    ) : (
                        <Text style={styles.placeholderText}>{i18next.t<string>("select")}</Text>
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
        justifyContent: "center",
        alignItems: "center",
        width: "100%",
        backgroundColor: "rgba(0,0,0,0.2)",
    },
    modalView: {
        width: "90%",
        margin: 20,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 15,
        alignItems: "center",
        shadowColor: "#000",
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
        backgroundColor: "#F194FF",
    },
    buttonClose: {
        backgroundColor: "#2196F3",
    },
    textStyle: {
        color: "white",
        fontWeight: "bold",
        textAlign: "center",
    },
    modalText: {
        marginBottom: 15,
        textAlign: "center",
    },
    picker: {
        marginBottom: 40,
        width: "95%",
        padding: 0,
        paddingTop: 0,
    },
    infoContainer: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 5,
    },
    selectedText: {
        fontFamily: "poppins-reg",
        color: "black",
    },
    placeholderText: {
        fontFamily: "poppins-reg",
        color: "#C8CFDF",
    },
});
