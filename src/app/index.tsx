import { Pressable, Text, View } from 'react-native';

import { signOutUser } from '@/store/authSlice';
import { useAppDispatch } from '@/store/hooks';
import { homeStyles } from '@/styles/home.styles';
import { commonStyles } from '@/theme';

export default function HomeScreen() {
  const dispatch = useAppDispatch();

  return (
    <View style={[commonStyles.screen, homeStyles.centered]}>
      <Text style={homeStyles.title}>You are logged in!</Text>
      <Text style={homeStyles.subtitle}>Token is safely saved in Android Keychain.</Text>

      <Pressable style={commonStyles.primaryButton} onPress={() => void dispatch(signOutUser())}>
        <Text style={commonStyles.primaryButtonText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}
