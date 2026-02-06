import i18next from "../../assets/i18n/i18n";
import CustomButton from "../../components/buttons/CustomButton";
import { useAuthState } from "../../context/AuthContext";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAccountDetails } from "../../services/UserService";
import { RootTabScreenProps } from "../../types";
import AppAvatarHeader from "./AppAvatarHeader";
import LeavesOverview from "./LeavesOverview";
import LeavesRequest from "./LeavesRequest";
import Requests from "./Requests";
import UpcomingLeaves from "./UpcomingLeaves";

const styles = StyleSheet.create({
    tabs: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        padding: 30,
        alignItems: "center",
    },
    tab: selected => ({
        height: 40,
        width: "35%",
        alignItems: "center",
        borderBottomWidth: 2,
        borderBottomColor: selected ? "#4AB74B" : "#fff",
    }),
    tab_label: selected => ({
        fontFamily: "poppins-reg",
        fontSize: 16,
        lineHeight: 18,
        fontWeight: "500",
        color: selected ? "#4AB74B" : "#919CB4",
        textAlign: "center",
    }),
    selectedLine: {
        width: 50,
        backgroundColor: "green",
        height: 2,
    },
    deselectedLine: {
        width: 40,
        backgroundColor: "#EBEFF2",
        height: 2,
    },
});

export default function LeaveScreen({ navigation }: RootTabScreenProps<"TimeOff">) {
    const { user } = useAuthState();
    const [selectedPage, setSelectedPage] = useState<"leaves" | "request">("leaves");
    const [selectedTab, setSelectedTab] = useState<"overview" | "upcoming" | "history" | "requests">("overview");
    const { data } = useAccountDetails();

    useEffect(() => {
    }, [data, data?.authorities]);
    const renderTabButtons = () => {
        return (
            <>
                <View style={styles.tabs}>
                    <Pressable
                        onPress={() => setSelectedTab("overview")}
                        style={styles.tab(selectedTab === "overview")}>
                        <Text style={styles.tab_label(selectedTab === "overview")}>
                            {i18next.t<string>("home.overview")}
                        </Text>
                    </Pressable>
                    <Pressable
                        onPress={() => setSelectedTab("upcoming")}
                        style={styles.tab(selectedTab === "upcoming")}>
                        <Text
                            style={styles.tab_label(selectedTab === "upcoming")}
                            onPress={() => setSelectedTab("upcoming")}>
                            {i18next.t<string>("home.upcoming")}
                        </Text>
                    </Pressable>
                    {data?.authorities?.length > 1 && (
                        <Pressable
                            onPress={() => setSelectedTab("requests")}
                            style={styles.tab(selectedTab === "requests")}>
                            <Text
                                style={styles.tab_label(selectedTab === "requests")}
                                onPress={() => setSelectedTab("requests")}>
                                {i18next.t<string>("home.requests")}
                            </Text>
                        </Pressable>
                    )}

                    {/* <Pressable onPress={() => setSelectedTab("history")} style={styles.tab(selectedTab === "history")}>
                        <Text
                            style={styles.tab_label(selectedTab === "history")}
                            onPress={() => setSelectedTab("history")}>
                            {i18next.t<string>("home.leaves_history")}
                        </Text>
                    </Pressable> */}
                </View>
                <View style={{ marginRight: 5, marginLeft: 5, flex: 1, marginTop: 0, marginBottom: 10 }}>
                    <View style={{ flex: 1, marginBottom: 10 }}>
                        {selectedTab === "overview" ? (
                            <LeavesOverview />
                        ) : selectedTab === "upcoming" ? (
                            <UpcomingLeaves />
                        ) : (
                            <Requests />
                        )}
                    </View>
                    <View>
                        <CustomButton
                            style={{ height: 48 }}
                            title={i18next.t("home.req_timeoff")}
                            onPress={() => {
                                setSelectedPage("request");
                            }}
                        />
                    </View>
                </View>
            </>
        );
    };

    return (
        <>
            {selectedPage === "leaves" ? (
                <SafeAreaView style={{ flex: 1 }}>
                    <View style={{ marginTop: 10, flex: 1 }}>
                        <AppAvatarHeader />
                        {renderTabButtons()}
                    </View>
                </SafeAreaView>
            ) : (
                <SafeAreaView>
                    <View style={{ marginTop: 10 }}>
                        <LeavesRequest
                            goBack={() => {
                                setSelectedPage("leaves");
                            }}
                        />
                    </View>
                </SafeAreaView>
            )}
        </>
    );
}
