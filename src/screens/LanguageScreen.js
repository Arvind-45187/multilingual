import React, { useState } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    StatusBar, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { getPreferences, savePreferences } from '../services/storageService';
import { getTranslation } from '../constants/translations';

const LanguageScreen = ({ navigation }) => {
    const [selectedLang, setSelectedLang] = useState('en');
    const [search, setSearch] = useState('');

    React.useEffect(() => {
        const loadLang = async () => {
            const prefs = await getPreferences();
            if (prefs?.language) setSelectedLang(prefs.language);
        };
        loadLang();
    }, []);

    const filtered = SUPPORTED_LANGUAGES.filter(
        (l) =>
            l.name.toLowerCase().includes(search.toLowerCase()) ||
            l.nativeName.includes(search)
    );

    const handleSelect = async (lang) => {
        setSelectedLang(lang.code);
        await savePreferences({ language: lang.code });
        setTimeout(() => navigation.goBack(), 300);
    };

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

            {/* Header */}
            <LinearGradient colors={COLORS.gradientHero} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
                    <MaterialCommunityIcons name="close" size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <MaterialCommunityIcons name="translate" size={32} color="#FFFFFF" />
                    <Text style={styles.headerTitle}>{getTranslation(selectedLang, 'chooseLanguage')}</Text>
                    <Text style={styles.headerSub}>{getTranslation(selectedLang, 'selectPreferredLang')}</Text>
                </View>

                {/* Search */}
                <View style={styles.searchBar}>
                    <MaterialCommunityIcons name="magnify" size={18} color={COLORS.textLight} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder={getTranslation(selectedLang, 'searchLanguage')}
                        placeholderTextColor={COLORS.textLight}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </LinearGradient>

            {/* Language List */}
            <FlatList
                data={filtered}
                keyExtractor={(item) => item.code}
                contentContainerStyle={styles.list}
                numColumns={2}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[
                            styles.langCard,
                            selectedLang === item.code && styles.langCardSelected,
                        ]}
                        onPress={() => handleSelect(item)}
                        activeOpacity={0.8}
                    >
                        {selectedLang === item.code && (
                            <LinearGradient
                                colors={COLORS.gradientPrimary}
                                style={StyleSheet.absoluteFill}
                                borderRadius={RADIUS.xl}
                            />
                        )}
                        <Text style={styles.langFlag}>{item.flag}</Text>
                        <Text
                            style={[
                                styles.langNative,
                                selectedLang === item.code && styles.langTextSelected,
                            ]}
                        >
                            {item.nativeName}
                        </Text>
                        <Text
                            style={[
                                styles.langName,
                                selectedLang === item.code && styles.langSubSelected,
                            ]}
                        >
                            {item.name}
                        </Text>
                        {selectedLang === item.code && (
                            <View style={styles.selectedMark}>
                                <MaterialCommunityIcons name="check" size={12} color="#FFFFFF" />
                            </View>
                        )}
                    </TouchableOpacity>
                )}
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
        alignItems: 'center',
        gap: SPACING.sm,
    },
    closeBtn: {
        position: 'absolute',
        top: 52,
        right: SPACING.lg,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCenter: { alignItems: 'center', gap: 6 },
    headerTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
    headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, textAlign: 'center' },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.lg,
        paddingHorizontal: SPACING.md,
        paddingVertical: 12,
        gap: 8,
        width: '100%',
        marginTop: SPACING.sm,
    },
    searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
    list: { padding: SPACING.md, gap: SPACING.sm },
    langCard: {
        flex: 1,
        margin: 5,
        backgroundColor: '#FFFFFF',
        borderRadius: RADIUS.xl,
        padding: SPACING.md,
        alignItems: 'center',
        gap: 4,
        elevation: 3,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.09,
        shadowRadius: 6,
        overflow: 'hidden',
        position: 'relative',
    },
    langCardSelected: {
        elevation: 8,
        shadowColor: COLORS.primary,
        shadowOpacity: 0.3,
    },
    langFlag: { fontSize: 36, marginBottom: 4 },
    langNative: { fontSize: 17, fontWeight: '800', color: COLORS.text },
    langName: { fontSize: 12, color: COLORS.textLight, fontWeight: '500' },
    langTextSelected: { color: '#FFFFFF' },
    langSubSelected: { color: 'rgba(255,255,255,0.75)' },
    selectedMark: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.25)',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default LanguageScreen;
