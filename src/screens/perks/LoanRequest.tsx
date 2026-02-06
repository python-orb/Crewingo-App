import { Text, View } from "../../components/Themed";
import { t } from "i18next";
import { Image, Linking, StyleSheet, TouchableOpacity } from "react-native";

export default function LoanRequest({ navigation }: any) {
    const handlePress = () => {
        Linking.openURL("https://qe.amenli.com/?prm=2e2g6r#");
    };
    return (
        <View style={styles.container}>
            {[1].map((item, index) => {
                return (
                    <View style={{ display: "flex", flexDirection: "column" }}>
                        <View style={styles.item}>
                            <View style={styles.info_logo}>
                                <Image
                                    source={require("../../assets/images/oneFinanceLogo.png")}
                                    style={styles.info_logo}
                                />
                            </View>
                            <View style={styles.item_info}>
                                <Text style={styles.info_name}>{t<string>("loans.one_finance")}</Text>
                                <TouchableOpacity
                                    onPress={() => {
                                        navigation.navigate("CreateLoan");
                                    }}
                                    style={styles.btn}>
                                    <Text style={styles.req_txt}>{t<string>("loans.request")}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.item}>
                            <View style={styles.info_logo}>
                                <Image
                                    source={require("../../assets/images/LogoEmblemTextEn.jpeg")}
                                    style={styles.info_logo}
                                />
                            </View>
                            <View style={styles.item_info}>
                                <Text style={styles.info_name}>{t<string>("loans.amenli")}</Text>
                                <TouchableOpacity
                                    onPress={() => {
                                        handlePress();
                                        // navigation.navigate("CreateLoan");
                                    }}
                                    style={styles.btn}>
                                    <Text style={styles.req_txt}>{t<string>("loans.Discover")}</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#FFFFFF",
        flex: 1,
        padding: 10,
    },
    title: {
        backgroundColor: "#FFFFFF",
        fontSize: 20,
        fontWeight: "bold",
    },
    separator: {
        marginVertical: 30,
        height: 1,
        width: "80%",
    },
    item: {
        backgroundColor: "#FFFFFF",
        flexDirection: "row",
        padding: 10,
    },
    item_info: {
        backgroundColor: "#FFFFFF",
        width: "80%",
    },
    info_name: {
        backgroundColor: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
        fontFamily: "Poppins_500Medium",
        marginHorizontal: 10,
        color: "#000",
        textAlign: "left",
        marginTop: 10,
    },
    info_logo: {
        backgroundColor: "#FFFFFF",
        width: 70,
        height: 70,
        borderRadius: 35,
    },
    req_txt: {
        backgroundColor: "#FFFFFF",
        fontSize: 16,
        fontWeight: "900",
        fontFamily: "Poppins_500Medium",
        color: "#000",
        textAlign: "center",
    },
    btn: {
        backgroundColor: "#FFFFFF",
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
});
