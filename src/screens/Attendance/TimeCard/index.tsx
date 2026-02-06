import { useNavigation } from "@react-navigation/native";
import Loader from "../../../components/Loader";
import { CustomIconButton } from "../../../components/buttons/CustomButton";
import CustomPicker from "../../../components/inputs/form/CustomPicker";
import i18next, { t } from "i18next";
import * as React from "react";
import { SafeAreaView, View } from "react-native";
import LeftArrowIcon from "../../../assets/svg/left-arrow.svg";
import { Text } from "react-native-paper";
import DailyView from "./DailyView";
import MonthlyView from "./MonthlyView";
import styles from "./style";

const TimeCardScreen = () => {
    const [viewType, setviewType] = React.useState<string | null>("day");
    const navigation: any = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false);
    const timeCardViewTypeSingleArray = (lan: string) => [
        {
            label: lan === "ar" ? "اليومي" : "Day View",
            value: "day",
        },
        {
            label: lan === "ar" ? "الشهري" : "Monthly View",
            value: "month",
        },
    ];
    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.headerContainer]}>
                <CustomIconButton
                    onPress={() => {
                        navigation.goBack();
                    }}
                    style={{ display: "flex", flexDirection: "row" }}>
                    <LeftArrowIcon style={styles.backIcon} />
                    <Text style={styles.screenTitle}>{t<string>("time_card.title")}</Text>
                </CustomIconButton>
            </View>
            <View style={{ padding: 10, flex: 1 }}>
                <View style={{ marginTop: 20 }}>
                    <CustomPicker
                        selectedValue={viewType}
                        values={timeCardViewTypeSingleArray(i18next.language)}
                        label={t("time_card.time_card_view")}
                        labelValue={viewType ? (i18next.language === "ar" ? "اليومي" : "Day View") : t("select")}
                        setSelectedValue={setviewType}
                        keyProp="abc"
                        key={"abc"}
                    />
                </View>
                {viewType === "day" ? (
                    <DailyView setIsLoading={setIsLoading} />
                ) : (
                    <MonthlyView setIsLoading={setIsLoading} />
                )}
            </View>
            {isLoading && <Loader />}
        </SafeAreaView>
    );
};

export default TimeCardScreen;
