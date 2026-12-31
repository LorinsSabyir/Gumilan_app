import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type TabName = 'Home' | 'Accomplishments' | 'Reports' | 'Profile';

function NavIcon({ name, active }: { name: TabName; active: boolean }) {
  const color = active ? '#2B5A91' : '#3C72B5';
  if (name === 'Home') {
    return <View style={styles.homeIcon}>
      <View style={[styles.roof, { borderBottomColor: color }]} />
      <View style={[styles.house, { backgroundColor: color }]}>
        <View style={styles.door} />
      </View>
    </View>;
  }
  if (name === 'Accomplishments') {
    return <View style={styles.clipboardIcon}>
      <View style={[styles.clipTop, { backgroundColor: color }]} />
      <View style={[styles.clipBody, { borderColor: color }]}>
        <View style={[styles.clipLine, { backgroundColor: color }]} />
        <View style={[styles.clipLine, { backgroundColor: color }]} />
        <View style={[styles.clipLine, { backgroundColor: color }]} />
      </View>
    </View>;
  }
  if (name === 'Reports') {
    return <View style={styles.chartIcon}>
      <View style={[styles.bar, { height: 11, backgroundColor: color }]} />
      <View style={[styles.bar, { height: 19, backgroundColor: color }]} />
      <View style={[styles.bar, { height: 27, backgroundColor: color }]} />
    </View>;
  }
  return <View style={styles.profileIcon}>
    <View style={[styles.personHead, { backgroundColor: color }]} />
    <View style={[styles.personBody, { backgroundColor: color }]} />
  </View>;
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<TabName>('Home');
  const tabs: TabName[] = ['Home', 'Accomplishments', 'Reports', 'Profile'];
  const side = width < 360 ? 20 : 28;
  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  const handleTabPress = (tab: TabName) => {
    setSelectedTab(tab);
    const routes: Record<TabName, string> = {
      Home: '/',
      Accomplishments: '/accomplishments',
      Reports: '/reports',
      Profile: '/profile',
    };
    if (tab !== 'Home') router.push(routes[tab] as never);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <LinearGradient pointerEvents="none" colors={['#EAF8FF', '#7FC8FA', '#55A0F7']}
          start={{ x: 0, y: 0.55 }}
          end={{ x: 1, y: 0.45 }}
          style={styles.statusBarBackdrop} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#EAF8FF', '#7FC8FA', '#55A0F7']}
          start={{ x: 0, y: 0.55 }}
          end={{ x: 1, y: 0.45 }}
          style={[
            styles.hero,
            { paddingHorizontal: side, minHeight: width < 360 ? 194 : 205 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            style={styles.notification}
          >
            <View style={styles.bellHandle} />
            <View style={styles.bell} />
            <View style={styles.bellBase} />
            <View style={styles.bellClapper} />
          </Pressable>
          <View style={styles.heroCopy}>
            <Text style={[styles.greeting, { fontSize: width < 360 ? 25 : 27 }]}>
              Good morning,
            </Text>
            <Text style={[styles.greeting, { fontSize: width < 360 ? 25 : 27 }]}>
              School Head!
            </Text>
            <Text style={styles.date}>{today}</Text>
          </View>
        </LinearGradient>

        <View style={[styles.content, { paddingHorizontal: side }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard} />
            <View style={styles.summaryCard} />
          </View>

          <Pressable accessibilityRole="button" style={styles.actionButton}>
            <LinearGradient
              colors={['#8CCFFA', '#4D98F4']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionText}>Record Accomplishment</Text>
            </LinearGradient>
          </Pressable>

          <View style={styles.activityPanel}>
            <View style={styles.activityRow} />
            <View style={[styles.activityRow, { marginBottom: 0 }]} />
          </View>
        </View>
      </ScrollView>

      <View
        pointerEvents="box-none"
        style={[
          styles.navDock,
          {
            bottom: Math.max(insets.bottom, 10) + 10,
            paddingHorizontal: width < 360 ? 16 : side,
          },
        ]}
      >
        <View style={styles.navBar}>
          {tabs.map((tab) => {
            const active = selectedTab === tab;
            return (
              <Pressable
                key={tab}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={tab}
                onPress={() => handleTabPress(tab)}
                style={({ pressed }) => [styles.navItem, pressed && styles.navPressed]}
              >
                <NavIcon name={tab} active={active} />
                <Text
                  numberOfLines={1}
                  style={[styles.navLabel, active && styles.navLabelActive]}
                >
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  statusBarBackdrop: { position: 'absolute', top: -100, left: 0, right: 0, height: 310 },
  scroll: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  hero: {
    justifyContent: 'flex-end',
    paddingTop: 22,
    paddingBottom: 13,
    borderBottomWidth: 2,
    borderBottomColor: '#ffffff',
  },
  heroCopy: { alignSelf: 'flex-start' },
  greeting: { color: '#2A5281', fontWeight: '700', lineHeight: 30 },
  date: { marginTop: 5, marginLeft: 2, color: '#111827', fontSize: 12 },
  notification: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6EBFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#245B93',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  bellHandle: {
    position: 'absolute',
    top: 11,
    width: 6,
    height: 5,
    borderWidth: 1.7,
    borderBottomWidth: 0,
    borderColor: '#2F6FB3',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  bell: {
    position: 'absolute',
    top: 15,
    width: 23,
    height: 19,
    borderWidth: 2.2,
    borderBottomWidth: 0,
    borderColor: '#3A78BD',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  bellBase: {
    position: 'absolute',
    top: 28,
    width: 29,
    height: 9,
    borderWidth: 2.2,
    borderColor: '#3A78BD',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  bellClapper: {
    position: 'absolute',
    top: 34,
    width: 5,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#3A78BD',
  },
  content: { paddingTop: 30, paddingBottom: 20 },
  summaryRow: {
    flexDirection: 'row',
    gap: 18,
    marginBottom: 18,
  },
  summaryCard: {
    flex: 1,
    height: 132,
    borderRadius: 15,
    backgroundColor: '#EAF8FF',
    borderWidth: 1,
    borderColor: '#D9F0FF',
    shadowColor: '#4D98F4',
    shadowOpacity: 0.22,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  actionButton: { marginBottom: 18, borderRadius: 13, overflow: 'hidden' },
  actionGradient: {
    minHeight: 51,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  actionText: { color: '#FFFFFF', fontSize: 18, fontWeight: '500' },
  activityPanel: {
    backgroundColor: '#EAF8FF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#DDF2FF',
    padding: 9,
    paddingTop: 9,
    shadowColor: '#4D98F4',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  activityRow: {
    height: 49,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    marginBottom: 6,
  },
  navDock: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  navBar: {
    width: '100%',
    maxWidth: 440,
    minHeight: 74,
    borderRadius: 38,
    borderWidth: 1,
    borderColor: '#E5EEF5',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    shadowColor: '#365A7B',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 7,
  },
  navItem: {
    flex: 1,
    minWidth: 0,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    borderRadius: 28,
  },
  navPressed: { opacity: 0.65 },
  navLabel: { color: '#2B5A91', fontSize: 8, marginTop: 3, textAlign: 'center' },
  navLabelActive: { color: '#1D4C85', fontWeight: '600' },
  homeIcon: { width: 29, height: 30, alignItems: 'center', justifyContent: 'flex-end' },
  roof: { position: 'absolute', top: 1, width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderBottomWidth: 12, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  house: { width: 22, height: 17, alignItems: 'center', justifyContent: 'flex-end' },
  door: { width: 6, height: 9, backgroundColor: '#FFFFFF', borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  clipboardIcon: { width: 23, height: 29, alignItems: 'center' },
  clipTop: { width: 13, height: 5, borderRadius: 1, zIndex: 1, marginBottom: -2 },
  clipBody: { width: 21, height: 24, borderWidth: 2, borderRadius: 2, paddingTop: 6, paddingHorizontal: 3, gap: 3 },
  clipLine: { height: 2, width: '100%' },
  chartIcon: { height: 29, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 6, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  profileIcon: { height: 29, width: 27, alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
  personHead: { width: 14, height: 14, borderRadius: 7 },
  personBody: { width: 24, height: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
});

