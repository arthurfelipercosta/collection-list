Passo 12: Componente CarImageInput
Adapte o CoverImageInput.tsx:

// src/components/CarImageInput.tsx

import React from 'react';
import { View, TouchableOpacity, Image, Text, StyleSheet } from 'react-native';
import { AntDesign } from '@expo/vector-icons';

import { colors } from '@/styles/colors';
import { useTheme } from '@/context/ThemeContext';

interface CarImageInputProps {
    imageUri: string | null;
    onPress: () => void;
}

const CarImageInput: React.FC<CarImageInputProps> = ({ imageUri, onPress }) => {
    const { theme } = useTheme();
    const themeColors = colors[theme];
    const styles = createStyles(theme, themeColors);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Foto do Carro:</Text>
            <TouchableOpacity style={styles.imageContainer} onPress={onPress}>
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.image} />
                ) : (
                    <View style={styles.placeholder}>
                        <AntDesign name="camera" size={40} color={themeColors.textSecondary} />
                        <Text style={styles.placeholderText}>Toque para adicionar foto</Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (theme: 'light' | 'dark', themeColors: typeof colors.light) =>
    StyleSheet.create({
        container: {
            marginBottom: 20,
        },
        label: {
            fontSize: 16,
            marginBottom: 10,
            fontWeight: 'bold',
            color: themeColors.text,
        },
        imageContainer: {
            width: '100%',
            height: 200,
            borderWidth: 2,
            borderColor: themeColors.border,
            borderStyle: 'dashed',
            borderRadius: 10,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: themeColors.card,
        },
        image: {
            width: '100%',
            height: '100%',
            borderRadius: 8,
        },
        placeholder: {
            alignItems: 'center',
        },
        placeholderText: {
            marginTop: 10,
            color: themeColors.textSecondary,
            fontSize: 16,
        },
    });

export default CarImageInput;