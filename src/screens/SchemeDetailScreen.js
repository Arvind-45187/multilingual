import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, Dimensions, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { getTranslation } from '../constants/translations';
import { useFocusEffect } from '@react-navigation/native';
import { getPreferences } from '../services/storageService';
import TranslatedText from '../components/TranslatedText';

const { width } = Dimensions.get('window');

const TABS = ['Overview', 'Eligibility', 'Benefits', 'Apply', 'Documents'];

const Section = ({ title, icon, color, children }) => (
    <View style={styles.section}>
        <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconBg, { backgroundColor: color + '18' }]}>
                <MaterialCommunityIcons name={icon} size={16} color={color} />
            </View>
            <TranslatedText currentLang={currentLang} style={styles.sectionTitle}>{title}</TranslatedText>
        </View>
        {children}
    </View>
);

const SchemeDetailScreen = ({ route, navigation }) => {
    const { scheme } = route.params;
    const [activeTab, setActiveTab] = useState('Overview');
    const [currentLang, setCurrentLang] = useState('en');

    useFocusEffect(
        React.useCallback(() => {
            const loadLang = async () => {
                const prefs = await getPreferences();
                if (prefs?.language) setCurrentLang(prefs.language);
            };
            loadLang();
        }, [])
    );

    const schemeName = scheme.translations?.[currentLang]?.name || scheme.name;
    const schemeSummary = scheme.translations?.[currentLang]?.summary || scheme.summary;
    const schemeDesc = scheme.translations?.[currentLang]?.summary || scheme.description; // fallback if full desc not translated
    const schemeBenefits = scheme.translations?.[currentLang]?.benefits || scheme.benefits;
    // eligibility & docs don't have direct translations in the schema right now but you can add fallback to english
    const schemeEligibility = scheme.eligibility;
    const schemeDocs = scheme.documents;
    const schemeHowToApply = scheme.howToApply;

    const handleCallHelpline = () => Linking.openURL(`tel:${scheme.helpline}`);
    const handleWebsite = () => Linking.openURL(scheme.website);

    const renderContent = () => {
        switch (activeTab) {
            case 'Overview':
                return (
                    <View style={styles.tabContent}>
                        <Section title={getTranslation(currentLang, 'aboutScheme')} icon="information" color={COLORS.info} currentLang={currentLang}>
                            <TranslatedText currentLang={currentLang} style={styles.descText}>{schemeDesc}</TranslatedText>
                        </Section>
                        <Section title={getTranslation(currentLang, 'ministry')} icon="office-building" color={COLORS.primary} currentLang={currentLang}>
                            <TranslatedText currentLang={currentLang} style={styles.descText}>{scheme.ministry}</TranslatedText>
                        </Section>
                        <Section title={getTranslation(currentLang, 'launched')} icon="calendar" color={COLORS.accent}>
                            <Text style={styles.descText}>{scheme.launched}</Text>
                        </Section>
                    </View>
                );
            case 'Eligibility':
                return (
                    <View style={styles.tabContent}>
                        <Section title={getTranslation(currentLang, 'whoCanApply')} icon="account-check" color={COLORS.success}>
                            {schemeEligibility.map((e, i) => (
                                <View key={i} style={styles.listItem}>
                                    <View style={[styles.listBullet, { backgroundColor: COLORS.success }]} />
                                    <TranslatedText currentLang={currentLang} style={styles.listText}>{e}</TranslatedText>
                                </View>
                            ))}
                        </Section>
                    </View>
                );
            case 'Benefits':
                return (
                    <View style={styles.tabContent}>
                        <Section title={getTranslation(currentLang, 'keyBenefits')} icon="gift" color={COLORS.secondary}>
                            {schemeBenefits.map((b, i) => (
                                <View key={i} style={styles.benefitItem}>
                                    <LinearGradient colors={['#27AE6018', '#27AE6008']} style={styles.benefitItemGrad}>
                                        <MaterialCommunityIcons name="check-circle" size={16} color={COLORS.success} />
                                        <TranslatedText currentLang={currentLang} style={styles.benefitText}>{b}</TranslatedText>
                                    </LinearGradient>
                                </View>
                            ))}
                        </Section>
                    </View>
                );
            case 'Apply':
                return (
                    <View style={styles.tabContent}>
                        <Section title={getTranslation(currentLang, 'howToApply')} icon="file-document-edit" color={COLORS.primary}>
                            {schemeHowToApply.map((step, i) => (
                                <View key={i} style={styles.stepItem}>
                                    <LinearGradient colors={COLORS.gradientPrimary} style={styles.stepNumber}>
                                        <Text style={styles.stepNumberText}>{i + 1}</Text>
                                    </LinearGradient>
                                    <TranslatedText currentLang={currentLang} style={styles.stepText}>{step}</TranslatedText>
                                </View>
                            ))}
                        </Section>
                    </View>
                );
            case 'Documents':
                return (
                    <View style={styles.tabContent}>
                        <Section title={getTranslation(currentLang, 'requiredDocuments')} icon="file-multiple" color={COLORS.warning}>
                            {schemeDocs.map((doc, i) => (
                                <View key={i} style={styles.docItem}>
                                    <MaterialCommunityIcons name="file-check" size={18} color={COLORS.warning} />
                                    <TranslatedText currentLang={currentLang} style={styles.docText}>{doc}</TranslatedText>
                                </View>
                            ))}
                        </Section>
                    </View>
                );
            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={scheme.color} barStyle="light-content" />

            {/* Hero */}
            <LinearGradient
                colors={[scheme.color, scheme.color + 'CC', scheme.color + '88']}
                style={styles.hero}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <View style={styles.heroContent}>
                    <View style={styles.heroIcon}>
                        <Text style={styles.heroEmoji}>{scheme.icon}</Text>
                    </View>
                    <TranslatedText currentLang={currentLang} style={styles.heroTitle}>{schemeName}</TranslatedText>
                    <TranslatedText currentLang={currentLang} style={styles.heroFull}>{scheme.fullName}</TranslatedText>
                    <TranslatedText currentLang={currentLang} style={styles.heroSummary}>{schemeSummary}</TranslatedText>
                </View>
            </LinearGradient>

            {/* Quick Actions */}
            <View style={styles.quickActions}>
                <TouchableOpacity style={styles.actionButton} onPress={handleCallHelpline}>
                    <LinearGradient colors={COLORS.gradientAccent} style={styles.actionGrad}>
                        <MaterialCommunityIcons name="phone" size={18} color="#FFFFFF" />
                    </LinearGradient>
                    <Text style={styles.actionLabel}>{scheme.helpline}</Text>
                    <Text style={styles.actionSub}>{getTranslation(currentLang, 'helplineLabel')}</Text>
                </TouchableOpacity>
                <View style={styles.actionDivider} />
                <TouchableOpacity style={styles.actionButton} onPress={handleWebsite}>
                    <LinearGradient colors={COLORS.gradientSecondary} style={styles.actionGrad}>
                        <MaterialCommunityIcons name="web" size={18} color="#FFFFFF" />
                    </LinearGradient>
                    <Text style={styles.actionLabel} numberOfLines={1}>{getTranslation(currentLang, 'officialSite')}</Text>
                    <Text style={styles.actionSub}>{getTranslation(currentLang, 'websiteLabel')}</Text>
                </TouchableOpacity>
                <View style={styles.actionDivider} />
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Chat', { initialQuery: `Tell me about ${schemeName}` })}
                >
                    <LinearGradient colors={COLORS.gradientPrimary} style={styles.actionGrad}>
                        <MaterialCommunityIcons name="robot-happy" size={18} color="#FFFFFF" />
                    </LinearGradient>
                    <Text style={styles.actionLabel}>{getTranslation(currentLang, 'askAILabel')}</Text>
                    <Text style={styles.actionSub}>{getTranslation(currentLang, 'chatbotSub')}</Text>
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={styles.tabBarContent}>
                {TABS.map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.tabActive]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{getTranslation(currentLang, `tabs.${tab}`)}</Text>
                        {activeTab === tab && (
                            <LinearGradient colors={COLORS.gradientPrimary} style={styles.tabIndicator} />
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Content */}
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {renderContent()}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    hero: { paddingTop: 52, paddingBottom: SPACING.xl, paddingHorizontal: SPACING.lg },
    backBtn: {
        width: 36, height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center', justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    heroContent: { alignItems: 'center' },
    heroIcon: {
        width: 80, height: 80,
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.25)',
        alignItems: 'center', justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    heroEmoji: { fontSize: 40 },
    heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', textAlign: 'center' },
    heroFull: { color: 'rgba(255,255,255,0.7)', fontSize: 12, textAlign: 'center', marginTop: 2, marginBottom: 8 },
    heroSummary: { color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'center', lineHeight: 20 },
    quickActions: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        marginHorizontal: SPACING.lg,
        marginTop: -20,
        borderRadius: RADIUS.xl,
        padding: SPACING.md,
        elevation: 6,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
    },
    actionButton: { flex: 1, alignItems: 'center', gap: 4 },
    actionGrad: {
        width: 44, height: 44,
        borderRadius: 22,
        alignItems: 'center', justifyContent: 'center',
    },
    actionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.text },
    actionSub: { fontSize: 10, color: COLORS.textLight },
    actionDivider: { width: 1, backgroundColor: COLORS.border, marginHorizontal: 8 },
    tabBar: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: COLORS.border, maxHeight: 50 },
    tabBarContent: { paddingHorizontal: SPACING.md, gap: 4 },
    tab: { paddingHorizontal: SPACING.md, paddingVertical: 14, position: 'relative' },
    tabActive: {},
    tabText: { fontSize: 13, fontWeight: '600', color: COLORS.textLight },
    tabTextActive: { color: COLORS.primary, fontWeight: '800' },
    tabIndicator: { position: 'absolute', bottom: 0, left: SPACING.md, right: SPACING.md, height: 2, borderRadius: 2 },
    content: { padding: SPACING.lg, paddingBottom: 100, gap: SPACING.md },
    tabContent: { gap: SPACING.md },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        gap: SPACING.sm,
    },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
    sectionIconBg: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
    descText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 22 },
    listItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 6 },
    listBullet: { width: 7, height: 7, borderRadius: 4, marginTop: 5 },
    listText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
    benefitItem: { marginBottom: 6 },
    benefitItemGrad: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        padding: 10,
        borderRadius: RADIUS.md,
    },
    benefitText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20 },
    stepItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
    stepNumber: {
        width: 28, height: 28,
        borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
    },
    stepNumberText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
    stepText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 20, paddingTop: 4 },
    docItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.divider,
    },
    docText: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
});

export default SchemeDetailScreen;
