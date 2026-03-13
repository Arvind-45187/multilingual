import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, Switch, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { savePreferences, getPreferences } from '../services/storageService';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { getTranslation } from '../constants/translations';

const getMenuItems = (langCode) => [
    {
        section: getTranslation(langCode, 'preferences'),
        items: [
            { id: 'language', icon: 'translate', label: getTranslation(langCode, 'appLanguage'), action: 'language', color: '#1A3C7E' },
            { id: 'notifications', icon: 'bell-outline', label: getTranslation(langCode, 'notifications'), sub: getTranslation(langCode, 'schemeUpdates'), type: 'toggle', color: '#FF6B35' },
            { id: 'font', icon: 'format-size', label: getTranslation(langCode, 'textSize'), sub: getTranslation(langCode, 'medium'), action: 'font', color: '#9B59B6' },
        ],
    },
    {
        section: getTranslation(langCode, 'information'),
        items: [
            { id: 'about', icon: 'information-outline', label: getTranslation(langCode, 'aboutApp'), sub: getTranslation(langCode, 'version'), color: '#27AE60' },
            { id: 'schemes', icon: 'view-grid-outline', label: getTranslation(langCode, 'allSchemes'), sub: getTranslation(langCode, 'schemesAvail'), color: '#F39C12', action: 'schemes' },
            { id: 'helpline', icon: 'phone-outline', label: getTranslation(langCode, 'nationalHelpline'), sub: getTranslation(langCode, 'tollFree'), color: '#00C6AE' },
        ],
    },
    {
        section: getTranslation(langCode, 'support'),
        items: [
            { id: 'feedback', icon: 'star-outline', label: getTranslation(langCode, 'rateApp'), sub: getTranslation(langCode, 'shareFeedback'), color: '#FF6B35' },
            { id: 'privacy', icon: 'shield-check-outline', label: getTranslation(langCode, 'privacyPolicy'), sub: getTranslation(langCode, 'dataSecure'), color: '#1A3C7E' },
            { id: 'terms', icon: 'file-document-outline', label: getTranslation(langCode, 'termsOfService'), sub: getTranslation(langCode, 'userAgreement'), color: '#9B59B6' },
        ],
    },
];

