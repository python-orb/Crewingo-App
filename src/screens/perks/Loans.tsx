import { Text, View } from "../../components/Themed";
import Colors from "../../constants/Colors";
import { t } from "i18next";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, I18nManager, RefreshControl, StyleSheet } from "react-native";
import { getLoans } from "../../services/apis";

export default function Loans({ navigation }: any) {
    const [refreshing, setRefreshing] = useState(false);
    const [called, setCalled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loans, setLoans] = useState([]);

    async function fetchLoans() {
        getLoans()
            .then(response => {
                if (response) {
                    setLoans(response);
                    setLoading(false);
                }
            })
            .catch(e => {
                console.log(e);
                setLoading(false);
            });
    }

    if (!called) {
        fetchLoans();
        setCalled(true);
        setRefreshing(false);
    }

    useEffect(() => { }, []);
    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setCalled(false);
        // refetch().then((result) => {
        //     const data = result.data
        //     setRefreshing(false)
        //     setDocMetaData(data);

        // })
    }, []);
    const getColor = (status_id: string) => {
        switch (status_id) {
            case "Pending":
                return "gray";
            case "Accepted":
                return "green";
            case "Rejected":
                return "#ff3838";
            default:
                return "gray";
        }
    };

    const renderLabel = (label: string, value: string) => {
        return (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={styles.item_title_txt}>{label}</Text>
                <Text style={styles.item_val_txt}>{value}</Text>
            </View>
        );
    };

    const getStatus = (status: string) => {
        switch (status) {
            case "Accepted":
                return t("loans.accepted");
            case "Pending":
                return t("loans.pending");
            case "Rejected":
                return t("loans.rejected");
            default:
                return "N/A";
        }
    };

    const renderItem = item => {
        return (
            <View style={styles.item_container}>
                <View style={styles.row_val(false, "75%")}>
                    <Text style={[styles.title, { fontSize: 14, color: Colors.main }]} numberOfLines={1}>
                        {item.name}
                    </Text>
                    {renderLabel(t("loans.product_type"), LOAN_TYPES[item.requestType])}
                    {renderLabel(t("loans.req_date"), moment(item.created).format("DD/MM/YYYY"))}
                    {renderLabel(t("loans.requested_amount"), item.amountRequested)}
                    {renderLabel(t("loans.comment"), item.comment)}
                    {item.amountApproved ? renderLabel(t("loans.approved_amount"), item.amountApproved) : null}
                </View>
                <View style={styles.row_val(true, "25%")}>
                    <Text style={[styles.row_val_txt, { color: getColor(item.status) }]}>{getStatus(item.status)}</Text>
                </View>
            </View>
        );
    };
    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size={"large"} color={"gray"} />
            </View>
        );
    }
    if (loans && loans.length > 0) {
        return (
            <View style={styles.container}>
                <FlatList
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    initialNumToRender={4}
                    data={loans.reverse()}
                    keyExtractor={(item, index) => index.toString() || ""}
                    renderItem={({ item }) => renderItem(item)}
                />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={{ padding: 20 }}>
                <Text style={styles.empty}>{t<string>("loans.no_loans")}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#FFFFFF",
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    title: {
        fontSize: 18,
        fontFamily: "Poppins_500Medium",
        textAlign: "left",
    },
    separator: {
        marginVertical: 30,
        height: 1,
        width: "80%",
    },
    item_container: {
        flexDirection: "row",
        justifyContent: "space-between",
        // alignItems: 'center',
        shadowRadius: 3,
        backgroundColor: "white",
        // shadowColor: Colors.gray,
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 1 },
        padding: 15,
        width: "100%",
    },
    row_val: (last, width) => ({
        justifyContent: "center",
        width: width,
        borderRightWidth: last ? 0 : 0.6,
        borderColor: "gray",
        // backgroundColor: 'red',
    }),
    row_val_txt: {
        fontFamily: "Poppins_500Medium",
        fontSize: 14,
        textAlign: "center",
    },
    item_title_txt: {
        fontFamily: "Poppins_500Medium",
        fontSize: 13,
        opacity: 0.7,
        lineHeight: 20,
        // color: 'white'
    },
    item_val_txt: {
        fontFamily: "Poppins_500Medium",
        fontSize: 14,
        marginHorizontal: 10,
        lineHeight: 20,
        // color: 'white'
    },
    empty: {
        fontFamily: "Poppins_500Medium",
        fontSize: 14,
        marginHorizontal: 10,
        lineHeight: 20,
        // color: 'white'
    },
});

const LOANS = [
    {
        name: "one finance",
        status: "new",
        date: new Date(),
        type: "type1",
    },
    {
        name: "one finance 2",
        status: "approved",
        date: new Date(),
        type: "type2",
    },
];

const LOAN_TYPES = {
    AutoFinance: I18nManager.isRTL ? "تقسيط سيارة" : "Auto finance",
    Healthcare: I18nManager.isRTL ? "تقسيط رعاية صحية" : "Healthcare",
    EducationLoan: I18nManager.isRTL ? "تقسيط مصاريف دراسية" : "Education Loan",
};
