import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getPreferences } from '../services/storageService';
import { getTranslation } from '../constants/translations';
import { COLORS, SPACING, RADIUS } from '../constants/colors';

// Screen imports
import HomeScreen from '../screens/HomeScreen';
import ChatScreen from '../screens/ChatScreen';
import SchemesScreen from '../screens/SchemesScreen';
import SchemeDetailScreen from '../screens/SchemeDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LanguageScreen from '../screens/LanguageScreen';
import HistoryScreen from '../screens/HistoryScreen';
import OnboardingScreen from '../screens/OnboardingScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabIcon = ({ name, focused, color }) => (
    <View style={[styles.tabIconContainer, focused && styles.tabIconFocused]}>
        {focused && (
            <LinearGradient
                colors={COLORS.gradientPrimary}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                borderRadius={14}
            />
        )}
        <MaterialCommunityIcons
            name={name}
            size={22}
            color={focused ? '#FFFFFF' : COLORS.textLight}
        />
    </View>
);

const MainTabs = () => {
    const [currentLang, setCurrentLang] = useState('en');

    useFocusEffect(
        useCallback(() => {
            const loadLang = async () => {
                const prefs = await getPreferences();
                if (prefs?.language) setCurrentLang(prefs.language);
            };
            loadLang();
        }, [])
    );

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: styles.tabBar,
                tabBarShowLabel: true,
                tabBarLabelStyle: styles.tabLabel,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textLight,
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarLabel: getTranslation(currentLang, 'tabHome'),
                    tabBarIcon: ({ focused }) => <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} />,
                }}
            />
            <Tab.Screen
                name="Chat"
                component={ChatScreen}
                options={{
                    tabBarLabel: getTranslation(currentLang, 'tabChat'),
                    tabBarIcon: ({ focused }) => <TabIcon name={focused ? 'chat' : 'chat-outline'} focused={focused} />,
                    tabBarStyle: { display: 'none' },
                }}
            />
            <Tab.Screen
                name="Schemes"
                component={SchemesScreen}
                options={{
                    tabBarLabel: getTranslation(currentLang, 'tabSchemes'),
                    tabBarIcon: ({ focused }) => <TabIcon name={focused ? 'view-grid' : 'view-grid-outline'} focused={focused} />,
                }}
            />
            <Tab.Screen
                name="History"
                component={HistoryScreen}
                options={{
                    tabBarLabel: getTranslation(currentLang, 'tabHistory'),
                    tabBarIcon: ({ focused }) => <TabIcon name={focused ? 'history' : 'history'} focused={focused} />,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarLabel: getTranslation(currentLang, 'tabProfile'),
                    tabBarIcon: ({ focused }) => <TabIcon name={focused ? 'account' : 'account-outline'} focused={focused} />,
                }}
            />
        </Tab.Navigator>
    );
};

const AppNavigator = ({ initialRoute = 'Onboarding' }) => (
    <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="SchemeDetail" component={SchemeDetailScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Language" component={LanguageScreen} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
);

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        backgroundColor: '#FFFFFF',
        borderTopWidth: 0,
        elevation: 20,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        height: Platform.OS === 'ios' ? 85 : 70,
        paddingBottom: Platform.OS === 'ios' ? 20 : 10,
        paddingTop: 8,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    tabIconContainer: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 14,
    },
    tabIconFocused: {
        overflow: 'hidden',
    },
    tabLabel: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 2,
    },
});

export default AppNavigator;
