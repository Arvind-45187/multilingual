import React, { useState, useRef } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Dimensions,
    FlatList, Image, StatusBar, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/colors';
import { savePreferences } from '../services/storageService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        icon: 'translate',
        gradient: ['#1A3C7E', '#2E5FBF'],
        title: 'Your Language,\nYour Right',
        subtitle: 'Get government scheme information in all 22 scheduled Indian languages. Hindi, Tamil, Telugu, Bengali, and more!',
        badge: '22+ Languages',
        badgeIcon: 'earth',
    },
    {
        id: '2',
        icon: 'robot-happy',
        gradient: ['#FF6B35', '#FF8C5A'],
        title: 'AI-Powered\nAssistant',
        subtitle: 'Ask questions naturally. Our smart chatbot understands your queries and provides accurate answers instantly.',
        badge: 'NLP Powered',
        badgeIcon: 'brain',
    },
    {
        id: '3',
        icon: 'shield-check',
        gradient: ['#00C6AE', '#27AE60'],
        title: '100+ Government\nSchemes',
        subtitle: 'Access information on PM Jan Dhan, Ayushman Bharat, PM Kisan, MGNREGA and many more schemes.',
        badge: 'Official Data',
        badgeIcon: 'check-decagram',
    },
    {
        id: '4',
        icon: 'bell-ring',
        gradient: ['#9B59B6', '#6C3483'],
        title: 'Stay Informed,\nStay Empowered',
        subtitle: 'Never miss out on benefits you deserve. Check eligibility, apply online, and track your applications.',
        badge: 'For Every Citizen',
        badgeIcon: 'account-group',
    },
];

const OnboardingScreen = ({ navigation }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);
    const fadeAnim = useRef(new Animated.Value(1)).current;

    const goToNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            const next = currentIndex + 1;
            flatListRef.current?.scrollToIndex({ index: next, animated: true });
            setCurrentIndex(next);
        } else {
            handleGetStarted();
        }
    };

    const handleGetStarted = async () => {
        await savePreferences({ onboarded: true });
        await AsyncStorage.setItem('@onboarded', 'true');
        navigation.replace('Main');
    };

    const renderSlide = ({ item }) => (
        <View style={styles.slide}>
            <LinearGradient colors={item.gradient} style={styles.slideGradient}>
                {/* Badge */}
                <View style={styles.badge}>
                    <MaterialCommunityIcons name={item.badgeIcon} size={14} color="#FFFFFF" />
                    <Text style={styles.badgeText}>{item.badge}</Text>
                </View>

                {/* Main Icon */}
                <View style={styles.iconContainer}>
                    <MaterialCommunityIcons name={item.icon} size={100} color="rgba(255,255,255,0.95)" />
                </View>

                {/* Content */}
                <View style={styles.slideContent}>
                    <Text style={styles.slideTitle}>{item.title}</Text>
                    <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
                </View>
            </LinearGradient>
        </View>
    );

    const slide = SLIDES[currentIndex];

    const handleScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        if (roundIndex !== currentIndex) {
            setCurrentIndex(roundIndex);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScroll}
                getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            />

            {/* Bottom Controls */}
            <View style={styles.controls}>
                {/* Dots */}
                <View style={styles.dots}>
                    {SLIDES.map((_, i) => (
                        <View
                            key={i}
                            style={[
                                styles.dot,
                                i === currentIndex ? styles.dotActive : styles.dotInactive,
                            ]}
                        />
                    ))}
                </View>

                {/* Next / Get Started Button */}
                <TouchableOpacity onPress={goToNext} activeOpacity={0.85}>
                    <LinearGradient
                        colors={slide.gradient}
                        style={styles.nextButton}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Text style={styles.nextButtonText}>
                            {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
                        </Text>
                        <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
                    </LinearGradient>
                </TouchableOpacity>

                {/* Skip */}
                {currentIndex < SLIDES.length - 1 && (
                    <TouchableOpacity onPress={handleGetStarted} style={styles.skipBtn}>
                        <Text style={styles.skipText}>Skip for now</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    slide: { width, height },
    slideGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 220,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: RADIUS.full,
        marginBottom: SPACING.xl,
        gap: 6,
    },
    badgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
    iconContainer: {
        width: 160,
        height: 160,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 999,
        marginBottom: SPACING.xl,
    },
    slideContent: { paddingHorizontal: SPACING.xl, alignItems: 'center' },
    slideTitle: {
        fontSize: 32,
        fontWeight: '800',
        color: '#FFFFFF',
        textAlign: 'center',
        lineHeight: 40,
        marginBottom: SPACING.md,
    },
    slideSubtitle: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.85)',
        textAlign: 'center',
        lineHeight: 24,
    },
    controls: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingTop: SPACING.lg,
        paddingHorizontal: SPACING.xl,
        paddingBottom: 44,
        alignItems: 'center',
        elevation: 20,
        zIndex: 999,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
    },
    dots: { flexDirection: 'row', gap: 8, marginBottom: SPACING.lg },
    dot: { height: 8, borderRadius: 4, transition: 'width 0.3s' },
    dotActive: { width: 24, backgroundColor: COLORS.primary },
    dotInactive: { width: 8, backgroundColor: COLORS.border },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.xxl,
        paddingVertical: SPACING.md,
        borderRadius: RADIUS.full,
        gap: 8,
        width: width - SPACING.xl * 2,
        justifyContent: 'center',
    },
    nextButtonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
    skipBtn: { marginTop: SPACING.md },
    skipText: { color: COLORS.textLight, fontSize: 14, fontWeight: '500' },
});

export default OnboardingScreen;
