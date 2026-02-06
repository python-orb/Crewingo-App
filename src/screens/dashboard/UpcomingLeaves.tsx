// import { AntDesign } from "@expo/vector-icons";
import Icon from "react-native-vector-icons/AntDesign";
import i18next from "../../assets/i18n/i18n";
import CustomButton from "../../components/buttons/CustomButton";
import { t } from "i18next";
import { TimeOffRequest, TimeOffStatus } from "../../models/UpcomingLeave";
import moment from "moment";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { deleteTimeoffRequest, useTransactionTimeOff, useUpcomingTimeOffRequests } from "../../services/LeavesService";

const styles = StyleSheet.create({
    switchContainer: {
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        marginHorizontal: "auto",
        justifyContent: "center",
    },
    switchText: {
        fontFamily: "poppins-reg",
        color: '#000',
        fontSize: 14,
        fontWeight: "700",
    },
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
        borderStyle: "solid",
        borderWidth: 1,
        borderColor: "#EEF2FA",
        borderRadius: 10,
        margin: 5,
        marginTop: 1,
        padding: 15,
        alignItems: "flex-start",
    },
    typeText: {
        fontFamily: "poppins-reg",
        color: '#000',
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 10,
    },
    dateText: {
        fontFamily: "poppins-reg",
        color: '#000',
        fontSize: 14,
        fontWeight: "400",
        marginBottom: 10,
    },
    approvedText: {
        fontFamily: "poppins-reg",
        color: '#000',
        fontSize: 14,
        fontWeight: "400",
        marginBottom: 10,
    },
    pendingText: {
        fontFamily: "poppins-reg",
        color: '#000',
        fontSize: 14,
        fontWeight: "400",
        marginBottom: 10,
    },
});

