import './ReactotronConfig';
import React, { useEffect, useRef, useState } from 'react';
import * as Keychain from 'react-native-keychain';
import { AppState, I18nManager, Image, LogBox, Platform, Text, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from 'react-query';
import './src/assets/i18n/i18n';
import i18next from './src/assets/i18n/i18n';
import { AuthContext, useAuthHook, useAuthState } from './src/context/AuthContext';
import useCachedResources from './src/hooks/useCachedResources';
import useColorScheme from './src/hooks/useColorScheme';
import Nav from './src/navigation/Navigation';
import { DevSettings } from 'react-native';
import UseVpnDetector from './src/hooks/UseVpnDetector';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView, BottomSheetModalProvider, BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import Warn from './src/assets/svg/warn.svg';
import { login } from './src/services/AuthService';
import SplashScreen from './src/screens/splashScreen/SplashScreen';
// Sentry removed

LogBox.ignoreLogs(['Setting a timer']);

const queryClient = new QueryClient();
export default function App() {
    const isLoadingComplete = useCachedResources();
    const authState = useAuthHook();
    const { setAuthToken, setUser, authToken } = useAuthState();
    const [languageInitialized, setLanguageInitialized] = useState(false);
    const [isInit, setIsInit] = useState(false);
    const didInitRef = useRef(false);
    const didLogoutRef = useRef(false);
    const { detectVpn, isVpnEnabled, messages } = UseVpnDetector();
    const bottomSheetRef = useRef<BottomSheetModal>(null)

    // Check VPN on app open and when app comes to foreground
    useEffect(() => {
        const runChecks = async () => {
            await detectVpn();
        };

        runChecks();

        const appStateListener = AppState.addEventListener("change", (nextAppState) => {
            if (nextAppState === "active") {
                detectVpn();
            }
        });

        return () => {
            appStateListener.remove();
        };
    }, []);

    // Show/hide VPN warning
    useEffect(() => {
        if (isVpnEnabled) {
            bottomSheetRef.current?.present()
        } else {
            bottomSheetRef.current?.close()
        }
    }, [isVpnEnabled])

    // Setup language
    useEffect(() => {
        const setupLanguage = async () => {
            try {
                const storedLang = (await Keychain.getGenericPassword({ service: 'locale' }))?.password ?? 'en';
                const isArabic = storedLang === 'ar';
                const shouldBeRTL = isArabic;

                if (I18nManager.isRTL !== shouldBeRTL) {
                    await Keychain.setGenericPassword('locale', storedLang, { service: 'locale' });
                    I18nManager.forceRTL(shouldBeRTL);
                    await i18next.changeLanguage(storedLang);
                    setLanguageInitialized(true);
                    return;
                }

                await i18next.changeLanguage(storedLang);
                setLanguageInitialized(true);
            } catch (err) {
                console.error('Error setting up language:', err);
                setLanguageInitialized(true);
            }
        };

        setupLanguage();
    }, []);
    useEffect(() => {
        const init = async () => {
            // Guard: run only once when both prerequisites are ready
            if (!isLoadingComplete || !languageInitialized || isInit || didInitRef.current) return;
            didInitRef.current = true;

            try {
                const stored = await Keychain.getGenericPassword({ service: "id_token" });
                if (stored) {
                    console.log("✅ User already logged in with token");
                } else {
                    if (!didLogoutRef.current) {
                        didLogoutRef.current = true;
                        console.log("🔑 No token found, user must log in.");
                    }
                }
            } catch (err) {
                console.error("❌ Error during init:", err);
            }
            finally {
                setIsInit(true);
            }
        };

        init();
    }, [isLoadingComplete, languageInitialized]);

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <BottomSheetModalProvider>
                <QueryClientProvider client={queryClient}>
                    <AuthContext.Provider value={authState}>
                        <SafeAreaProvider>
                            <PaperProvider>
                                <BottomSheetModal
                                    index={0}
                                    ref={bottomSheetRef}
                                    backdropComponent={(props) => <BottomSheetBackdrop
                                        {...props}
                                        appearsOnIndex={0}
                                        disappearsOnIndex={-1}
                                        pressBehavior={'none'}
                                        opacity={1}
                                    />}
                                    enablePanDownToClose={false}
                                    enableDynamicSizing
                                >
                                    <BottomSheetView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 12 }}>
                                            <Warn width={44} height={44} fill='red' />
                                            <Text style={{ color: '#000', fontSize: 30, fontWeight: 'bold' }}>{messages.message}</Text>
                                        </View>
                                        <Text style={{ color: '#000', fontSize: 16 }}>{messages.description}</Text>
                                    </BottomSheetView>
                                </BottomSheetModal>
                                {isInit ?
                                    <Nav />
                                    :
                                    <SplashScreen />
                                }
                            </PaperProvider>
                        </SafeAreaProvider>
                    </AuthContext.Provider>
                </QueryClientProvider>
            </BottomSheetModalProvider>
        </GestureHandlerRootView>
    )
}