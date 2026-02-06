
import { View, Text, Image } from "react-native"

const SplashScreen = () => {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
            <Image style={{ width: 150, height: 150 }} source={require('../../assets/images/splash.png')} />
        </View>
    )
}
export default SplashScreen
