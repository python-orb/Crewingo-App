import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
    container: { flex: 1 },
    containerBox: {
        borderStyle: "solid",
        borderWidth: 1,
        borderColor: "#E7E7E7",
        borderRadius: 10,
        marginTop: 1,
        height: "auto",
        padding: 8,
    },
    expectedTextTitle: { fontSize: 12, fontWeight: "700", color: "#919CB4" },
    expectedTextValue: { fontSize: 16, fontWeight: "700", color: "#919CB4" },
    actualTextTitle: { fontSize: 12, fontWeight: "700", color: "#000" },
    actualTextValue: { fontSize: 16, fontWeight: "700", color: "#000" },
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
    contentContainer: {
        flex: 1,
        alignItems: "center",
    },
    viewTimeCardText: { color: "#4AB74B", fontSize: 18, fontWeight: "700", lineHeight: 24 },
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
});
export default styles;