const ProfileScreen = ({ navigation }) => {
    const [notifications, setNotifications] = useState(true);
    const [currentLanguage, setCurrentLanguage] = useState(SUPPORTED_LANGUAGES[0]);
    const [currentLangCode, setCurrentLangCode] = useState('en');

    useFocusEffect(
        useCallback(() => {
            const loadLang = async () => {
                const prefs = await getPreferences();
                if (prefs?.language) {
                    setCurrentLangCode(prefs.language);
                    const langObj = SUPPORTED_LANGUAGES.find(l => l.code === prefs.language);
                    if (langObj) setCurrentLanguage(langObj);
                }
            };
            loadLang();
        }, [])
    );

    const handleItem = async (item) => {
        if (item.action === 'language') {
            navigation.navigate('Language');
        } else if (item.action === 'schemes') {
            navigation.navigate('Schemes');
        } else if (item.id === 'helpline') {
            Alert.alert('National Helpline', 'Call 1800-11-0001 for government scheme assistance (Toll Free)', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Call Now', onPress: () => { } },
            ]);
        } else if (item.id === 'about') {
            Alert.alert(
                'About GovAssist AI',
                'Version 1.0.0\n\nAI-Based Multilingual Government Information Assistant\n\nPowered by NLP & mBERT technology, supporting 12+ Indian languages to make government schemes accessible to every citizen.',
                [{ text: 'OK' }]
            );
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Profile Header */}
                <LinearGradient colors={COLORS.gradientHero} style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <LinearGradient colors={COLORS.gradientAccent} style={styles.avatar}>
                            <MaterialCommunityIcons name="account" size={40} color="#FFFFFF" />
                        </LinearGradient>
                        <View style={styles.editBadge}>
                            <MaterialCommunityIcons name="pencil" size={10} color="#FFFFFF" />
                        </View>
                    </View>
                    <Text style={styles.userName}>{getTranslation(currentLangCode, 'citizenUser')}</Text>
                    <Text style={styles.userSub}>{getTranslation(currentLangCode, 'profileSub')}</Text>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        {[
                            { value: '10+', label: getTranslation(currentLangCode, 'statsExplored') },
                            { value: '24/7', label: getTranslation(currentLangCode, 'statsAvailability') },
                            { value: '12', label: getTranslation(currentLangCode, 'statsLanguages') },
                        ].map((s, i) => (
                            <View key={i} style={[styles.statItem, i < 2 && styles.statDivider]}>
                                <Text style={styles.statValue}>{s.value}</Text>
                                <Text style={styles.statLabel}>{s.label}</Text>
                            </View>
                        ))}
                    </View>
                </LinearGradient>

                {/* AI Feature Banner */}
                <TouchableOpacity style={styles.aiBanner} onPress={() => navigation.navigate('Chat')} activeOpacity={0.9}>
                    <LinearGradient colors={['#FF6B35', '#FF8C5A']} style={styles.aiBannerGrad}>
                        <MaterialCommunityIcons name="robot-happy" size={30} color="#FFFFFF" />
                        <View>
                            <Text style={styles.aiBannerTitle}>{getTranslation(currentLangCode, 'aiBannerTitle')}</Text>
                            <Text style={styles.aiBannerSub}>{getTranslation(currentLangCode, 'aiBannerSub')}</Text>
                        </View>
                        <MaterialCommunityIcons name="arrow-right-circle" size={28} color="rgba(255,255,255,0.8)" />
                    </LinearGradient>
                </TouchableOpacity>

                {/* Menu Sections */}
                {getMenuItems(currentLangCode).map((section) => (
                    <View key={section.section} style={styles.menuSection}>
                        <Text style={styles.menuSectionTitle}>{section.section}</Text>
                        <View style={styles.menuCard}>
                            {section.items.map((item, index) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={[styles.menuItem, index < section.items.length - 1 && styles.menuItemBorder]}
                                    onPress={() => handleItem(item)}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.menuIcon, { backgroundColor: item.color + '18' }]}>
                                        <MaterialCommunityIcons name={item.icon} size={18} color={item.color} />
                                    </View>
                                    <View style={styles.menuText}>
                                        <Text style={styles.menuLabel}>{item.label}</Text>
                                        <Text style={styles.menuSub}>{item.id === 'language' ? currentLanguage.name : item.sub}</Text>
                                    </View>
                                    {item.type === 'toggle' ? (
                                        <Switch
                                            value={notifications}
                                            onValueChange={(v) => { setNotifications(v); savePreferences({ notifications: v }); }}
                                            trackColor={{ false: COLORS.border, true: COLORS.primary + '60' }}
                                            thumbColor={notifications ? COLORS.primary : '#FFFFFF'}
                                        />
                                    ) : (
                                        <MaterialCommunityIcons name="chevron-right" size={18} color={COLORS.textLight} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}

                {/* Tech Stack Info */}
                <View style={styles.techCard}>
                    <Text style={styles.techTitle}>{getTranslation(currentLangCode, 'poweredBy')}</Text>
                    <View style={styles.techRow}>
                        {['mBERT', 'HuggingFace', 'FastAPI', 'React Native', 'MongoDB'].map((tech) => (
                            <View key={tech} style={styles.techChip}>
                                <Text style={styles.techChipText}>{tech}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        paddingTop: 52,
        paddingBottom: SPACING.xl,
        paddingHorizontal: SPACING.lg,
        alignItems: 'center',
    },
    avatarContainer: { position: 'relative', marginBottom: SPACING.sm },
    avatar: {
        width: 80, height: 80, borderRadius: 40,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
    },
    editBadge: {
        position: 'absolute', bottom: 0, right: 0,
        width: 22, height: 22, borderRadius: 11,
        backgroundColor: COLORS.secondary,
        alignItems: 'center', justifyContent: 'center',
    },
    userName: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
    userSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: RADIUS.xl,
        marginTop: SPACING.lg,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.sm,
        width: '100%',
    },
    statItem: { flex: 1, alignItems: 'center' },
    statDivider: { borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.2)' },
    statValue: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
    statLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 10, marginTop: 2, textAlign: 'center' },
    aiBanner: {
        marginHorizontal: SPACING.lg,
        marginTop: SPACING.md,
        borderRadius: RADIUS.xl,
        overflow: 'hidden',
        elevation: 6,
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    aiBannerGrad: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.md,
        gap: SPACING.sm,
    },
    aiBannerTitle: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
    aiBannerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
    menuSection: { paddingHorizontal: SPACING.lg, marginTop: SPACING.md },
    menuSectionTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textLight, marginBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 1 },
    menuCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.xl,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.md,
        gap: SPACING.sm,
    },
    menuItemBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.divider },
    menuIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    menuText: { flex: 1 },
    menuLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text },
    menuSub: { fontSize: 12, color: COLORS.textLight, marginTop: 1 },
    techCard: {
        marginHorizontal: SPACING.lg,
        marginTop: SPACING.lg,
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.xl,
        padding: SPACING.md,
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
    },
    techTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
    techRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    techChip: {
        backgroundColor: COLORS.primary + '12',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.primary + '25',
    },
    techChipText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
});

export default ProfileScreen;
