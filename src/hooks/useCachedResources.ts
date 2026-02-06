// import { useEffect, useState } from 'react';
// import SplashScreen from 'react-native-splash-screen';

// export default function useCachedResources() {
//     const [isLoadingComplete, setLoadingComplete] = useState(false);

//     useEffect(() => {
//         async function loadResourcesAndDataAsync() {
//             try {
//                 SplashScreen.show();
//             } catch (e) {
//                 console.warn(e);
//             } finally {
//                 setLoadingComplete(true);
//                 SplashScreen.hide();
//             }
//         }

//         loadResourcesAndDataAsync();
//     }, []);

//     return isLoadingComplete;
// }

import { useEffect, useState } from 'react';

export default function useCachedResources() {
    const [isLoadingComplete, setLoadingComplete] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoadingComplete(true);
        }, 1000); // Wait for 1 second before marking as loaded

        return () => clearTimeout(timer);
    }, []);


    return isLoadingComplete;
}