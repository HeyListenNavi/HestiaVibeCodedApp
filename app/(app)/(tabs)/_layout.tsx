import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#0D486C',
                tabBarInactiveTintColor: '#64748B',
                tabBarLabelStyle: {
                    marginTop: 5,
                    fontSize: 12,
                    fontWeight: 'medium',
                },
                tabBarStyle: {
                    height: 85 + insets.bottom,
                    paddingTop: 12,
                    paddingBottom: insets.bottom + 12,
                }
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="home" size={24} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="access"
                options={{
                    title: 'Access',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="qrcode-scan" size={24} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="community"
                options={{
                    title: 'Community',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="store" size={24} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="services"
                options={{
                    title: 'Services',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="room-service" size={24} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) => (
                        <MaterialCommunityIcons name="account" size={24} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
