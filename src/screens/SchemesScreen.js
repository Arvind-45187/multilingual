import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
    StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { GOVERNMENT_SCHEMES } from '../constants/schemes';
import { SCHEME_CATEGORIES } from '../constants/languages';
import { useFocusEffect } from '@react-navigation/native';
import { getPreferences } from '../services/storageService';
import { getTranslation } from '../constants/translations';
import TranslatedText from '../components/TranslatedText';

const { width } = Dimensions.get('window');

const SchemeCard = ({ scheme, onPress, currentLang }) => {
    const schemeName = scheme.translations?.[currentLang]?.name || scheme.name;
    const schemeSummary = scheme.translations?.[currentLang]?.summary || scheme.summary;
    return (
        <TouchableOpacity style={styles.schemeCard} onPress={onPress} activeOpacity={0.88}>
            <View style={[styles.schemeIcon, { backgroundColor: scheme.color + '20' }]}>
                <Text style={styles.schemeEmoji}>{scheme.icon}</Text>
            </View>
            <View style={styles.schemeInfo}>
                <View style={styles.schemeHead}>
                    <TranslatedText currentLang={currentLang} style={styles.schemeTitle} numberOfLines={1}>{schemeName}</TranslatedText>
                    <View style={[styles.categoryBadge, { backgroundColor: scheme.color + '18' }]}>
                        <TranslatedText currentLang={currentLang} style={[styles.categoryText, { color: scheme.categoryColor || COLORS.primary }]}>
                            {scheme.category.toUpperCase()}
                        </TranslatedText>
                    </View>
                </View>
                <Text style={styles.schemeMinistry} numberOfLines={1}>
                    <MaterialCommunityIcons name="office-building" size={11} color={COLORS.textLight} />
                    {' '}<TranslatedText currentLang={currentLang}>{scheme.ministry}</TranslatedText>
                </Text>
                <TranslatedText currentLang={currentLang} style={styles.schemeSummary} numberOfLines={2}>{schemeSummary}</TranslatedText>
                <View style={styles.schemeFooter}>
                    <View style={styles.launchedBadge}>
                        <MaterialCommunityIcons name="calendar" size={11} color={COLORS.textLight} />
                        <Text style={styles.launchedText}><TranslatedText currentLang={currentLang}>Since</TranslatedText> {scheme.launched}</Text>
                    </View>
                    <View style={styles.benefitRow}>
                        <MaterialCommunityIcons name="check-circle" size={11} color={COLORS.success} />
                        <Text style={styles.benefitCount}>{scheme.benefits.length} <TranslatedText currentLang={currentLang}>benefits</TranslatedText></Text>
                    </View>
                </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.textLight} />
        </TouchableOpacity>
    )
};

const SchemesScreen = ({ navigation }) => {
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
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

    const filtered = GOVERNMENT_SCHEMES.filter((s) => {
        const matchSearch =
            !search ||
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            s.summary.toLowerCase().includes(search.toLowerCase()) ||
            (s.keywords || []).some((k) => k.includes(search.toLowerCase()));
        const matchCat = selectedCategory === 'all' || s.category === selectedCategory;
        return matchSearch && matchCat;
    });

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

            {/* Header */}
            <LinearGradient colors={COLORS.gradientHero} style={styles.header}>
                <TranslatedText currentLang={currentLang} style={styles.headerTitle}>{getTranslation(currentLang, 'allSchemes')}</TranslatedText>
                <Text style={styles.headerSub}>
                    {filtered.length} <TranslatedText currentLang={currentLang}>schemes available</TranslatedText>
                </Text>

                {/* Search */}
                <View style={styles.searchBar}>
                    <MaterialCommunityIcons name="magnify" size={18} color={COLORS.textLight} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder={getTranslation(currentLang, 'searchSchemes')}
                        placeholderTextColor={COLORS.textLight}
                        value={search}
                        onChangeText={setSearch}
                    />
                    {search ? (
                        <TouchableOpacity onPress={() => setSearch('')}>
                            <MaterialCommunityIcons name="close-circle" size={17} color={COLORS.textLight} />
                        </TouchableOpacity>
                    ) : null}
                </View>
            </LinearGradient>

            {/* Categories */}
            <FlatList
                horizontal
                data={SCHEME_CATEGORIES}
                keyExtractor={(item) => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryList}
                style={styles.categoryScroll}
                renderItem={({ item, index }) => (
                    <TouchableOpacity
                        style={[
                            styles.categoryChip,
                            selectedCategory === item.id && { backgroundColor: item.color, borderColor: item.color },
                            index === SCHEME_CATEGORIES.length - 1 && { marginRight: 0 }
                        ]}
                        onPress={() => setSelectedCategory(item.id)}
                        activeOpacity={0.7}
                    >
                        <MaterialCommunityIcons
                            name={item.icon}
                            size={16}
                            color={selectedCategory === item.id ? '#FFFFFF' : item.color}
                        />
                        <TranslatedText
                            currentLang={currentLang}
                            numberOfLines={1}
                            style={[
                                styles.categoryChipText,
                                selectedCategory === item.id ? styles.categoryChipTextActive : { color: COLORS.textSecondary },
                            ]}
                        >
                            {item.name}
                        </TranslatedText>
                    </TouchableOpacity>
                )}
            />

            {/* Schemes List */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <SchemeCard scheme={item} currentLang={currentLang} onPress={() => navigation.navigate('SchemeDetail', { scheme: item })} />
                )}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <MaterialCommunityIcons name="database-search" size={48} color={COLORS.textLight} />
                        <TranslatedText currentLang={currentLang} style={styles.emptyText}>No schemes found</TranslatedText>
                        <TranslatedText currentLang={currentLang} style={styles.emptySubtext}>Try a different search term</TranslatedText>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        paddingTop: 52,
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.lg,
    },
    headerTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', marginBottom: 2 },
    headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: SPACING.md },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.lg,
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        gap: 8,
    },
    searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
    categoryScroll: { flexGrow: 0, backgroundColor: '#FAFAFA', borderBottomWidth: 1, borderBottomColor: COLORS.border },
    categoryList: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 10,
        borderRadius: RADIUS.full,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    categoryChipText: { fontSize: 13, fontWeight: '700', marginLeft: 6 },
    categoryChipTextActive: { color: '#FFFFFF' },
    list: { padding: SPACING.md, paddingBottom: 100, gap: SPACING.sm },
    schemeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.lg,
        padding: SPACING.md,
        gap: SPACING.sm,
        elevation: 3,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.09,
        shadowRadius: 6,
    },
    schemeIcon: {
        width: 52,
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    schemeEmoji: { fontSize: 24 },
    schemeInfo: { flex: 1 },
    schemeHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
    schemeName: { flex: 1, fontSize: 15, fontWeight: '800', color: COLORS.text },
    categoryBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: RADIUS.full },
    categoryText: { fontSize: 9, fontWeight: '800' },
    schemeMinistry: { fontSize: 11, color: COLORS.textLight, marginBottom: 4 },
    schemeSummary: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17, marginBottom: 6 },
    schemeFooter: { flexDirection: 'row', gap: SPACING.md },
    launchedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    launchedText: { fontSize: 10, color: COLORS.textLight },
    benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    benefitCount: { fontSize: 10, color: COLORS.success, fontWeight: '600' },
    empty: { alignItems: 'center', paddingTop: 60, gap: 8 },
    emptyText: { fontSize: 17, fontWeight: '700', color: COLORS.textSecondary },
    emptySubtext: { fontSize: 13, color: COLORS.textLight },
});

export default SchemesScreen;