export default function UpcomingLeaves() {
    const { data, isLoading, error, refetch } = useUpcomingTimeOffRequests();
    const { mutateAsync } = deleteTimeoffRequest();
    const [upcomingLeaves, setUpcomingLeaves] = useState<TimeOffRequest[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const { mutateAsync: transationTimeOffAsync } = useTransactionTimeOff();

    const [isLeavesHistoryEnabled, setIsLeavesHistoryEnabled] = useState(false);
    const toggleSwitch = () => setIsLeavesHistoryEnabled(previousState => !previousState);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        refetch().then(() => {
            setRefreshing(false);
        });
    }, []);

    const isUpcomingLeave = (request: TimeOffRequest) =>
        new Date(request?.startDate || "").setHours(0, 0, 0, 0) >= new Date().setHours(0, 0, 0, 0) ||
        (request?.endDate && new Date(request?.endDate || "").setHours(0, 0, 0, 0) >= new Date().setHours(0, 0, 0, 0));

    useEffect(() => {
        const leaves = data || [];
        if (isLeavesHistoryEnabled === false) {
            const upcomingFiltered = leaves.filter(request => request && isUpcomingLeave(request));
            setUpcomingLeaves(upcomingFiltered);
        } else {
            setUpcomingLeaves(data);
        }
        // console.log("timeOff ");
    }, [data, isLeavesHistoryEnabled]);

    const deleteItem = (id: number) => {
        // console.log("id async ", id);
        Alert.alert(t("alert"), t("home.delete_sure"), [
            {
                text: t("ok"),
                onPress: () => {
                    mutateAsync(id)
                        .then(response => {
                            if (response.status === 204) {
                                onRefresh();
                                // console.log("response status ", response.status);
                            } else {
                                // console.log("else");
                            }
                        })
                        .catch(e => {
                            console.log("error ", e);
                        });
                },
            },
            {
                text: t("cancel"),
                onPress: () => { },
            },
        ]);
    };

    const transitionTimeOff = (timeOff: TimeOffRequest, status: TimeOffStatus) => {
        if (!timeOff.id) {
            return;
        }

        Alert.alert(t("alert"), t("home.withdraw_sure"), [
            {
                text: t("ok"),
                onPress: () => {
                    transationTimeOffAsync({
                        reqId: timeOff.id,
                        transition: status,
                    })
                        .then(response => {
                            if (response.status === 200) {
                                onRefresh();
                            } else {
                            }
                        })
                        .catch(e => {
                            console.log(e);
                        });
                },
            },
            {
                text: t("cancel"),
                onPress: () => { },
            },
        ]);
    };

    const getDateFormat = (date: string | undefined) => {
        return date ? moment(date).format("dddd DD MMM yyyy") : "";
    };

    const getType = (leave: TimeOffRequest) => {
        switch (leave?.type) {
            case "WorkingFromHome":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_home")}</Text>;
            case "Sick":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_sick")}</Text>;
            case "Holiday":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_holiday")}</Text>;
            case "Hajj":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_hajj")}</Text>;
            case "Maternity":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_maternity")}</Text>;
            case "Meeting":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_meeting")}</Text>;
            case "UnpaidLeave":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_unpaid")}</Text>;
            case "PersonalDay":
                return <Text style={styles.typeText}>{i18next.t<string>("home.type_personal")}</Text>;
            default:
                return <Text style={styles.typeText}>{leave?.type}</Text>;
        }
    };

    const getStatus = (leave: TimeOffRequest) => {
        switch (leave?.status) {
            case TimeOffStatus.Approved:
                return (
                    <>
                        <Text style={{ color: "#4AB74B", fontWeight: "700", fontSize: 14 }}>
                            {i18next.t<string>("home.status_approved")}
                        </Text>
                        {leave?.approvedBy && (
                            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }}>
                                <Text style={{ color: "#919CB4", fontWeight: "bold", marginRight: 20 }}>{`${t(
                                    "home.approvedBy"
                                )}`}</Text>
                                <Text style={{ color: "#000", fontWeight: "bold", marginRight: 20 }}>
                                    {leave?.approvedBy?.firstName + " " + leave.approvedBy.familyName}
                                </Text>
                            </View>
                        )}
                    </>
                );
            case TimeOffStatus.Pending:
                return (
                    <Text style={{ color: "#F7C25B", fontWeight: "700", fontSize: 14 }}>
                        {i18next.t<string>("home.status_pending")}
                    </Text>
                );
            case TimeOffStatus.SemiApproved:
                return (
                    <>
                        <Text style={{ color: "#F7C25B", fontWeight: "700", fontSize: 14 }}>
                            {i18next.t<string>("home.status_pending")}
                        </Text>
                        {leave?.approvedBy && (
                            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 12 }}>
                                <Text style={{ color: "#919CB4", fontWeight: "bold", marginRight: 20 }}>{`${t(
                                    "home.approvedBy"
                                )}`}</Text>
                                <Text style={{ color: "#000", fontWeight: "bold", marginRight: 20 }}>
                                    {leave?.approvedBy?.firstName}
                                </Text>
                            </View>
                        )}
                    </>
                );
            case TimeOffStatus.Declined:
                return (
                    <Text style={{ color: "red", fontWeight: "700", fontSize: 14 }}>
                        {i18next.t<string>("home.status_declined")}
                    </Text>
                );
            case TimeOffStatus.WithdrawApproved:
                return (
                    <Text style={{ color: "red", fontWeight: "700", fontSize: 14 }}>
                        {i18next.t<string>("home.status_withdrawn_approved")}
                    </Text>
                );

            case TimeOffStatus.WithdrawSemiApproved:
                return (
                    <Text style={{ color: "orange", fontWeight: "700", fontSize: 14 }}>
                        {i18next.t<string>("home.status_withdrawn_semi_approved")}
                    </Text>
                );
            case TimeOffStatus.WithdrawPending:
                return (
                    <Text style={{ color: "orange", fontWeight: "700", fontSize: 14 }}>
                        {i18next.t<string>("home.status_withdrawn_pending")}
                    </Text>
                );
            default:
                return <Text style={{ color: "#4AB74B", fontWeight: "700", fontSize: 14 }}>N/A</Text>;
        }
    };

    const isWithdrawButtonDisabeld = () =>
        process.env.DISABLE_WITHDRAW ? Boolean(process.env.DISABLE_WITHDRAW) : false;

    const renderLeaveCard = (leave: TimeOffRequest) => {
        return (
            <>
                <View style={styles.cardContainer}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
                        {getType(leave)}
                        {(leave.status === TimeOffStatus.Pending || leave.status === TimeOffStatus.SemiApproved) &&
                            isUpcomingLeave(leave) && (
                                <TouchableOpacity
                                    onPress={() => {
                                        deleteItem(leave.id);
                                    }}
                                    style={{ width: "10%" }}>
                                    <Icon name={"delete"} size={25} color={"red"} />
                                </TouchableOpacity>
                            )}
                        {leave.status === TimeOffStatus.Approved && (
                            <View
                                style={{
                                    maxWidth: 120,
                                }}>
                                <CustomButton
                                    style={{
                                        paddingHorizontal: 10,
                                        paddingVertical: 0,
                                        backgroundColor: "orange",
                                    }}
                                    textStyle={{
                                        fontSize: 12,
                                        color: "#FFF",
                                    }}
                                    title={i18next.t<string>("home.withdraw_request")}
                                    onPress={() => {
                                        transitionTimeOff(leave, TimeOffStatus.WithdrawPending);
                                    }}
                                />
                            </View>
                        )}
                    </View>
                    <View style={{ display: "flex" }}>
                        <Text style={styles.dateText}>{`${getDateFormat(leave.startDate)} ${leave.endDate !== leave.startDate
                            ? ` ${t<string>("to")} ` + getDateFormat(leave.endDate)
                            : ""
                            }`}</Text>
                    </View>
                    {getStatus(leave)}
                </View>
            </>
        );
    };

    return (
        <>
            <View style={styles.switchContainer}>
                <Text style={styles.switchText}>{i18next.t<string>("home.include_old_leaves")}</Text>
                <Switch
                    trackColor={{ false: "#767577", true: "#81b0ff" }}
                    thumbColor={"#f4f3f4"}
                    ios_backgroundColor="#3e3e3e"
                    onValueChange={toggleSwitch}
                    value={isLeavesHistoryEnabled}
                />
            </View>
            <View style={styles.container}>
                {isLoading && !error && (
                    <ActivityIndicator color="#00ff00" size="small" style={{ alignSelf: "center", margin: "auto" }} />
                )}
                <FlatList
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    data={upcomingLeaves ? upcomingLeaves.reverse() : []}
                    keyExtractor={(item, index) => item?.id?.toString() || ""}
                    renderItem={({ item }) => renderLeaveCard(item)}
                />
            </View>
        </>
    );
}
