import React, { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { PoppinsText } from "../StyledText";

type InputBaseType = {
    label: string;
    children: ReactNode
    style?: StyleProp<ViewStyle>
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderStyle: "solid",
        borderWidth: 1,
        borderRadius: 10,
        borderColor: "#EEF2FA",
        padding: 12,
        paddingTop: 8,
    },
});

export default function InputBase({ label, children, style }: InputBaseType) {
    return (
        <View style={[styles.container, style]}>
            <PoppinsText style={{ fontSize: 12, lineHeight: 18, color: "#919CB4", fontWeight: "700" ,textAlign: 'left'}}>{label}</PoppinsText>
            <View style={{ marginTop: 0, paddingVertical: 5 }}>{children}</View>
        </View>
    );
};