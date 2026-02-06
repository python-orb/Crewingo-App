// import { AntDesign } from "@expo/vector-icons";
import Icon from "react-native-vector-icons/AntDesign";
import { AxiosError } from "axios";
import { Text, View } from "../../components/Themed";
import CustomButton from "../../components/buttons/CustomButton";
import InputBase from "../../components/inputs/InputBase";
import CustomPicker from "../../components/inputs/form/CustomPicker";
import Layout from "../../constants/Layout";
import { useAuthState } from "../../context/AuthContext";
import NetInfo from '@react-native-community/netinfo';
import i18next, { t } from "i18next";
import { User } from "../../models/User";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    I18nManager,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from "react-native";
import { Avatar } from "react-native-paper";
import { useMutation } from "react-query";
import { updateEmployeeInfo, useGetEmployee } from "../../services/EmployeeService";
import { getCities, requestLoan } from "../../services/apis";
import appConfg from "../../../config";

export default function CreateLoan(props) {
    const { user, authToken } = useAuthState();
    const { data, isLoading: loading, error, refetch } = useGetEmployee(user.login ? user.login.substring(1, 7) : null);
    const { mutateAsync: loanMutateAsync, isLoading: loanLoading } = useMutation(
        async (variables: { type: string; amount: number }) => {
            return requestLoan({
                type: variables.type,
                amount: variables.amount
            });
        }
    );
    const [userInfo, setData] = useState<User>({ ...data, loanType: "AutoFinance" });
    const [amount, setAmount] = useState<number>(0);
    const [cities, setCities] = useState<any>(null);
    const [modified, setModified] = useState<boolean>(false);
    const [preLoading, setLoading] = useState<boolean>(true);

    function fetchCities() {
        getCities().then(async res => {
            let response = await res.json();
            if (res && res.status === 200) {
                let arr = new Array();
                await response?.map(item => {
                    arr?.push({
                        label: item?.name,
                        value: item?.id,
                    });
                });
                setCities(arr);
                setLoading(false);
            }
        });
    }
    if (!cities) {
        fetchCities();
    }

    const apply = async () => {
        const status = await NetInfo.fetch();
        if (status.isConnected) {
            if (modified) {
                updateEmployeeInfo(authToken.idToken ? authToken.idToken : "", { id: data?.id, ...userInfo }, data?.id)
                    .then(() => {
                        return loanMutateAsync({
                            type: userInfo.loanType ? userInfo.loanType : "AutoFinance",
                            amount: amount,
                        }).then((response: any) => {
                            if (response.status === 200) {
                                refetch();
                                props.navigation.navigate("PerksScreen", { loanCreated: true });
                            } else {
                                Alert.alert(t("alert"), t("error"), [{ text: t("ok"), onPress: () => { } }]);
                            }
                        });
                    })
                    .catch(e => showErrorMsg(e));
            } else {
                mutateAsync({ type: userInfo.loanType ? userInfo.loanType : "AutoFinance", amount: amount })
                    .then(response => {
                        if (response.status === 200) {
                            refetch();
                            props.navigation.navigate("PerksScreen", { loanCreated: true });
                        } else {
                            Alert.alert(t("alert"), t("error"), [{ text: t("ok"), onPress: () => { } }]);
                        }
                    })
                    .catch(e => showErrorMsg(e));
            }
        } else {
            Alert.alert(t("alert"), t("no_internet"), [{ text: t("ok"), onPress: () => { } }]);
        }
    };

    const showErrorMsg = (err: AxiosError) => {
        if (err.response?.status) {
            Alert.alert(t("alert"), t("error"), [{ text: t("ok"), onPress: () => { } }]);
        } else if (!err.response) {
            Alert.alert(t("alert"), t("no_internet"), [{ text: t("ok"), onPress: () => { } }]);
        } else {
            Alert.alert(t("alert"), t("no_internet"), [{ text: t("ok"), onPress: () => { } }]);
        }
    };

    const haveMissingData = () => {
        return (
            !userInfo?.firstName ||
            !userInfo?.familyName ||
            !userInfo?.mobileNumber ||
            !userInfo?.iDNumber ||
            !userInfo?.addressLine1 ||
            !userInfo?.city ||
            !amount
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                {userInfo?.photo ? (
                    <Avatar.Image
                        source={{ uri: appConfg.extra.apiUrl + "/file/" + userInfo.photo }}
                        style={{ marginEnd: 14, backgroundColor: "transparent" }}
                    />
                ) : (
                    <Avatar.Image
                        source={require("../../assets/images/oneFinanceLogo.png")}
                        style={{ marginEnd: 14, backgroundColor: "transparent" }}
                    />
                )}
                <Text style={styles.header_title}>{t<string>("loans.oneFinance")}</Text>
                <TouchableOpacity
                    style={{ position: "absolute", right: 20, top: 20 }}
                    onPress={() => props.navigation.goBack()}>
                    <Icon name={"close"} size={25} />
                </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.title}>{t<string>("loans.one_finance")}</Text>
                <InputBase label={i18next.t("loans.first_name")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        editable={!data?.firstName}
                        placeholder={i18next.t("placeholder")}
                        onChangeText={text => {
                            setData({ ...userInfo, firstName: text });
                            setModified(true);
                        }}
                        value={userInfo.firstName}
                    />
                </InputBase>
                <InputBase label={i18next.t("loans.last_name")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        editable={!data.familyName}
                        placeholder={i18next.t("placeholder")}
                        onChangeText={text => {
                            setData({ ...userInfo, familyName: text });
                            setModified(true);
                        }}
                        value={userInfo.familyName}
                    />
                </InputBase>
                <InputBase label={i18next.t("loans.middle_name")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        editable={!data.fatherName}
                        placeholder={i18next.t("placeholder")}
                        onChangeText={text => {
                            setData({ ...userInfo, fatherName: text });
                            setModified(true);
                        }}
                        value={userInfo.fatherName}
                    />
                </InputBase>
                <InputBase label={i18next.t("loans.phone")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        editable={!data.mobileNumber}
                        keyboardType={"numeric"}
                        placeholder={i18next.t("placeholder")}
                        onChangeText={text => {
                            setData({ ...userInfo, mobileNumber: text });
                            setModified(true);
                        }}
                        value={userInfo.mobileNumber}
                    />
                </InputBase>
                <InputBase label={i18next.t("loans.id")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        editable={!data.iDNumber}
                        keyboardType={"numeric"}
                        placeholder={i18next.t("placeholder")}
                        onChangeText={text => {
                            setData({ ...userInfo, iDNumber: text });
                            setModified(true);
                        }}
                        value={userInfo.iDNumber}
                    />
                </InputBase>
                {data?.city ? (
                    <InputBase label={i18next.t("loans.city")} style={{ marginVertical: 10 }}>
                        <TextInput
                            style={{
                                paddingTop: 0,
                                minWidth: "70%",
                                fontFamily: "poppins-reg",
                                textAlign: I18nManager.isRTL ? "right" : "left",
                            }}
                            editable={false}
                            onChangeText={text => {
                                setData({ ...userInfo, addressLine1: text });
                                setModified(true);
                            }}
                            value={data?.city?.name}
                        />
                    </InputBase>
                ) : (
                    <CustomPicker
                        selectedValue={userInfo?.city ? userInfo?.city?.name : ""}
                        values={cities ? cities : []}
                        label={t<string>("loans.city")}
                        labelValue={userInfo?.city ? userInfo?.city : "select.."}
                        setSelectedValue={value => {
                            setData({
                                ...userInfo,
                                city: { id: value, name: cities?.find(item => item?.value === value)?.label },
                            });
                        }}
                    />
                )}
                <InputBase label={i18next.t("loans.address")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        editable={!data?.addressLine1}
                        placeholder={i18next.t("placeholder")}
                        onChangeText={text => {
                            setData({ ...userInfo, addressLine1: text });
                            setModified(true);
                        }}
                        value={userInfo.addressLine1}
                    />
                </InputBase>
                <CustomPicker
                    selectedValue={userInfo.loanType ? userInfo.loanType : "AutoFinance"}
                    values={LOAN_TYPES}
                    label={t<string>("loans.product_type")}
                    labelValue={I18nManager.isRTL ? "تقسيط سيارة" : "Auto finance"}
                    setSelectedValue={value => {
                        setData({ ...userInfo, loanType: value });
                    }}
                />
                <InputBase label={i18next.t("loans.amount")} style={{ marginVertical: 10 }}>
                    <TextInput
                        style={{
                            paddingTop: 0,
                            minWidth: "70%",
                            fontFamily: "poppins-reg",
                            textAlign: I18nManager.isRTL ? "right" : "left",
                        }}
                        keyboardType={"numeric"}
                        placeholder={i18next.t<string>("placeholder")}
                        onChangeText={text => {
                            setAmount(parseInt(text) ? parseInt(text) : 0);
                        }}
                        value={amount.toString()}
                    />
                </InputBase>
            </ScrollView>
            <View style={{ padding: 20, backgroundColor: "#FFFFFF" }}>
                <Text style={styles.terms}>{t<string>("loans.terms")}</Text>
                <CustomButton
                    title={t<string>("loans.apply")}
                    onPress={() => apply()}
                    disabled={haveMissingData()}
                    style={{ opacity: haveMissingData() ? 0.6 : 1 }}
                />
            </View>
            {preLoading && (
                <View
                    style={{
                        width: Layout.window.width,
                        height: Layout.window.height,
                        justifyContent: "center",
                        alignItems: "center",
                        position: "absolute",
                        top: 0,
                        left: 0,
                        backgroundColor: "rgba(0,0,0,0.1)",
                    }}>
                    <ActivityIndicator size={"large"} color={"black"} />
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#FFFFFF",
        flex: 1,
        padding: 10,
    },
    title: {
        fontSize: 14,
        fontWeight: "bold",
        fontFamily: "Poppins_500Medium",
        marginVertical: 20,
        textAlign: "left",
        color: "#919CB4",
    },
    separator: {
        marginVertical: 30,
        height: 1,
        width: "80%",
    },
    scroll: {
        padding: 20,
    },
    header: {
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        width: "100%",
        paddingHorizontal: 20,
        paddingVertical: 10,
        marginTop: Platform.OS === "ios" ? 5 : 20,
        alignItems: "center",
        borderBottomWidth: 0.5,
        borderColor: "rgba(0,0,0,0.2)",
    },
    header_title: {
        backgroundColor: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
        fontFamily: "Poppins_500Medium",
        paddingHorizontal: 10,
        color: "#000",
        width: "70%",
        textAlign: "left",
    },
    item: {
        flexDirection: "row",
        padding: 10,
    },
    item_info: {
        width: "80%",
    },
    info_name: {
        fontSize: 18,
        fontWeight: "600",
        fontFamily: "Poppins_500Medium",
        marginHorizontal: 10,
        color: "#000",
        textAlign: "left",
        marginTop: 10,
    },
    info_logo: {
        width: 70,
        height: 70,
        borderRadius: 35,
    },
    req_txt: {
        fontSize: 16,
        fontWeight: "900",
        fontFamily: "Poppins_500Medium",
        color: "#000",
        textAlign: "center",
    },
    btn: {
        width: "50%",
        marginTop: 20,
        justifyContent: "flex-end",
        //  alignSelf: 'flex-end',
        padding: 8,
        borderRadius: 15,
        borderColor: "#4AB74B",
        borderWidth: 1,
        // borderStyle:'dashed'
    },
    terms: {
        fontSize: 16,
        fontWeight: "700",
        fontFamily: "Poppins_500Medium",
        color: "#000",
        alignSelf: "flex-start",
        marginBottom: 8,
        paddingHorizontal: 8,
        // textAlign: 'center'
    },
});

const LOAN_TYPES = [
    {
        label: I18nManager.isRTL ? "تقسيط سيارة" : "Auto finance",
        value: "AutoFinance",
    },
    {
        label: I18nManager.isRTL ? "تقسيط رعاية صحية" : "Healthcare",
        value: "Healthcare",
    },
    {
        label: I18nManager.isRTL ? "تقسيط مصاريف دراسية" : "Education Loan",
        value: "EducationLoan",
    },
];
function mutateAsync(arg0: { type: string; amount: number; }) {
    throw new Error("Function not implemented.");
}

