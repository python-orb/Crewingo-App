// const getEnvVars = () => {
//     // Check if we're in development mode
//     if (process.env.NODE_ENV === "development") {
//         return "https://appdev.crewingo.com/api";
//     }
//     // For production or any other environment
//     return "https://eg.crewingo.com/api";
// };

// const apiUrl = getEnvVars();

// export default {
//     extra: {
//         apiUrl: "https://appdev.crewingo.com/api",
//         displayEnv: "appdev",
//         enableHiddenFeatures: process.env.ENABLE_HIDDEN_FEATURES ? Boolean(process.env.ENABLE_HIDDEN_FEATURES) : true,
//     },
// };

import Config from 'react-native-config';
 
export default {
    extra: {
        apiUrl: Config.API_URL || "https://eg.crewingo.com/api",
        // apiUrl: "https://appdev.crewingo.com/api",
        displayEnv: Config.DISPLAY_ENV || "eg",
    },
};