import React, { useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Dimensions, Animated, StatusBar, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { GOVERNMENT_SCHEMES } from '../constants/schemes';
import { SUPPORTED_LANGUAGES, QUICK_QUESTIONS } from '../constants/languages';
import { useFocusEffect } from '@react-navigation/native';
import { getPreferences } from '../services/storageService';
import { getTranslation } from '../constants/translations';
import TranslatedText from '../components/TranslatedText';

const { width } = Dimensions.get('window');

const FEATURED = GOVERNMENT_SCHEMES.slice(0, 4);
const STATS = [
    { value: '100+', label: 'Schemes', icon: 'view-grid', color: '#1A3C7E' },
    { value: '12+', label: 'Languages', icon: 'translate', color: '#FF6B35' },
    { value: '24/7', label: 'Available', icon: 'clock-outline', color: '#00C6AE' },
    { value: '1B+', label: 'Citizens', icon: 'account-group', color: '#9B59B6' },
];

const HomeScreen = ({ navigation }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const [currentLang, setCurrentLang] = React.useState('en');

    useFocusEffect(
        React.useCallback(() => {
            const loadLang = async () => {
                const prefs = await getPreferences();
                if (prefs?.language) {
                    setCurrentLang(prefs.language);
                }
            };
            loadLang();
        }, [])
    );

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
            Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>

                {/* ═══ HERO HEADER ═══════════════════════════════════════════════════ */}
                <LinearGradient colors={COLORS.gradientHero} style={styles.hero}>
                    <View style={styles.heroTop}>
                        <View>
                            <Text style={styles.heroGreeting}>{getTranslation(currentLang, 'greeting')}</Text>
                            <Text style={styles.heroTitle}>{getTranslation(currentLang, 'heroTitle')}</Text>
                            <Text style={styles.heroSubtitle}>{getTranslation(currentLang, 'heroSubtitle')}</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.langButton}
                            onPress={() => navigation.navigate('Language')}
                        >
                            <MaterialCommunityIcons name="translate" size={20} color="#FFFFFF" />
                            <Text style={styles.langButtonText}>{currentLang.toUpperCase()}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Search Bar → navigates to Chat */}
                    <TouchableOpacity
                        style={styles.searchBar}
                        onPress={() => navigation.navigate('Chat')}
                        activeOpacity={0.9}
                    >
                        <MaterialCommunityIcons name="magnify" size={20} color={COLORS.textLight} />
                        <Text style={styles.searchPlaceholder}>{getTranslation(currentLang, 'searchPlaceholder')}</Text>
                        <View style={styles.aiChip}>
                            <MaterialCommunityIcons name="robot-happy" size={14} color={COLORS.primary} />
                            <Text style={styles.aiChipText}>AI</Text>
                        </View>
                    </TouchableOpacity>
                </LinearGradient>

                {/* ═══ STATS ROW ══════════════════════════════════════════════════════ */}
                <Animated.View style={[styles.statsRow, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                    {STATS.map((stat) => {
                        const labelMap = { 'Schemes': 'schemes', 'Languages': 'languages', 'Available': 'available', 'Citizens': 'citizens' };
                        return (
                            <View key={stat.label} style={styles.statCard}>
                                <LinearGradient
                                    colors={[stat.color + '22', stat.color + '11']}
                                    style={styles.statIconBg}
                                >
                                    <MaterialCommunityIcons name={stat.icon} size={18} color={stat.color} />
                                </LinearGradient>
                                <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                                <Text style={styles.statLabel}>{getTranslation(currentLang, `stats.${labelMap[stat.label]}`)}</Text>
                            </View>
                        );
                    })}
                </Animated.View>

                {/* ═══ QUICK ASK ═══════════════════════════════════════════════════════ */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>{getTranslation(currentLang, 'quickQuestions')}</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Chat')}>
                            <Text style={styles.seeAll}>{getTranslation(currentLang, 'askAI')}</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow}>
                        {(QUICK_QUESTIONS[currentLang] || QUICK_QUESTIONS['en']).map((q) => (
                            <TouchableOpacity
                                key={q}
                                style={styles.quickChip}
                                onPress={() => navigation.navigate('Chat', { initialQuery: q })}
                                activeOpacity={0.8}
                            >
                                <MaterialCommunityIcons name="chat-question" size={14} color={COLORS.primary} />
                                <TranslatedText currentLang={currentLang} style={styles.quickChipText}>{q}</TranslatedText>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </Animated.View>

                {/* ═══ FEATURED SCHEMES ════════════════════════════════════════════════ */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{getTranslation(currentLang, 'popularSchemes')}</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Schemes')}>
                        <Text style={styles.seeAll}>{getTranslation(currentLang, 'viewAll')}</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.schemeRow}>
                    {FEATURED.map((scheme, index) => {
                        const schemeName = scheme.translations?.[currentLang]?.name || scheme.name;
                        const schemeSummary = scheme.translations?.[currentLang]?.summary || scheme.summary;
                        return (
                            <Animated.View
                                key={scheme.id}
                                style={[{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
                            >
                                <TouchableOpacity
                                    style={styles.schemeCard}
                                    onPress={() => navigation.navigate('SchemeDetail', { scheme })}
                                    activeOpacity={0.88}
                                >
                                    <LinearGradient
                                        colors={[scheme.color + '22', scheme.color + '10']}
                                        style={styles.schemeCardGrad}
                                    >
                                        <View style={[styles.schemeIconBg, { backgroundColor: scheme.color + '20' }]}>
                                            <Text style={styles.schemeEmoji}>{scheme.icon}</Text>
                                        </View>
                                        <TranslatedText currentLang={currentLang} style={styles.schemeCardTitle} numberOfLines={2}>{schemeName}</TranslatedText>
                                        <TranslatedText currentLang={currentLang} style={styles.schemeCardSummary} numberOfLines={2}>{schemeSummary}</TranslatedText>
                                        <View style={[styles.schemeTag, { backgroundColor: scheme.color + '20' }]}>
                                            <Text style={[styles.schemeTagText, { color: scheme.color }]}>{scheme.category.toUpperCase()}</Text>
                                        </View>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </Animated.View>
                        )
                    })}
                </ScrollView>

                {/* ═══ CHAT CTA ════════════════════════════════════════════════════════ */}
                <TouchableOpacity
                    style={styles.ctaCard}
                    onPress={() => navigation.navigate('Chat')}
                    activeOpacity={0.9}
                >
                    <LinearGradient colors={COLORS.gradientPrimary} style={styles.ctaGrad}>
                        <View style={styles.ctaContent}>
                            <MaterialCommunityIcons name="robot-happy-outline" size={48} color="rgba(255,255,255,0.9)" />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.ctaTitle}>{getTranslation(currentLang, 'chatCtaTitle')}</Text>
                                <Text style={styles.ctaSubtitle}>{getTranslation(currentLang, 'chatCtaSubtitle')}</Text>
                            </View>
                        </View>
                        <View style={styles.ctaButton}>
                            <Text style={styles.ctaButtonText}>{getTranslation(currentLang, 'startChat')}</Text>
                            <MaterialCommunityIcons name="arrow-right" size={16} color={COLORS.primary} />
                        </View>
                    </LinearGradient>
                </TouchableOpacity>

                {/* ═══ LANGUAGES ════════════════════════════════════════════════════════ */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{getTranslation(currentLang, 'supportedLanguages')}</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.langRow}>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                        <View key={lang.code} style={styles.langChip}>
                            <Text style={styles.langFlag}>{lang.flag}</Text>
                            <Text style={styles.langNative}>{lang.nativeName}</Text>
                        </View>
                    ))}
                </ScrollView>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    hero: {
        paddingTop: 52,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xl,
    },
    heroTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SPACING.lg,
    },
    heroGreeting: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '600', marginBottom: 4 },
    heroTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', lineHeight: 34 },
    heroSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
    langButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: RADIUS.full,
    },
    langButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.lg,
        paddingHorizontal: SPACING.md,
        paddingVertical: 14,
        gap: 10,
    },
    searchPlaceholder: { flex: 1, color: COLORS.textLight, fontSize: 14 },
    aiChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.primary + '15',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: RADIUS.full,
    },
    aiChipText: { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.md,
        marginTop: -20,
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.lg,
        padding: SPACING.sm,
        alignItems: 'center',
        elevation: 4,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    statIconBg: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    statValue: { fontSize: 15, fontWeight: '800' },
    statLabel: { fontSize: 10, color: COLORS.textLight, fontWeight: '500' },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
        marginTop: SPACING.lg,
        marginBottom: SPACING.sm,
    },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
    seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '700' },
    quickRow: { paddingHorizontal: SPACING.lg, gap: 10 },
    quickChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary + '12',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.primary + '25',
    },
    quickChipText: { color: COLORS.primary, fontSize: 13, fontWeight: '600' },
    schemeRow: { paddingHorizontal: SPACING.lg, gap: SPACING.md },
    schemeCard: {
        width: width * 0.55,
        borderRadius: RADIUS.xl,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
    },
    schemeCardGrad: {
        padding: SPACING.md,
        minHeight: 180,
        backgroundColor: '#FFFFFF',
    },
    schemeIconBg: {
        width: 50,
        height: 50,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.sm,
    },
    schemeEmoji: { fontSize: 26 },
    schemeCardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
    schemeCardSummary: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18, flex: 1, marginBottom: 8 },
    schemeTag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
    schemeTagText: { fontSize: 10, fontWeight: '700' },
    ctaCard: {
        marginHorizontal: SPACING.lg,
        marginTop: SPACING.lg,
        borderRadius: RADIUS.xl,
        overflow: 'hidden',
        elevation: 8,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
    },
    ctaGrad: { padding: SPACING.lg },
    ctaContent: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.md },
    ctaTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginBottom: 4 },
    ctaSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 20 },
    ctaButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        borderRadius: RADIUS.lg,
        gap: 8,
    },
    ctaButtonText: { color: COLORS.primary, fontWeight: '800', fontSize: 15 },
    langRow: { paddingHorizontal: SPACING.lg, gap: 8 },
    langChip: {
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: RADIUS.lg,
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        gap: 4,
    },
    langFlag: { fontSize: 22 },
    langNative: { fontSize: 12, fontWeight: '600', color: COLORS.text },
});

export default HomeScreen;
