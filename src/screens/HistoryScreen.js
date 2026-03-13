import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { getChatHistory, deleteChatSession } from '../services/storageService';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { getTranslation } from '../constants/translations';
import { useFocusEffect } from '@react-navigation/native';
import { getPreferences } from '../services/storageService';
import TranslatedText from '../components/TranslatedText';

const HistoryScreen = ({ navigation }) => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentLangCode, setCurrentLangCode] = useState('en');

    useFocusEffect(
        React.useCallback(() => {
            const loadLang = async () => {
                const prefs = await getPreferences();
                if (prefs?.language) setCurrentLangCode(prefs.language);
                loadHistory();
            };
            loadLang();
        }, [])
    );

    const loadHistory = async () => {
        const data = await getChatHistory();
        setSessions(data);
        setLoading(false);
    };

    const handleDelete = (id) => {
        Alert.alert(
            getTranslation(currentLangCode, 'deleteChatLabel'),
            getTranslation(currentLangCode, 'deleteChatConfirm'),
            [
                { text: getTranslation(currentLangCode, 'cancelLabel') || 'Cancel', style: 'cancel' },
                {
                    text: getTranslation(currentLangCode, 'deleteLabel') || 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        await deleteChatSession(id);
                        setSessions((prev) => prev.filter((s) => s.id !== id));
                    },
                },
            ]
        );
    };

    const handleOpen = (session) => {
        navigation.navigate('Chat', { sessionId: session.id });
    };

    const getLangName = (code) => SUPPORTED_LANGUAGES.find((l) => l.code === code)?.nativeName || 'English';

    const renderSession = ({ item }) => (
        <TouchableOpacity style={styles.sessionCard} onPress={() => handleOpen(item)} activeOpacity={0.85}>
            <LinearGradient colors={['#F0F4FF', '#FFFFFF']} style={styles.sessionGrad}>
                <View style={styles.sessionIcon}>
                    <MaterialCommunityIcons name="chat-processing" size={22} color={COLORS.primary} />
                </View>
                <View style={styles.sessionInfo}>
                    <TranslatedText currentLang={currentLangCode} style={styles.sessionTitle} numberOfLines={1}>{item.title || getTranslation(currentLangCode, 'chatSessionFallback')}</TranslatedText>
                    <View style={styles.sessionMeta}>
                        <MaterialCommunityIcons name="message-text" size={11} color={COLORS.textLight} />
                        <Text style={styles.sessionMetaText}>{item.messageCount || 0} {getTranslation(currentLangCode, 'messagesLabel')}</Text>
                        <MaterialCommunityIcons name="translate" size={11} color={COLORS.textLight} />
                        <Text style={styles.sessionMetaText}>{getLangName(item.language)}</Text>
                    </View>
                    <Text style={styles.sessionTime}>
                        {new Date(item.timestamp).toLocaleDateString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                        })}
                    </Text>
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                    <MaterialCommunityIcons name="trash-can-outline" size={18} color={COLORS.error} />
                </TouchableOpacity>
            </LinearGradient>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

            {/* Header */}
            <LinearGradient colors={COLORS.gradientHero} style={styles.header}>
                <Text style={styles.headerTitle}>{getTranslation(currentLangCode, 'tabHistory')}</Text>
                <Text style={styles.headerSub}>{sessions.length} {getTranslation(currentLangCode, 'conversationsLabel')}</Text>
            </LinearGradient>

            {/* New Chat Button */}
            <TouchableOpacity style={styles.newChatBtn} onPress={() => navigation.navigate('Chat')}>
                <LinearGradient colors={COLORS.gradientPrimary} style={styles.newChatGrad}>
                    <MaterialCommunityIcons name="plus" size={20} color="#FFFFFF" />
                    <Text style={styles.newChatText}>{getTranslation(currentLangCode, 'startNewChat')}</Text>
                </LinearGradient>
            </TouchableOpacity>

            {/* List */}
            <FlatList
                data={sessions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={renderSession}
                onRefresh={loadHistory}
                refreshing={loading}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.empty}>
                            <MaterialCommunityIcons name="chat-outline" size={64} color={COLORS.border} />
                            <Text style={styles.emptyTitle}>{getTranslation(currentLangCode, 'noHistoryYet')}</Text>
                            <Text style={styles.emptySub}>{getTranslation(currentLangCode, 'startConversingSub')}</Text>
                            <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('Chat')}>
                                <Text style={styles.emptyBtnText}>{getTranslation(currentLangCode, 'startChatting')}</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null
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
    headerTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800' },
    headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 },
    newChatBtn: {
        marginHorizontal: SPACING.lg,
        marginTop: SPACING.md,
        marginBottom: SPACING.sm,
        borderRadius: RADIUS.lg,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
    },
    newChatGrad: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 8,
    },
    newChatText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
    list: { padding: SPACING.md, gap: SPACING.sm, paddingBottom: 100 },
    sessionCard: { borderRadius: RADIUS.xl, overflow: 'hidden', elevation: 3, shadowColor: COLORS.shadow, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 6 },
    sessionGrad: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.sm },
    sessionIcon: {
        width: 46, height: 46,
        borderRadius: 16,
        backgroundColor: COLORS.primary + '15',
        alignItems: 'center', justifyContent: 'center',
    },
    sessionInfo: { flex: 1 },
    sessionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
    sessionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
    sessionMetaText: { fontSize: 11, color: COLORS.textLight, marginRight: 6 },
    sessionTime: { fontSize: 11, color: COLORS.textLight },
    deleteBtn: { padding: 8 },
    empty: { alignItems: 'center', paddingTop: 80, gap: 8 },
    emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textSecondary },
    emptySub: { fontSize: 13, color: COLORS.textLight, textAlign: 'center' },
    emptyBtn: { marginTop: SPACING.md, backgroundColor: COLORS.primary, paddingHorizontal: SPACING.xl, paddingVertical: 12, borderRadius: RADIUS.full },
    emptyBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});

export default HistoryScreen;
