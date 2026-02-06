import { useState } from "react";
import { Alert, Platform } from "react-native"
import DeviceInfo from 'react-native-device-info';
import JailMonkey from 'jail-monkey'
import i18next, { t } from "i18next";
import { detectVPN } from 'react-native-vpn-status';
const UseVpnDetector = () => {
    const [isVpnEnabled, setIsVpnEnabled] = useState(false)
    const [messages, setMessages] = useState({ message: '', description: '' })
    const androidRootedDetectionMethods = JailMonkey.androidRootedDetectionMethods
    async function getStatusVPN() {
        const isStatus = await detectVPN(); // bool
        return isStatus
    }
    const detectVpn = async () => {
        try {
            const [isSimulator, trustFall, isDebugged, jailBrokenMsg, adbEnabled, isJailBroken, vpnStatus, devMode] =
                await Promise.all([
                    DeviceInfo.isEmulator() || (Platform.OS === "ios" && (await DeviceInfo.getModel()).includes("Simulator")),
                    JailMonkey.trustFall(),
                    JailMonkey.isDebuggedMode(),
                    JailMonkey.jailBrokenMessage(),
                    JailMonkey.AdbEnabled(),
                    JailMonkey.isJailBroken(),
                    getStatusVPN(),
                    JailMonkey.isDevelopmentSettingsMode(), // async call happens in parallel
                ]);

            const checks = [
                // { condition: devMode, message: i18next.t("isDevelopmentSettingsMode_title"), description: i18next.t("isDevelopmentSettingsMode_desc") },
                // { condition: isSimulator, message: i18next.t("emulator_detected_title"), description: i18next.t("emulator_detected_desc") },
                // { condition: trustFall, message: i18next.t("security_alert_title"), description: i18next.t("security_alert_desc") },
                // { condition: isDebugged, message: i18next.t("debug_mode_title"), description: i18next.t("debug_mode_desc") },
                // { condition: jailBrokenMsg, message: "Jailbreak/Root", description: "Jailbroken/rooted devices are not supported" },
                // { condition: adbEnabled, message: i18next.t("Android_Debug_title"), description: i18next.t("Android_Debug_desc") },
                { condition: isJailBroken, message: "Jailbreak Detected", description: "This app cannot run on jailbroken devices" },
                // { condition: vpnStatus, message: i18next.t("vpn_detected_title"), description: i18next.t("vpn_detected_desc") },
            ];

            const found = checks.find((c) => c.condition);
            if (found) {
                setMessages({ message: found.message, description: found.description });
                setIsVpnEnabled(true);
            } else {
                setMessages({ message: "", description: "" });
                setIsVpnEnabled(false);
            }
        } catch (err) {
            console.error("Error during security check:", err);
            Alert.alert("Error", "An error occurred during security check");
        } finally {
            console.log("VPN check completed");
        }
    };

    return { detectVpn, isVpnEnabled, messages }
}

export default UseVpnDetector

