import { View } from "../../components/Themed";
import { t } from "i18next";
import * as React from "react";
import { useEffect } from "react";
import { Animated, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { RootTabScreenProps } from "../../../types";
import AppAvatarHeader from "../dashboard/AppAvatarHeader";
import LoanRequest from "./LoanRequest";
import Loans from "./Loans";

export default function Perks({ navigation, route }: RootTabScreenProps<"PerksScreen">) {
    const [tab, setRoute] = React.useState("LoanRequest");
    const [routes] = React.useState([
        { key: "LoanRequest", title: t("loans.loan_request") },
        { key: "Loans", title: t("loans.loan_requests") },
    ]);

    useEffect(() => {
        if (route?.params?.loanCreated) {
            setRoute("Loans");
        }
    }, [navigation, route]);
    return (
        <SafeAreaView style={{ flex: 1, marginTop: Platform.OS === "ios" ? 10 : 30, backgroundColor: "#FFFFFF" }}>
            <View style={{ paddingTop: 15, backgroundColor: "#FFFFFF" }}>
                <AppAvatarHeader />
            </View>
            <View style={styles.tabBar}>
                {routes.map((item, index) => {
                    return (
                        <TouchableOpacity
                            style={[styles.tabItem, { borderBottomColor: tab === item.key ? "green" : "white" }]}
                            onPress={() => setRoute(item.key)}
                            key={index.toString()}>
                            <Animated.Text style={[styles.tabLabel, { opacity: tab === item.key ? 1 : 0.5 }]}>
                                {item.title}
                            </Animated.Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
            <View style={{ flex: 1, marginBottom: 10 }}>
                {tab === "Loans" ? <Loans navigation={navigation} /> : <LoanRequest navigation={navigation} />}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#FFFFFF",
        flex: 1,
    },
    tabBar: {
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        paddingTop: 12,
        borderBottomColor: "rgba(0,0,0,0.1)",
        borderBottomWidth: 1,
    },
    tabItem: {
        backgroundColor: "#FFFFFF",
        flex: 1,
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
    },
    tabLabel: {
        backgroundColor: "#FFFFFF",
        color: "#000",
        textAlign: "center",
        fontSize: 18,
        paddingHorizontal: 16,
        fontFamily: "Poppins_500Medium",
        fontWeight: "700",
    },
});
