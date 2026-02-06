import React, { ReactNode } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";

type CustomButtonProps = {
    onPress: () => void;
    title: string;
    style?: StyleProp<ViewStyle>;
    textStyle?: StyleProp<TextStyle>;
    isLoading?: boolean;
    disabledWithEmail?: boolean;
    disabledWithPhone?: boolean;
};

type CustomIconButtonProps = {
    onPress: () => void;
    style?: StyleProp<ViewStyle>;
    isLoading?: boolean;
    disabledWithEmail?: boolean;
    disabledWithPhone?: boolean;
    children: ReactNode;
};

export default function CustomButton({ onPress, title, style, textStyle, isLoading, disabledWithEmail, disabledWithPhone }: CustomButtonProps) {
    return (
        <TouchableOpacity style={[styles.button, style]} onPress={onPress} disabled={!isLoading && disabledWithEmail && disabledWithPhone}>
            <View
                style={{
                    display: "flex",
                    flexDirection: "row",
                }}>
                <Text style={[styles.text, textStyle]}>{title}</Text>
                {isLoading && <ActivityIndicator color="#00ff00" size="small" />}
            </View>
        </TouchableOpacity>
    );
}

export function CustomIconButton({ onPress, style, isLoading, disabled, children }: CustomIconButtonProps) {
    return (
        <Pressable style={[style]} onPress={onPress} disabled={disabled}>
            <View style={[style]}>{children}</View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        alignItems: "center",
        // justifyContent: "center",
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 8,
        elevation: 3,
        backgroundColor: "#4AB74B",
    },
    text: {
        fontSize: 16,
        lineHeight: 21,
        fontWeight: "700",
        letterSpacing: 0.25,
        color: "white",
        fontFamily: "poppins-reg",
        marginEnd: 5,
    },
});
