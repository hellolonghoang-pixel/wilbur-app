import { Image, StyleSheet, Text, View } from 'react-native';

import type { Account } from '../data/types';
import { CARD_RATIO, font } from '../theme';

const art: Record<string, number> = {
  amex: require('../../assets/cards/amex.jpg'),
  discover: require('../../assets/cards/discover.jpg'),
  citi: require('../../assets/cards/citi.jpg'),
  chase: require('../../assets/cards/chase.jpg'),
};

export function CreditCard({ account, width }: { account: Account; width: number }) {
  return (
    <View style={[styles.card, { width, height: width / CARD_RATIO }]}>
      <Image source={art[account.account_id]} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessible={false} />
      {account.account_id === 'discover' && <Text style={styles.label}>Discover it</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#17202b' },
  label: { position: 'absolute', top: 18, left: 20, color: '#1a1a1a', fontFamily: font.semibold, fontSize: 15 },
});
