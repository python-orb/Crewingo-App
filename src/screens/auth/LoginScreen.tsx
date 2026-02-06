import { useCallback, useState } from "react";
import { AxiosError } from "axios";
import React from "react";
import CustomButton from "../../components/buttons/CustomButton";
import InputBase from "../../components/inputs/InputBase";
import Layout from "../../constants/Layout";
import { useAuthState } from "../../context/AuthContext";
import * as Keychain from "react-native-keychain";
import i18next, { t } from "i18next";
import Feather from "react-native-vector-icons/Feather";
import {
    Alert,
    DevSettings,
    I18nManager,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import CountryPicker from "react-native-country-picker-modal";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "react-query";
import { login } from "../../services/AuthService";
import { changeLang } from "../../services/EmployeeService";
import { version } from "../../../package.json";
import appConfg from "../../../config";
// import RNRestart from 'react-native-restart';

type LoginScreenProps = {
    navigation: {
        navigate: (screen: string) => void;
    };
};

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
        alignItems: I18nManager.isRTL ? "flex-start" : "flex-end",
        padding: 16,
        marginTop: 20,
    }),
});

function LoginScreen(props: LoginScreenProps) {
    const [isSecureTextEntry, setIsSecureTextEntry] = useState(true);
    const [email, setEmail] = useState("");
    const [disabled, setDisabled] = useState(false);
    const [phoneNumber, setPhoneNumber] = useState("");
    const [show, setShow] = useState(false);
    const [countryCode, setCountryCode] = useState("+20");
    const [countryCca2, setCountryCca2] = useState("EG");
    const [isLoginWithEmail, setIsLoginWithEmail] = useState(true);
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { setAuthToken, setUser } = useAuthState();
    const [errorMsg, setErrorMsg] = useState("");
    const queryClient = useQueryClient();
    const [isPickerVisible, setIsPickerVisible] = useState(false);

    const onSelectCountry = (country: any) => {
        setCountryCode(`+${country.callingCode[0]}`);
        setCountryCca2(country.cca2);
        setIsPickerVisible(false);
    };

    const onPressLogin = () => {
        if (
            (!email && isLoginWithEmail) ||
            (!phoneNumber && !isLoginWithEmail) ||
            !password
        ) {
            return false;
        }

        setIsLoading(true);
        queryClient.setQueryData("account-details", {});
        queryClient.removeQueries();

        const formattedPhoneNumber = phoneNumber.startsWith("0")
            ? phoneNumber.substring(1)
            : phoneNumber;

        const loginInput = isLoginWithEmail
            ? email.trim()
            : `${countryCode}${formattedPhoneNumber.trim()}`;
        const passwordInput = password.trim();

        setErrorMsg("");

        login(loginInput, passwordInput)
            .then(async (res) => {
                setIsLoading(false);
                setAuthToken({ idToken: res.data?.id_token });
                await Keychain.setGenericPassword("id_token", res.data?.id_token);
                changeLang(i18next.language, res.data?.id_token, true);
            })
            .catch((err: AxiosError) => {
                if (err.response?.status) {
                    setErrorMsg(t("sign_in_error"));
                } else if (!err.response) {
                    setErrorMsg(t("no_internet"));
                } else {
                    setErrorMsg(t("general_error"));
                }
                setIsLoading(false);
            });
    };

    const onLayoutRootView = useCallback(async () => {
        if (setIsLoading) {
            // SplashScreen.hide(); // Uncomment if using splash screen
        }
    }, [setIsLoading]);

    const handlePress = async () => {
        if (disabled) return;

        setDisabled(true); // disable after first press

        try {
            await Layout.changeLang();
            Alert.alert(t("killApp"));
        } catch (error) {
            console.error("Error changing language:", error);
            setDisabled(false); // re-enable if something fails
        }
    };

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                >
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <TouchableOpacity
                            style={styles.lang()}
                            onPress={handlePress}
                            disabled={disabled}
                        >
                            <Text
                                style={{
                                    marginTop: 30,
                                    textAlign: "center",
                                    fontSize: 16,
                                    color: "#4AB74B",
                                    paddingHorizontal: 16,
                                    fontFamily: "Poppins_500Medium",
                                }}
                            >
                                {i18next.t<string>("lang")}
                            </Text>
                        </TouchableOpacity>
                        <View style={styles.container} onLayout={onLayoutRootView}>
                            <Image
                                source={require("../../assets/images/crewingoLogo.png")}
                                resizeMode="contain"
                                style={{ width: 170 }}
                            />
                            <Text
                                style={{
                                    marginTop: 30,
                                    textAlign: "center",
                                    color: "#000",
                                    fontSize: 16,
                                    paddingHorizontal: 20,
                                    fontFamily: "Poppins_500Medium",
                                }}
                            >
                                {i18next.t<string>("login_label")}
                            </Text>
                        </View>
                        <View style={{ marginTop: 40, marginLeft: 20, marginRight: 20 }}>
                            <TouchableOpacity
                                onPress={() => setIsLoginWithEmail(!isLoginWithEmail)}
                                style={{ marginBottom: 20, alignItems: "center" }}
                            >
                                <Text style={{ fontSize: 16, color: "#4AB74B" }}>
                                    {isLoginWithEmail ? t("login_with_phone") : t("login_with_email")}
                                </Text>
                            </TouchableOpacity>

                            {isLoginWithEmail ? (
                                <InputBase
                                    label={i18next.t("email")}
                                    style={{ marginBottom: 30 }}
                                >
                                    <TextInput
                                        style={{
                                            paddingTop: 0,
                                            minWidth: "70%",
                                            color: "black",
                                            fontFamily: "poppins-reg",
                                            textAlign: I18nManager.isRTL ? "right" : "left",
                                        }}
                                        value={email}
                                        onChangeText={(text) => {
                                            setEmail(text);
                                            setErrorMsg("");
                                        }}
                                        placeholder={i18next.t("placeholder")}
                                    />
                                </InputBase>
                            ) : (
                                <InputBase
                                    label={i18next.t("phonenumebr")}
                                    style={{ marginBottom: 30 }}
                                >
                                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                                        <TouchableOpacity
                                            onPress={() => setIsPickerVisible(true)}
                                            style={{
                                                flexDirection: "row",
                                                alignItems: "center",
                                                borderBottomWidth: 1,
                                                borderColor: "#ccc",
                                                paddingVertical: 10,
                                            }}
                                        >
                                            <Text style={{ marginRight: 10 }}>
                                                {countryCode && countryCca2
                                                    ? `${countryCca2} ${countryCode}`
                                                    : ""}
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
                                                color: "black",
                                                fontFamily: "poppins-reg",
                                                textAlign: I18nManager.isRTL ? "right" : "left",
                                                marginLeft: 10,
                                            }}
                                            value={phoneNumber}
                                            onChangeText={(text) => {
                                                setPhoneNumber(text);
                                                setErrorMsg("");
                                            }}
                                            placeholder={i18next.t("EnterPhoneNumber")}
                                            keyboardType="phone-pad"
                                        />
                                    </View>
                                </InputBase>
                            )}

                            <InputBase
                                label={i18next.t("password")}
                                style={{ alignItems: "flex-start" }}
                            >
                                <View
                                    style={{
                                        justifyContent: "space-between",
                                        flexDirection: "row",
                                        width: "100%",
                                    }}
                                >
                                    <TextInput
                                        secureTextEntry={isSecureTextEntry}
                                        style={{
                                            paddingTop: 0,
                                            minWidth: "70%",
                                            color: "black",
                                            fontFamily: "poppins-reg",
                                            textAlign: I18nManager.isRTL ? "right" : "left",
                                        }}
                                        placeholder={i18next.t("placeholder")}
                                        onChangeText={(text) => {
                                            setPassword(text);
                                            setErrorMsg("");
                                        }}
                                        value={password}
                                    />
                                    <TouchableOpacity
                                        onPress={() => setIsSecureTextEntry(!isSecureTextEntry)}
                                    >
                                        <Feather
                                            name={!isSecureTextEntry ? "eye" : "eye-off"}
                                            color={"gray"}
                                            size={20}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </InputBase>

                            <TouchableOpacity
                                style={{ alignItems: "flex-start", marginTop: 20 }}
                                onPress={() => {
                                    props.navigation.navigate("ForgetPassword");
                                }}
                            >
                                <Text
                                    style={{
                                        textAlign: "center",
                                        color: "#000",
                                        fontSize: 13,
                                        paddingHorizontal: 10,
                                        fontFamily: "Poppins_500Medium",
                                    }}
                                >
                                    {i18next.t<string>("forget_pass")}
                                </Text>
                            </TouchableOpacity>

                            <CustomButton
                                style={{ height: 48, marginTop: 40 }}
                                title={t("sign_in_button")}
                                onPress={onPressLogin}
                                isLoading={isLoading}
                            />
                            <View style={{ alignItems: "flex-start" }}>
                                <Text style={styles.messageText}>{errorMsg}</Text>
                            </View>
                        </View>

                        <View style={styles.footerContainer}></View>
                        <View style={{ margin: 30, alignSelf: "flex-end" }}>
                            <Text style={{ color: "#000" }}>{`${appConfg.extra.displayEnv}.V${version}`}</Text>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
        </SafeAreaView>
    );
}
export default LoginScreen;