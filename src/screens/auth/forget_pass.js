import CustomButton from "../../components/buttons/CustomButton";
import InputBase from "../../components/inputs/InputBase";
import i18next, { t } from "../../assets/i18n/i18n";
import React, { useState } from "react";
import { Alert, I18nManager, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import CountryPicker from "react-native-country-picker-modal";
import { resetPassword } from "../../services/apis";

const styles = StyleSheet.create({
    container: {
        alignSelf: "stretch",
        textAlign: "center",
        alignItems: "center",
        marginTop: 50,
        backgroundColor: "#FFFFFF",
    },
    footerContainer: {
        alignSelf: "stretch",
        textAlign: "center",
        alignItems: "center",
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
    },
    messageText: {
        marginTop: 15,
        fontFamily: "poppins-reg",
        color: "red",
        textAlign: "left",
    },
    imageStyle: {
        height: undefined,
        resizeMode: "contain",
        width: undefined,
        alignSelf: "center",
        flex: 1,
    },
    lang: () => ({
        alignItems: "flex-end",
        padding: 16,
        marginTop: 20,
    }),
});

export default function ForgetPassword({ navigation }) {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [isLoginWithEmail, setIsLoginWithEmail] = useState(true);
    const [isPickerVisible, setIsPickerVisible] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState("");
    const [countryCode, setCountryCode] = useState("+20");
    const [countryCca2, setCountryCca2] = useState("EG");

    // const isValidEmail = () => {
    //     return String(email)
    //         .toLowerCase()
    //         .match(
    //             /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    //         );
    // };

    const showAlert = () => {
        Alert.alert(
            '',
            i18next.t("email_sent"),  
            [
              {
                text: i18next.t("ok"),  
                onPress: () => navigation.goBack()  
              }
            ],
            { cancelable: false }
          );
    };

    const sendEmail = () => {
        setLoading(true);
        if ((!email && isLoginWithEmail) || (!phoneNumber && !isLoginWithEmail)) {
            return false;
        }
        const formattedPhoneNumber = phoneNumber.startsWith("0") ? phoneNumber.substring(1) : phoneNumber;

        const loginInput = isLoginWithEmail ? email.trim() : `${countryCode}${formattedPhoneNumber.trim()}`;
        // console.log("logininput ", loginInput);
        resetPassword(loginInput)
        .then(response => {
            setLoading(false);
            
            if (response && response?.status === 200) {
                console.log("suckit===>>>", response);
                
                showAlert();

            } else {
                const errorMessage = response?.data?.message || t("something_went_wrong");
                Alert.alert(t("error"), errorMessage);
            }
        })
        .catch(error => {
            setLoading(false);
            setErrorMsg(t("general_error"));
            Alert.alert('', t("email_sent"));
        });
    };

    const onSelectCountry = country => {
        setCountryCode(`+${country.callingCode[0]}`);
        setCountryCca2(country.cca2);
        setIsPickerVisible(false);
    };

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.container}>
                <Text
                    style={{
                        textAlign: "center",
                        color: '#000',
                        fontSize: 20,
                        paddingHorizontal: 10,
                        fontWeight: "bold",
                        fontFamily: "Poppins_500Medium",
                    }}>
                    {i18next.t("forget_label")}
                </Text>
                <Text
                    style={{
                        marginTop: 10,
                        textAlign: "center",
                        color: '#000',
                        fontSize: 13,
                        fontWeight: "400",
                        paddingHorizontal: 30,
                        fontFamily: "Poppins_500Medium",
                    }}>
                    {i18next.t("forget_desc")}
                </Text>
            </View>
            <View
                style={{
                    marginTop: 40,
                    marginLeft: 20,
                    marginRight: 20,
                }}>
                <TouchableOpacity
                    onPress={() => setIsLoginWithEmail(!isLoginWithEmail)}
                    style={{ marginBottom: 20, alignItems: "center" }}>
                    <Text style={{ fontSize: 16, color: "#4AB74B" }}>
                        {isLoginWithEmail ? i18next.t("login_with_phone") : i18next.t("login_with_email")}
                    </Text>
                </TouchableOpacity>
                {isLoginWithEmail ? (
                    <InputBase label={i18next.t("email")} style={{ marginBottom: 30, alignItems: "flex-start" }}>
                        <TextInput
                            style={{
                                paddingTop: 0,
                                minWidth: "70%",
                                color: '#000',
                                fontFamily: "poppins-reg",
                                textAlign: I18nManager.isRTL ? "right" : "left",
                            }}
                            value={email}
                            onChangeText={text => {
                                setEmail(text);
                                setErrorMsg("");
                            }}
                            placeholder={i18next.t("placeholder")}
                        />
                    </InputBase>
                ) : (
                    <InputBase label={i18next.t("phonenumebr")} style={{ marginBottom: 30, alignItems: "flex-start" }}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <TouchableOpacity
                                onPress={() => setIsPickerVisible(true)}
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    borderBottomWidth: 1,
                                    borderColor: "#ccc",
                                    paddingVertical: 10,
                                }}>
                                <Text style={{ marginRight: 10, color: '#000' }}>
                                    {countryCode && countryCca2 ? `${countryCca2} ${countryCode}` : ""}
                                </Text>
                            </TouchableOpacity>
                            <CountryPicker
                                {...{
                                    countryCode,
                                    withCallingCode: true,
                                    withFlag: true,
                                    withEmoji: true,
                                    withFilter: true,
                                    onSelect: onSelectCountry,
                                    onClose: () => setIsPickerVisible(false),
                                    visible: isPickerVisible,
                                    renderFlagButton: () => (
                                        <View>
                                            <Text></Text>
                                        </View>
                                    ),
                                }}
                            />
                            <TextInput
                                style={{
                                    paddingTop: 0,
                                    minWidth: "70%",
                                    color: '#000',
                                    fontFamily: "poppins-reg",
                                    textAlign: I18nManager.isRTL ? "right" : "left",
                                    marginLeft: 10,
                                }}
                                value={phoneNumber}
                                onChangeText={text => {
                                    setPhoneNumber(text);
                                    setErrorMsg("");
                                }}
                                placeholder={i18next.t("EnterPhoneNumber")}
                                keyboardType="phone-pad"
                            />
                        </View>
                    </InputBase>
                )}
                <CustomButton
                    style={{ height: 48, marginTop: 30 }}
                    title={i18next.t("send")}
                    onPress={sendEmail}
                    isLoading={loading}
                    disabledWithEmail={!email}
                    disabledWithPhone={!phoneNumber}
                />
                <View style={{ alignItems: "flex-start" }}>
                    <Text style={styles.messageText}>{errorMsg}</Text>
                </View>
            </View>
        </View>
    );
}
