import AsyncStorage from '@react-native-async-storage/async-storage';

const MESSAGES_KEY = '@chat_messages';
const HISTORY_KEY = '@chat_history';
const USER_PREF_KEY = '@user_preferences';

// ─── Chat Storage ────────────────────────────────────────────────────────────
export const saveMessages = async (sessionId, messages) => {
    try {
        const key = `${MESSAGES_KEY}_${sessionId}`;
        await AsyncStorage.setItem(key, JSON.stringify(messages));
    } catch (e) {
        console.error('saveMessages error:', e);
    }
};

export const loadMessages = async (sessionId) => {
    try {
        const key = `${MESSAGES_KEY}_${sessionId}`;
        const data = await AsyncStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

export const clearMessages = async (sessionId) => {
    try {
        await AsyncStorage.removeItem(`${MESSAGES_KEY}_${sessionId}`);
    } catch (e) {
        console.error('clearMessages error:', e);
    }
};

// ─── Chat History Sessions ───────────────────────────────────────────────────
export const saveChatSession = async (session) => {
    try {
        const existing = await getChatHistory();
        const updated = [session, ...existing.filter((s) => s.id !== session.id)].slice(0, 20);
        await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
        console.error('saveChatSession error:', e);
    }
};

export const getChatHistory = async () => {
    try {
        const data = await AsyncStorage.getItem(HISTORY_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

export const deleteChatSession = async (sessionId) => {
    try {
        const existing = await getChatHistory();
        const updated = existing.filter((s) => s.id !== sessionId);
        await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        await clearMessages(sessionId);
    } catch (e) {
        console.error('deleteChatSession error:', e);
    }
};

// ─── User Preferences ────────────────────────────────────────────────────────
export const savePreferences = async (prefs) => {
    try {
        const existing = await getPreferences();
        await AsyncStorage.setItem(USER_PREF_KEY, JSON.stringify({ ...existing, ...prefs }));
    } catch (e) {
        console.error('savePreferences error:', e);
    }
};

export const getPreferences = async () => {
    try {
        const data = await AsyncStorage.getItem(USER_PREF_KEY);
        return data ? JSON.parse(data) : { language: 'en', theme: 'light', fontSize: 'medium', notifications: true };
    } catch {
        return { language: 'en', theme: 'light', fontSize: 'medium', notifications: true };
    }
};

// ─── Generate Session ID ─────────────────────────────────────────────────────
export const generateSessionId = () =>
    `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// ─── Format Message Object ───────────────────────────────────────────────────
export const createMessage = (text, isUser = true, extras = {}) => ({
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    text,
    isUser,
    timestamp: new Date().toISOString(),
    ...extras,
});
