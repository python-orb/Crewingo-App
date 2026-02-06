import { StyleSheet } from "react-native";
const styles = StyleSheet.create({
    container: {},
    clockButton: (clockedIn: boolean) => ({
        height: 150,
        width: 150,
        backgroundColor: clockedIn ? "#F7C25B" : "#4AB74B",
        borderRadius: 75,
        marginTop: 20,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "black",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.5,
        shadowRadius: 4,
        elevation: 5,
    }),
    viewTimeCardButton: {
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#4AB74B",
        shadowColor: "black",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    rowTitles: {
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
        marginTop: 15,
    },
    rowValues: {
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
    },
    viewTimeCardText: { color: "#4AB74B", fontSize: 18, fontWeight: "700", lineHeight: 24 },
    buttonText: { fontWeight: "700", fontSize: 21, color: "#ffffff" },
    expectedTextTitle: { fontSize: 12, fontWeight: "700", color: "#919CB4" },
    expectedTextValue: { fontSize: 16, fontWeight: "700", color: "#919CB4" },
    actualTextTitle: { fontSize: 12, fontWeight: "700", color: "#000" },
    actualTextValue: { fontSize: 16, fontWeight: "700", color: "#000" },
    dateText: { fontSize: 14, lineHeight: 18, fontWeight: "700", color: '#000' },
    timeText: { fontSize: 24, fontWeight: "700", lineHeight: 36, color: '#000' },
});
export default styles;
