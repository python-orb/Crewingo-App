import i18next from "i18next";
import ar from "./locales/ar";
import en from "./locales/en";

i18next.init(
    {
        compatibilityJSON: "v3",
        lng: "en",
        debug: true,
        resources: {
            en: {
                translation: en,
            },
            ar: {
                translation: ar,
            },
        },
    },
    function (err, t) {}
);

export default i18next;
