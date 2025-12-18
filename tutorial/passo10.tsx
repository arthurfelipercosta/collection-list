asso 10: Componente CarListItem
Adapte o TitleListItem.tsx:

// src/components/CarListItem.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { AntDesign } from '@expo/vector-icons';

import { Car } from '@/types';
import { colors } from '@/styles/colors';
import { useTheme } from '@/context/ThemeContext';

interface CarListItemProps {
    item: Car;
    onDelete: (id: string) => void;
    onShortPress: () => void;
    onLongPress: () => void;
    onNavigate: (id: string) => void;
}

const CarListItem: React.FC<CarListItemProps> = ({ item, onDelete, onShortPress, onLongPress, onNavigate }) => {
    const { theme } = useTheme();
    const themeColors = colors[theme];
    const styles = createStyles(theme, themeColors);

    const getConditionColor = () => {
        switch (item.condition) {
            case 'mint': return themeColors.ongoing; // Verde
            case 'excellent': return '#4CAF50'; // Verde claro
            case 'good': return themeColors.warning; // Amarelo
            case 'fair': return '#FF9800'; // Laranja
            case 'poor': return themeColors.danger; // Vermelho
            default: return themeColors.border;
        }
    };

    return (
        <View style={[styles.carItem, { borderLeftColor: getConditionColor(), borderLeftWidth: 4 }]}>
            {item.thumbnailUri ? (
                <Image source={{ uri: item.thumbnailUri }} style={styles.thumbnail} />
            ) : (
                <View style={styles.thumbnailPlaceholder} />
            )}
            
            <TouchableOpacity
                onPress={onShortPress}
                onLongPress={onLongPress}
                style={styles.carTextContainer}
            >
                <Text style={styles.carName} numberOfLines={1} ellipsizeMode="tail">
                    {item.name}
                </Text>
                <Text style={styles.carDetails} numberOfLines={1}>
                    {item.brand} {item.model} • {item.year} • {item.scale}
                </Text>
                {item.purchasePrice && (
                    <Text style={styles.carPrice}>
                        R$ {item.purchasePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => onNavigate(item.id)} style={styles.viewButton}>
                <AntDesign name="right" size={20} color={themeColors.icon} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteButton}>
                <AntDesign name="delete" size={20} color={themeColors.icon} />
            </TouchableOpacity>
        </View>
    );
};

const createStyles = (theme: 'light' | 'dark', themeColors: typeof colors.light) =>
    StyleSheet.create({
        carItem: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColors.card,
            padding: 15,
            marginVertical: 5,
            marginHorizontal: 10,
            borderRadius: 8,
            ...(theme === 'light'
                ? {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.2,
                    shadowRadius: 1.41,
                    elevation: 2,
                }
                : {
                    borderWidth: 1,
                    borderColor: themeColors.border,
                }),
        },
        carTextContainer: {
            flex: 1,
            marginRight: 10,
        },
        carName: {
            fontSize: 18,
            fontWeight: 'bold',
            color: themeColors.text,
        },
        carDetails: {
            fontSize: 14,
            color: themeColors.textSecondary,
            marginTop: 2,
        },
        carPrice: {
            fontSize: 16,
            color: themeColors.primary,
            fontWeight: '600',
            marginTop: 2,
        },
        viewButton: {
            padding: 5,
            marginRight: 10,
        },
        deleteButton: {
            padding: 5,
        },
        thumbnail: {
            width: 50,
            height: 40,
            borderRadius: 4,
            marginRight: 15,
            backgroundColor: themeColors.border,
        },
        thumbnailPlaceholder: {
            width: 50,
            height: 40,
            marginRight: 15,
        },
    });

export default CarListItem;