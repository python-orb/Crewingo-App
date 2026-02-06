import i18next from "../assets/i18n/i18n";

import * as Keychain from 'react-native-keychain';

import { DevSettings, I18nManager, Platform } from "react-native";
// import RNRestart from 'react-native-restart';

const layout = {

    width: 0,

    height: 0,

    isSmallDevice: false,

    async changeLang() {

        try {

            const credentials = await Keychain.getGenericPassword({ service: 'locale' });

            const currentLang = credentials ? credentials.password : 'en';

            const newLang = currentLang === 'ar' ? 'en' : 'ar';

            const shouldBeRTL = newLang === 'ar';

            await Keychain.setGenericPassword('locale', newLang, { service: 'locale' });

            await i18next.changeLanguage(newLang);

            // Only apply forceRTL and reload if direction changes

            if (I18nManager.isRTL !== shouldBeRTL) {

                I18nManager.forceRTL(shouldBeRTL);
                // RNRestart.Restart();
                // DevSettings.reload(); // Will reload, so don't continue


            }

            return newLang;

        } catch (error) {

            console.error('Error changing language:', error);

            return 'en';

        }

    },

};

export default layout;

