import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
    View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
    KeyboardAvoidingView, Platform, Animated, StatusBar, Dimensions,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { classifyIntent, findRelevantSchemes } from '../services/nlpService';
import { chatWithGemini } from '../services/geminiService';
import {
    createMessage, generateSessionId, saveMessages,
    loadMessages, saveChatSession, getPreferences,
} from '../services/storageService';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { getTranslation } from '../constants/translations';
import { translateText } from '../services/translateService';
import TranslatedText from '../components/TranslatedText';

const { width } = Dimensions.get('window');

const QUICK_SUGGESTIONS = [
    { text: 'PM Jan Dhan Yojana', icon: 'bank' },
    { text: 'Ayushman Bharat eligibility', icon: 'medical-bag' },
    { text: 'PM Kisan benefits', icon: 'sprout' },
    { text: 'MGNREGA job card', icon: 'account-hard-hat' },
    { text: 'Sukanya Samriddhi details', icon: 'human-female-girl' },
];

// ─── Message Bubble ──────────────────────────────────────────────────────────
const MessageBubble = ({ message, onSchemePress, currentLangCode }) => {
    const anim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.spring(anim, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }).start();
    }, []);

    const isUser = message.isUser;

    const renderText = (text) => {
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <Text key={i} style={styles.boldText}>{part.slice(2, -2)}</Text>;
            }
            return <Text key={i}>{part}</Text>;
        });
    };

    return (
        <Animated.View
            style={[
                styles.messageRow,
                isUser ? styles.messageRowUser : styles.messageRowBot,
                { opacity: anim, transform: [{ scale: anim }] },
            ]}
        >
            {!isUser && (
                <LinearGradient colors={COLORS.gradientPrimary} style={styles.avatar}>
                    <MaterialCommunityIcons name="robot-happy" size={16} color="#FFFFFF" />
                </LinearGradient>
            )}
            <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
                {isUser ? (
                    <Text style={styles.bubbleTextUser}>{message.text}</Text>
                ) : (
                    <Text style={styles.bubbleTextBot}>{renderText(message.text)}</Text>
                )}
                {message.scheme && (
                    <TouchableOpacity
                        style={styles.schemeChip}
                        onPress={() => onSchemePress?.(message.scheme)}
                    >
                        {message.scheme.category && (
                            <View style={[styles.schemeTag, { backgroundColor: message.scheme.color + '20' }]}>
                                <TranslatedText currentLang={currentLangCode} style={[styles.schemeTagText, { color: message.scheme.color }]}>{message.scheme.category.toUpperCase()}</TranslatedText>
                            </View>
                        )}
                        <Text style={styles.schemeChipEmoji}>{message.scheme.icon}</Text>
                        <TranslatedText currentLang={currentLangCode} style={styles.schemeChipText}>
                            {getTranslation(currentLangCode, 'viewDetails')} {message.scheme.translations?.[currentLangCode]?.name || message.scheme.name} {getTranslation(currentLangCode, 'detailsSuffix')}
                        </TranslatedText>
                        <MaterialCommunityIcons name="chevron-right" size={14} color={COLORS.primary} />
                    </TouchableOpacity>
                )}
                {message.relatedSchemes?.length > 0 && (
                    <View style={styles.relatedChips}>
                        <Text style={styles.relatedLabel}>{getTranslation(currentLangCode, 'relatedSchemes')}</Text>
                        {message.relatedSchemes.map((s) => (
                            <TouchableOpacity
                                key={s.id}
                                style={styles.relatedChip}
                                onPress={() => onSchemePress?.(s)}
                            >
                                <TranslatedText currentLang={currentLangCode} style={styles.relatedChipText}>{s.icon} {s.translations?.[currentLangCode]?.name || s.name}</TranslatedText>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
                <Text style={[styles.timestamp, isUser ? styles.timestampUser : styles.timestampBot]}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>
            {isUser && (
                <View style={styles.userAvatarSmall}>
                    <MaterialCommunityIcons name="account" size={16} color={COLORS.primary} />
                </View>
            )}
        </Animated.View>
    );
};

// ─── Typing Indicator ────────────────────────────────────────────────────────
const TypingIndicator = () => {
    const dots = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
    useEffect(() => {
        const anims = dots.map((dot, i) =>
            Animated.loop(
                Animated.sequence([
                    Animated.delay(i * 200),
                    Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
                    Animated.timing(dot, { toValue: 0, duration: 400, useNativeDriver: true }),
                ])
            )
        );
        Animated.parallel(anims).start();
        return () => anims.forEach((a) => a.stop());
    }, []);

    return (
        <View style={styles.messageRow}>
            <LinearGradient colors={COLORS.gradientPrimary} style={styles.avatar}>
                <MaterialCommunityIcons name="robot-happy" size={16} color="#FFFFFF" />
            </LinearGradient>
            <View style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}>
                {dots.map((dot, i) => (
                    <Animated.View
                        key={i}
                        style={[styles.typingDot, { opacity: dot, transform: [{ translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }]}
                    />
                ))}
            </View>
        </View>
    );
};

// ─── Main Chat Screen ────────────────────────────────────────────────────────
const ChatScreen = ({ navigation, route }) => {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [selectedLang, setSelectedLang] = useState('en');
    const [sessionId] = useState(generateSessionId());
    const [showSuggestions, setShowSuggestions] = useState(true);
    const flatListRef = useRef(null);

    const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLang) || SUPPORTED_LANGUAGES.find(l => l.code === 'en');

    useFocusEffect(
        useCallback(() => {
            const loadLang = async () => {
                const prefs = await getPreferences();
                if (prefs?.language) {
                    setSelectedLang(prefs.language);
                }
            };
            loadLang();
        }, [])
    );

    useEffect(() => {
        const setupChat = async () => {
            const prefs = await getPreferences();
            const lang = prefs?.language || 'en';
            setSelectedLang(lang);

            // Welcome message
            const welcome = createMessage(
                getTranslation(lang, 'welcomeMessage'),
                false,
                { type: 'greeting' }
            );
            setMessages([welcome]);

            // Handle initial query from Home screen
            if (route?.params?.initialQuery) {
                setTimeout(() => handleSend(route.params.initialQuery), 500);
            }
        };
        setupChat();
    }, []);

    const handleSend = useCallback(async (text) => {
        const query = (text || inputText).trim();
        if (!query) return;

        setInputText('');
        setShowSuggestions(false);

        const userMsg = createMessage(query, true);
        setMessages((prev) => [...prev, userMsg]);
        setIsTyping(true);

        // Scroll to bottom
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

        // Simulate AI processing delay
        await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));

        // Translate query from selectedLang to English for NLP processing if needed
        let processedQuery = query;
        if (selectedLang !== 'en') {
            processedQuery = await translateText(query, 'en', selectedLang);
        }

        // Call Gemini for dynamic, highly accurate response in native language
        const chatHistoryForGemini = messages.filter(m => !m.type || m.type !== 'greeting').slice(-8);
        const geminiResult = await chatWithGemini(query, selectedLang, chatHistoryForGemini);

        // Detect related schemes to show the UI clickable cards
        const detectedSchemes = findRelevantSchemes(processedQuery);
        const topScheme = detectedSchemes.length > 0 ? detectedSchemes[0] : null;

        const botMsg = createMessage(
            geminiResult.text,
            false,
            {
                type: 'gemini_response',
                scheme: topScheme,
                relatedSchemes: detectedSchemes.slice(1),
                detectedLanguage: selectedLang,
                confidence: 0.9,
            }
        );

        setMessages((prev) => [...prev, botMsg]);
        setIsTyping(false);

        // Save messages
        const allMsgs = [...messages, userMsg, botMsg];
        await saveMessages(sessionId, allMsgs);
        await saveChatSession({
            id: sessionId,
            title: query.substring(0, 40),
            timestamp: new Date().toISOString(),
            messageCount: allMsgs.length,
            language: selectedLang,
        });

        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }, [inputText, messages, selectedLang, sessionId]);

    const handleSchemePress = (scheme) => {
        navigation.navigate('SchemeDetail', { scheme });
    };

    const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLang);

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={0}
        >
            <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

            {/* ─── Header ─────────────────────────────────────────── */}
            <LinearGradient colors={COLORS.gradientHero} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <View style={styles.headerAvatar}>
                        <MaterialCommunityIcons name="robot-happy" size={18} color="#FFFFFF" />
                    </View>
                    <View>
                        <Text style={styles.headerTitle}>{getTranslation(selectedLang, 'aiAssistant')}</Text>
                        <View style={styles.onlineRow}>
                            <View style={styles.onlineDot} />
                            <Text style={styles.headerStatus}>{getTranslation(selectedLang, 'onlineStatus')}</Text>
                        </View>
                    </View>
                </View>
                <TouchableOpacity
                    style={styles.langBtn}
                    onPress={() => navigation.navigate('Language')}
                >
                    <Text style={styles.langBtnText}>{currentLangObj?.flag} {selectedLang.toUpperCase()}</Text>
                </TouchableOpacity>
            </LinearGradient>

            {/* ─── Messages ───────────────────────────────────────── */}
            <FlatList
                style={{ flex: 1 }}
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <MessageBubble message={item} currentLangCode={selectedLang} onSchemePress={handleSchemePress} />
                )}
                contentContainerStyle={styles.messageList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                ListFooterComponent={isTyping ? <TypingIndicator /> : null}
            />

            {/* ─── Quick Suggestions ───────────────────────────────── */}
            {showSuggestions && (
                <View style={styles.suggestionsContainer}>
                    <FlatList
                        horizontal
                        data={QUICK_SUGGESTIONS}
                        keyExtractor={(item) => item.text}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.suggestionsList}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.suggestionChip}
                                onPress={() => handleSend(item.text)}
                                activeOpacity={0.8}
                            >
                                <MaterialCommunityIcons name={item.icon} size={14} color={COLORS.primary} />
                                <TranslatedText currentLang={selectedLang} style={styles.suggestionText}>{item.text}</TranslatedText>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}

            {/* ─── Input Bar ──────────────────────────────────────── */}
            <View style={styles.inputBar}>
                <View style={styles.inputContainer}>
                    <TouchableOpacity style={styles.inputIcon} onPress={() => setShowSuggestions(!showSuggestions)}>
                        <MaterialCommunityIcons name="lightbulb-outline" size={20} color={COLORS.textLight} />
                    </TouchableOpacity>
                    <TextInput
                        style={styles.input}
                        placeholder={`${getTranslation(selectedLang, 'askInLanguage')} ${currentLangObj?.nativeName || 'your language'}...`}
                        placeholderTextColor={COLORS.textLight}
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                        maxLength={500}
                        onSubmitEditing={() => handleSend()}
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, inputText.trim() ? styles.sendButtonActive : {}]}
                        onPress={() => handleSend()}
                        disabled={!inputText.trim()}
                    >
                        <LinearGradient
                            colors={inputText.trim() ? COLORS.gradientPrimary : ['#E2E8F0', '#E2E8F0']}
                            style={styles.sendGrad}
                        >
                            <MaterialCommunityIcons
                                name="send"
                                size={18}
                                color={inputText.trim() ? '#FFFFFF' : COLORS.textLight}
                            />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 48,
        paddingBottom: SPACING.md,
        paddingHorizontal: SPACING.md,
        gap: SPACING.sm,
    },
    backBtn: { padding: 8 },
    headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerAvatar: {
        width: 36, height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center', justifyContent: 'center',
    },
    headerTitle: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
    onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
    onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#00FF88' },
    headerStatus: { color: 'rgba(255,255,255,0.7)', fontSize: 11 },
    langBtn: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: RADIUS.full,
    },
    langBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
    messageList: {
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.md,
        paddingBottom: SPACING.md,
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: SPACING.sm,
        alignItems: 'flex-end',
        gap: 8,
    },
    messageRowUser: { justifyContent: 'flex-end' },
    messageRowBot: { justifyContent: 'flex-start' },
    avatar: {
        width: 32, height: 32, borderRadius: 16,
        alignItems: 'center', justifyContent: 'center',
    },
    userAvatarSmall: {
        width: 32, height: 32, borderRadius: 16,
        backgroundColor: COLORS.primary + '15',
        alignItems: 'center', justifyContent: 'center',
    },
    bubble: {
        maxWidth: width * 0.75,
        borderRadius: RADIUS.lg,
        padding: 12,
        elevation: 2,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    bubbleUser: {
        backgroundColor: COLORS.primary,
        borderBottomRightRadius: 4,
    },
    bubbleBot: {
        backgroundColor: '#FFFFFF',
        borderBottomLeftRadius: 4,
    },
    bubbleTextUser: { color: '#FFFFFF', fontSize: 15, lineHeight: 22 },
    bubbleTextBot: { color: COLORS.text, fontSize: 15, lineHeight: 22 },
    boldText: { fontWeight: '800', color: COLORS.primary },
    timestamp: { fontSize: 10, marginTop: 4 },
    timestampUser: { color: 'rgba(255,255,255,0.6)', textAlign: 'right' },
    timestampBot: { color: COLORS.textLight },
    schemeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary + '12',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: RADIUS.md,
        marginTop: 8,
    },
    schemeChipEmoji: { fontSize: 14 },
    schemeChipText: { flex: 1, color: COLORS.primary, fontWeight: '600', fontSize: 12 },
    relatedChips: { marginTop: 8 },
    relatedLabel: { fontSize: 11, color: COLORS.textLight, marginBottom: 4 },
    relatedChip: {
        backgroundColor: COLORS.surfaceAlt,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: RADIUS.sm,
        marginBottom: 4,
    },
    relatedChipText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
    typingBubble: { paddingVertical: 16, paddingHorizontal: 20, flexDirection: 'row', gap: 6, alignItems: 'center' },
    typingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.primary },
    suggestionsContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    suggestionsList: { paddingHorizontal: SPACING.md, gap: 8 },
    suggestionChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.primary + '10',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: RADIUS.full,
        borderWidth: 1,
        borderColor: COLORS.primary + '20',
    },
    suggestionText: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
    inputBar: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        paddingBottom: Platform.OS === 'ios' ? 30 : SPACING.sm,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 8,
        backgroundColor: COLORS.surfaceAlt,
        borderRadius: RADIUS.xl,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingVertical: 6,
        paddingHorizontal: 6,
    },
    inputIcon: { padding: 8 },
    input: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
        maxHeight: 100,
        paddingVertical: 6,
        paddingHorizontal: 4,
    },
    sendButton: { alignSelf: 'flex-end' },
    sendGrad: {
        width: 40, height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default ChatScreen;
