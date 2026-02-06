import CustomButton from "../../components/buttons/CustomButton";
import InputBase from "../../components/inputs/InputBase";
import Colors from "../../constants/Colors";
import i18next, { t } from "i18next";
import * as React from "react";
import { Alert, Keyboard, StyleSheet, TextInput, View } from "react-native";
import { Text } from "react-native-paper";
import useAxios from "../../utils/AxiosInstance";
import { FormatTime } from "../../utils/helperFunctions";
import appConfg from "../../../config";

interface ClockPermissionProps {
    permission: string;
    day: any;
    closeAllSheets: () => void;
}

const ClockPermission = (props: ClockPermissionProps) => {
    const { day } = props;
    const [actualIn, setActualIn] = React.useState({ value: day?.actualIn?.slice(0, 5) ?? "", error: "" });
    const [actualOut, setActualOut] = React.useState({ value: day?.actualOut?.slice(0, 5) ?? "", error: "" });
    const [isLoading, setIsLoading] = React.useState(false);
    const { axiosApiInstance } = useAxios();
    const API_URL = appConfg.extra.apiUrl + "/attendance/permission/request";
    const handleTextChange = (text: string, setter: any) => {
        // Use a regular expression to validate the time format (hh:mm)
        // const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

        const [hours, minutes] = text.split(":");
        if (parseInt(hours, 10) <= 23 && parseInt(minutes, 10) <= 59) {
            // If the entered text matches the format and the values are within bounds, set it as the time
            setter({ value: text, error: "" });
        } else {
            setter({ value: text, error: t<string>("time_card.permissions.invalid_time_format") });
            // console.log("Invalid time values:", text);
        }
    };
    const onRequest = () => {
        Keyboard.dismiss();
        setIsLoading(true);
        axiosApiInstance
            .post(API_URL, {
                askedFor: props.permission,
                day: day,
                askedMinutes: null,
                requesterNote: null,
                requestedIn: FormatTime(actualIn.value),
                requestedOut: FormatTime(actualOut.value),
            })
            .then(response => {
                if (response?.data) {
                    props.closeAllSheets();
                    Alert.alert("", t<string>("time_card.permissions.success_message"), [
                        {
                            text: t<string>("attendance.ok"),
                        },
                    ]);
                } else {
                    console.log("response ", response?.data);
                }
            })
            .catch(error => {
                Alert.alert(
                    "",
                    t<string>(
                        error?.response?.data?.title === "Permission request already exists for this type"
                            ? "time_card.permissions.permission_error_message"
                            : "time_card.permissions.error_message"
                    ),
                    [
                        {
                            text: t<string>("attendance.ok"),
                        },
                    ]
                );
                console.log("error", error?.response?.data?.title);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    return (
        <View style={styles.container}>
            <View style={{ marginHorizontal: 20, marginVertical: 10 }}>
                <InputBase label={t<string>("time_card.permissions.actual_in")}>
                    <TextInput
                        placeholder={"09:00"}
                        blurOnSubmit={true}
                        style={{ color: "#000" }}
                        value={actualIn.value}
                        editable={day.actualIn ? false : true}
                        onChangeText={text => {
                            handleTextChange(text, setActualIn);
                        }}
                        textAlign={i18next.language === "ar" ? "right" : "left"}
                    />
                </InputBase>
                {actualIn.error ? <Text style={styles.error}>{actualIn.error}</Text> : null}
            </View>
            <View style={{ marginHorizontal: 20, marginVertical: 10 }}>
                <InputBase label={t<string>("time_card.permissions.actual_out")}>
                    <TextInput
                        placeholder={"17:00"}
                        blurOnSubmit={true}
                        style={{ color: "#000" }}
                        value={actualOut.value}
                        editable={day.actualOut ? false : true}
                        onChangeText={text => {
                            handleTextChange(text, setActualOut);
                        }}
                        textAlign={i18next.language === "ar" ? "right" : "left"}
                    />
                </InputBase>
                {actualOut.error ? <Text style={styles.error}>{actualOut.error}</Text> : null}
            </View>
            <View style={{ marginHorizontal: 20, marginVertical: 10 }}>
                <CustomButton
                    title={t<string>("attendance.request")}
                    onPress={onRequest}
                    isLoading={isLoading}
                    style={{
                        backgroundColor:
                            isLoading ||
                                actualIn.error != "" ||
                                actualOut.error != "" ||
                                (actualIn.value == "" && actualOut.value == "") ||
                                (Boolean(day?.actualIn?.slice(0, 5)) && actualOut.value == "") ||
                                (Boolean(day?.actualOut?.slice(0, 5)) && actualIn.value == "")
                                ? "grey"
                                : Colors.light.tabIconSelected,
                    }}
                    disabled={
                        actualIn.error ||
                            actualOut.error ||
                            (!actualIn.value && !actualOut.value) ||
                            (Boolean(day?.actualIn?.slice(0, 5)) && actualOut.value == "") ||
                            (Boolean(day?.actualOut?.slice(0, 5)) && actualIn.value == "")
                            ? true
                            : false || isLoading
                    }
                />
            </View>
        </View>
    );
};

export default ClockPermission;

const styles = StyleSheet.create({
    container: {},
    error: {
        color: "red",
    },
});
