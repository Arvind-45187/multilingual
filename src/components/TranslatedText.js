import React, { useState, useEffect } from 'react';
import { Text } from 'react-native';
import { translateText } from '../services/translateService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TranslatedText = ({ children, currentLang, style, ...props }) => {
    const [translated, setTranslated] = useState(children);

    useEffect(() => {
        let isMounted = true;
        
        const translate = async () => {
            // Support both single string and array of strings (common in JSX children)
            let textToTranslate = children;
            if (Array.isArray(children)) {
                textToTranslate = children.join('');
            }

            if (!textToTranslate || typeof textToTranslate !== 'string' || currentLang === 'en') {
                if (isMounted) setTranslated(children);
                return;
            }
            
            // Generate a safe cache key
            const cacheKey = `@trans_${currentLang}_${textToTranslate.substring(0, 100)}`;
            
            try {
                const cached = await AsyncStorage.getItem(cacheKey);
                if (cached) {
                    if (isMounted) setTranslated(cached);
                    return;
                }
                
                // Fetch translation dynamically
                const res = await translateText(textToTranslate, currentLang, 'en');
                if (res && res !== textToTranslate) {
                    await AsyncStorage.setItem(cacheKey, res);
                    if (isMounted) setTranslated(res);
                }
            } catch (error) {
                console.log("Translation Error", error);
                if (isMounted) setTranslated(children);
            }
        };
        
        translate();
        
        return () => { isMounted = false; };
    }, [children, currentLang]);

    return <Text style={style} {...props}>{translated}</Text>;
};

export default TranslatedText;
