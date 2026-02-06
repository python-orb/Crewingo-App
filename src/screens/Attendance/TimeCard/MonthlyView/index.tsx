import CustomButton from "../../../../components/buttons/CustomButton";
import CustomPicker from "../../../../components/inputs/form/CustomPicker";
import yearsArray, { monthsArray } from "../../../../constants/constants";
import { useAuthState } from "../../../../context/AuthContext";
import i18next, { t } from "i18next";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, View } from "react-native";
import { Text } from "react-native-paper";
import useAxios from "../../../../utils/AxiosInstance";
import { calculateTimeDifference, isWorkingHoursExceeded } from "../../../../utils/helperFunctions";
import appConfg from "../../../../../config";
import styles from "./style";
type MonthlyViewProps = {
    setIsLoading: any;
};
const MonthlyView = (props: MonthlyViewProps) => {
    const [month, setMonth] = useState(monthsArray(i18next.language)[0].value);
    const [year, setYear] = useState(yearsArray[0]?.value);
    const [error, setError] = useState("");
    const { user } = useAuthState();
    const { axiosApiInstance } = useAxios();
    const [days, setDays] = useState([]);
    const API_URL = appConfg.extra.apiUrl + "/attendance/";

    const employeeId = user?.login?.substring(1, 7);
    const getReport = () => {
        if (!month) {
            return Alert.alert("", t<string>("time_card.monthly_view.select_month"), [
                {
                    text: t<string>("attendance.ok"),
                },
            ]);
        }
        if (!year) {
            return Alert.alert("", t<string>("time_card.monthly_view.select_year"), [
                {
                    text: t<string>("attendance.ok"),
                },
            ]);
        }
        setError("");
        props.setIsLoading(true);
        axiosApiInstance
            .get(API_URL + "employee/" + employeeId + "/" + year + "/" + month)
            .then(response => {
                if (response?.data) setDays(response?.data?.days);
                else {
                    setDays([]);
                }
            })
            .catch(error => {
                setError(t<string>("server_error"));
                console.log("error", error);
            })
            .finally(() => {
                props.setIsLoading(false);
            });
    };
    useEffect(() => {
        getReport();
    }, []);
    return (
        <View style={styles.container}>
            <View style={{ flexDirection: "row" }}>
                <View style={{ marginTop: 20, width: "48%", marginEnd: "4%" }}>
                    <CustomPicker
                        selectedValue={month}
                        values={monthsArray(i18next.language)}
                        label={t("time_card.monthly_view.month_picker")}
                        labelValue={monthsArray(i18next.language)[Number(month) - 1].label || t("select")}
                        setSelectedValue={setMonth}
                        keyProp="abc"
                        key={"abc"}
                    />
                </View>
                <View style={{ marginTop: 20, width: "48%" }}>
                    <CustomPicker
                        selectedValue={year}
                        values={yearsArray}
                        label={t("time_card.monthly_view.year_picker")}
                        labelValue={year || t("select")}
                        setSelectedValue={setYear}
                    />
                </View>
            </View>
            <CustomButton
                onPress={getReport}
                title={t("time_card.monthly_view.fetch")}
                style={{ marginVertical: 20 }}
            />
            {error && <Text style={{ textAlign: "center" }}>{error}</Text>}
            {days.length ? (
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontSize: 10, width: "10%", textAlign: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.day")}
                    </Text>
                    <Text style={{ fontSize: 10, width: "13%", textAlign: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.expected_in")}
                    </Text>
                    <Text style={{ fontSize: 10, width: "13%", textAlign: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.expected_out")}
                    </Text>
                    <Text style={{ fontSize: 10, width: "13%", textAlign: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.actual_in")}
                    </Text>
                    <Text style={{ fontSize: 10, width: "13%", textAlign: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.actual_out")}
                    </Text>
                    <Text style={{ fontSize: 10, width: "13%", textAlign: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.hours_worked")}
                    </Text>
                </View>
            ) : null}

            <FlatList
                data={days}
                ListEmptyComponent={() => (
                    <Text style={{ alignSelf: "center", color: "#000" }}>
                        {t<string>("time_card.monthly_view.not_found")}
                    </Text>
                )}
                renderItem={renderItem}
            />
        </View>
    );
};
const renderItem = ({ item, index }: any) => {
    const actualIn = item.actualIn?.slice?.(0, 5);
    const actualOut = item.actualOut?.slice?.(0, 5);
    let expectedIn = item?.start?.slice?.(0, 5);
    let expectedOut = item?.end?.slice?.(0, 5);
    if (Number(expectedIn?.substring?.(0, 2)) == 0 && Number(expectedOut?.substring?.(0, 2)) == 0) {
        expectedIn = "--:--";
        expectedOut = "--:--";
    }
    return (
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 5 }}>
            <Text style={{ fontSize: 12, width: "10%", textAlign: "center", color: "#000" }}>{index + 1}</Text>
            <Text style={{ fontSize: 12, width: "13%", textAlign: "center", color: "#000" }}>{expectedIn}</Text>
            <Text style={{ fontSize: 12, width: "13%", textAlign: "center", color: "#000" }}>{expectedOut}</Text>
            <Text style={{ fontSize: 12, width: "13%", textAlign: "center", color: "#000" }}>
                {actualIn || "--:--"}
            </Text>
            <Text style={{ fontSize: 12, width: "13%", textAlign: "center", color: "#000" }}>
                {actualOut || "--:--"}
            </Text>
            <Text
                style={{
                    fontSize: 12,
                    width: "13%",
                    textAlign: "center",
                    color:
                        actualIn &&
                            actualOut &&
                            !isWorkingHoursExceeded(item?.start?.slice(0, 5), item?.end?.slice(0, 5), actualIn, actualOut)
                            ? "red"
                            : "black",
                }}>
                {actualIn && actualOut ? calculateTimeDifference(actualIn, actualOut) : "--:--"}
            </Text>
        </View>
    );
};
export default MonthlyView;
