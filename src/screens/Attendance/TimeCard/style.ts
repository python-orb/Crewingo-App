import { I18nManager, StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    headerContainer: {
        flexDirection: "row",
        width: "100%",
        padding: 10,
        paddingBottom: 20,
        justifyContent: "space-between",
    },
    screenTitle: {
        fontFamily: "poppins-reg",
        fontSize: 16,
        fontWeight: "700",
        color: "#000",
        marginStart: 10,
    },
    backIcon: {
        alignSelf: "center",
        transform: [{ rotateY: I18nManager.isRTL ? "180deg" : "0deg" }],
    },
});
export default styles;
