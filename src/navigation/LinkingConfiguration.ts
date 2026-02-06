/**
 * Learn more about deep linking with React Navigation
 * https://reactnavigation.org/docs/deep-linking
 * https://reactnavigation.org/docs/configuring-links
 */

import { LinkingOptions } from "@react-navigation/native";
import { Linking } from "react-native";

import { RootStackParamList } from "../../types";

const linking: LinkingOptions<RootStackParamList> = {
    prefixes: ["crewingo://"],
    config: {
        screens: {
            Root: {
                screens: {
                    Login: {
                        screens: {
                            Login: "login",
                        },
                    },
                    TabOne: {
                        screens: {
                            TabOneScreen: "one",
                        },
                    },
                    TabTwo: {
                        screens: {
                            TabTwoScreen: "two",
                        },
                    },
                },
            },
            Modal: "modal",
            NotFound: "*",
        },
    },
};

export default linking;
