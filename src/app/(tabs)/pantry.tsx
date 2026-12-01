import { Text, View } from 'react-native';

import { pantryStyles } from '@/styles/pantry.styles';
import { commonStyles } from '@/theme';

export default function MyPantryScreen() {
  return (
    <View style={[commonStyles.screen, pantryStyles.centered]}>
      <Text style={pantryStyles.title}>My Pantry</Text>
      <Text style={pantryStyles.subtitle}>
        Your saved pantry items and expiry reminders will appear here.
      </Text>
    </View>
  );
}
