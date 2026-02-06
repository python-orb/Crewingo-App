import CustomButton from "../../components/buttons/CustomButton";
import Colors from "../../constants/Colors";
import { t } from "i18next";
import * as React from "react";
import { View } from "react-native";
import styles from "./style";

interface PermissionsViewProps {
    onPress?: () => void;
    setPermission: any;
    day?: any;
}

const PermissionsView = (props: PermissionsViewProps) => {
    const { onPress, setPermission, day } = props;
    let expectedIn = day?.start?.slice?.(0, 5);
    let expectedOut = day?.end?.slice?.(0, 5);
    if (expectedIn?.substring?.(0, 2) == "--" && expectedOut?.substring?.(0, 2) == "--") {
        expectedIn = "";
        expectedOut = "";
    }
    return (
        <View style={styles.container}>
            {expectedIn && expectedOut && (
                <View style={{ margin: 20 }}>
                    <CustomButton
                        title={t<string>("time_card.absence_button")}
                        onPress={() => {
                            setPermission("Absence");
                            onPress();
                        }}
                        style={styles.button}
                        textStyle={{ color: Colors.light.tabIconSelected }}
                    />
                </View>
            )}
            <View style={{ margin: 20 }}>
                <CustomButton
                    title={t<string>("time_card.overtime_button")}
                    onPress={() => {
                        setPermission("Overtime");
                        onPress();
                    }}
                    style={styles.button}
                    textStyle={{ color: Colors.light.tabIconSelected }}
                />
            </View>
            {!(day?.actualIn && day?.actualOut) && expectedIn && expectedOut ? (
                <View style={{ margin: 20 }}>
                    <CustomButton
                        title={t<string>("time_card.forgot_clock_button")}
                        onPress={() => {
                            setPermission("NotClocked");
                            onPress();
                        }}
                        style={styles.button}
                        textStyle={{ color: Colors.light.tabIconSelected }}
                    />
                </View>
            ) : null}
            {expectedIn && expectedOut && (
                <View style={{ margin: 20 }}>
                    <CustomButton
                        title={t<string>("time_card.afternoon_button")}
                        onPress={() => {
                            setPermission("Absence");
                            onPress();
                        }}
                        style={styles.button}
                        textStyle={{ color: Colors.light.tabIconSelected }}
                    />
                </View>
            )}
        </View>
    );
};

export default PermissionsView;
