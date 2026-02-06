import i18next from "../../assets/i18n/i18n";
import { useAuthState } from "../../context/AuthContext";
import React, { useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRemainingLeaves } from "../../services/LeavesService";
import Sick from "../../assets/svg/Sick.svg";
import VacationIcon from "../../assets/svg/Vacation.svg";
import WorkFromHome from "../../assets/svg/WorkFromHome.svg";

const styles = StyleSheet.create({
    container: {
        borderStyle: "solid",
        borderWidth: 1,
        borderColor: "#EEF2FA",
        borderRadius: 10,
        margin: 5,
        marginTop: 1,
    },
    cardTextHeader: {
        fontFamily: "poppins-reg",
        color: "#2E374A",
        fontWeight: "700",
        fontSize: 16,
        marginBottom: 10,
    },
    amountText: {
        fontFamily: "poppins-reg",
        color: "#2E374A",
        fontWeight: "700",
        fontSize: 40,
        marginBottom: 10,
    },
    cardFooterText: {
        fontFamily: "poppins-reg",
        color: "#919CB4",
        fontWeight: "700",
        fontSize: 12,
        marginBottom: 10,
    },
});

export default function LeavesOverview() {
    const { user } = useAuthState();
    const { data, error, isLoading, refetch } = useRemainingLeaves(user.login ? user.login.substring(1, 7) : null);

    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        refetch().then(() => {
            setRefreshing(false);
        });
    }, []);

    const getFullDay = (num: number | undefined) => {
        return num ? num / 2 : num;
    };

    const getLoadingState = () => {
        return (isLoading && !error) || user.login === undefined;
    };

    return (
        <>
            <View style={{ height: "100%" }}>
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
                    <View style={{ flexGrow: 2, height: "100%", flexDirection: "column" }}>
                        <View style={[{ flex: 0.5, display: "flex", alignItems: "center" }, styles.container]}>
                            <VacationIcon style={{ marginTop: 10, marginBottom: 10 }} />
                            <Text style={styles.cardTextHeader}>{i18next.t<string>("home.days_count")}</Text>
                            {getLoadingState() ? (
                                <View>
                                    <ActivityIndicator
                                        color="#00ff00"
                                        size="small"
                                        style={{ alignSelf: "center", margin: "auto" }}
                                    />
                                </View>
                            ) : (
                                <>
                                    <Text style={styles.amountText}>{getFullDay(data?.halfDaysRemaining)}</Text>
                                    <Text style={styles.cardFooterText}>
                                        {i18next.t<string>("home.days_remaining")}
                                    </Text>
                                </>
                            )}
                        </View>
                        <View style={[{ flex: 0.5, flexDirection: "row" }]}>
                            <View style={[{ flex: 0.5, display: "flex", alignItems: "center" }, styles.container]}>
                                <Sick style={{ marginTop: 10, marginBottom: 10 }} />
                                <Text style={styles.cardTextHeader}>{i18next.t<string>("home.sick_leave")}</Text>
                                {getLoadingState() ? (
                                    <View>
                                        <ActivityIndicator
                                            color="#00ff00"
                                            size="small"
                                            style={{ alignSelf: "center", margin: "auto" }}
                                        />
                                    </View>
                                ) : (
                                    <>
                                        <Text style={styles.amountText}>{getFullDay(data?.sickHalfDaysUsed)}</Text>
                                        <Text style={styles.cardFooterText}>{i18next.t<string>("home.days_used")}</Text>
                                    </>
                                )}
                            </View>
                            <View style={[{ flex: 0.5, display: "flex", alignItems: "center" }, styles.container]}>
                                <WorkFromHome style={{ marginTop: 10, marginBottom: 10 }} />
                                <Text style={styles.cardTextHeader}>{i18next.t<string>("home.work_home")}</Text>
                                {getLoadingState() ? (
                                    <View>
                                        <ActivityIndicator
                                            color="#00ff00"
                                            size="small"
                                            style={{ alignSelf: "center", margin: "auto" }}
                                        />
                                    </View>
                                ) : (
                                    <>
                                        <Text style={styles.amountText}>{getFullDay(data?.wfhHalfDaysUsed)}</Text>
                                        <Text style={styles.cardFooterText}>{i18next.t<string>("home.days_used")}</Text>
                                    </>
                                )}
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </View>
        </>
    );
}
