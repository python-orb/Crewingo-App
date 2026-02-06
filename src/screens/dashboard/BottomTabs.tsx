import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCircle as faCircleRegular } from '@fortawesome/free-regular-svg-icons';
import { faMoneyBill1 } from '@fortawesome/free-solid-svg-icons';
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import i18next from "../../assets/i18n/i18n";
import Colors from "../../constants/Colors";
import { useAuthState } from "../../context/AuthContext";
import AttendanceStack from "../../navigation/AttendanceStack";
import * as React from "react";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Perks from "../../screens/perks";
import CreateLoan from "../../screens/perks/CreateLoan";
import { RootTabParamList } from "../../../types";
import LeaveScreen from "./LeavesScreen";
import DocsScreen from "./docs/DocsScreen";
import DocsIcon from "../../assets/svg/Icon-Sidebar-Documents.svg";
import TimeOffIcon from "../../assets/svg/Icon-Sidebar-Timeoff.svg";

const styles = StyleSheet.create({
    tabBarLabelStyle: {
        fontFamily: "poppins-reg",
        fontWeight: "700",
        fontSize: 12,
        marginBottom: 9,
    },
    tabBarIconStyle: {
        marginTop: 11.25,
        marginBottom: 2.25,
    },
});

const Stack = createNativeStackNavigator<RootTabParamList>();

function PerksStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                contentStyle: {
                    backgroundColor: "#FFFFFF",
                    height: "100%",
                },
            }}>
            <Stack.Screen options={{ headerShown: false }} name="PerksScreen" component={Perks} />
            <Stack.Screen options={{ headerShown: false }} name="CreateLoan" component={CreateLoan} />
        </Stack.Navigator>
    );
}

const BottomTab = createBottomTabNavigator<RootTabParamList>();

function BottomTabNavigator() {
    const insets = useSafeAreaInsets();
    return (
        <BottomTab.Navigator
            sceneContainerStyle={{ backgroundColor: "#FFFFFF" }}
            initialRouteName="TimeOff"
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: Colors["light"].tint,
                tabBarLabelStyle: styles.tabBarLabelStyle,
                tabBarIconStyle: styles.tabBarIconStyle,
                tabBarStyle: { height: 60 + insets.bottom },
            }}>
            <BottomTab.Screen
                name="Docs"
                component={DocsScreen}
                options={{
                    title: i18next.t("tabs.docs"),
                    tabBarIcon: ({ color }) => <DocsIcon fill={color} />,
                }}
            />
            <BottomTab.Screen
                name="TimeOff"
                component={LeaveScreen}
                options={{
                    title: i18next.t("tabs.timeoff"),
                    tabBarIcon: ({ color }) => <TimeOffIcon fill={color} />,
                }}
            />
            <BottomTab.Screen
                name="AttendanceStack"
                component={AttendanceStack}
                options={{
                    title: i18next.t("tabs.attendance"),
                    tabBarIcon: ({ color }) => <FontAwesomeIcon icon={faCircleRegular} size={20} color={color} />,
                }}
            />
            <BottomTab.Screen
                name="Perks"
                component={PerksStack}
                options={{
                    title: i18next.t("tabs.perks"),
                    tabBarIcon: ({ color }) => <FontAwesomeIcon icon={faMoneyBill1} size={20} color={color} />,
                }}
            />
        </BottomTab.Navigator>
    );
}

export default function BottomTabs() {
    const { user } = useAuthState();

    return <BottomTabNavigator />;
}
