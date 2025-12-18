// src/screens/StatisticsScreen.tsx

// import de pacotes
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

// import de arquivos
import { useTheme } from '@/context/ThemeContext';
import { colors } from '@/styles/colors';
import { getCars } from '@/services/storageServices';
import { Car } from '@/types';

const StatisticsScreen: React.FC = () => {
    const { theme } = useTheme();
    const themeColors = colors[theme];
    const styles = createStyles(theme, themeColors);
    
    const [cars, setCars] = useState<Car[]>([]);

    useEffect(() => {
        loadStatistics();
    }, []);

    const loadStatistics = async () => {
        const carsData = await getCars();
        setCars(carsData);
    };

    const totalCars = cars.length;
    const totalValue = cars.reduce((sum, car) => sum + (car.currentValue || 0), 0);
    const totalPurchaseValue = cars.reduce((sum, car) => sum + (car.purchasePrice || 0), 0);
    const profit = totalValue - totalPurchaseValue;

    const conditionStats = cars.reduce((acc, car) => {
        acc[car.condition] = (acc[car.condition] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const scaleStats = cars.reduce((acc, car) => {
        acc[car.scale] = (acc[car.scale] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const brandStats = cars.reduce((acc, car) => {
        acc[car.brand] = (acc[car.brand] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Visão Geral</Text>
                
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Total de Carros</Text>
                    <Text style={styles.statValue}>{totalCars}</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Valor Total Atual</Text>
                    <Text style={styles.statValue}>
                        R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Valor Investido</Text>
                    <Text style={styles.statValue}>
                        R$ {totalPurchaseValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </Text>
                </View>

                <View style={[styles.statCard, { backgroundColor: profit >= 0 ? themeColors.ongoing : themeColors.danger }]}>
                    <Text style={[styles.statLabel, { color: 'white' }]}>Lucro/Prejuízo</Text>
                    <Text style={[styles.statValue, { color: 'white' }]}>
                        R$ {profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Por Estado de Conservação</Text>
                {Object.entries(conditionStats).map(([condition, count]) => (
                    <View key={condition} style={styles.statRow}>
                        <Text style={styles.statLabel}>
                            {condition === 'mint' ? 'Novo' :
                             condition === 'excellent' ? 'Excelente' :
                             condition === 'good' ? 'Bom' :
                             condition === 'fair' ? 'Regular' : 'Ruim'}
                        </Text>
                        <Text style={styles.statValue}>{count}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Por Escala</Text>
                {Object.entries(scaleStats)
                    .sort(([a], [b]) => a.localeCompare(b))
                    .map(([scale, count]) => (
                    <View key={scale} style={styles.statRow}>
                        <Text style={styles.statLabel}>{scale}</Text>
                        <Text style={styles.statValue}>{count}</Text>
                    </View>
                ))}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Top Marcas</Text>
                {Object.entries(brandStats)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 10)
                    .map(([brand, count]) => (
                    <View key={brand} style={styles.statRow}>
                        <Text style={styles.statLabel}>{brand}</Text>
                        <Text style={styles.statValue}>{count}</Text>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
};

const createStyles = (theme: 'light' | 'dark', themeColors: typeof colors.light) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: themeColors.background,
        },
        section: {
            margin: 16,
            backgroundColor: themeColors.card,
            borderRadius: 12,
            padding: 16,
            ...(theme === 'light' ? {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 3.84,
                elevation: 5,
            } : {
                borderWidth: 1,
                borderColor: themeColors.border,
            }),
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            color: themeColors.text,
            marginBottom: 16,
        },
        statCard: {
            backgroundColor: themeColors.background,
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: themeColors.border,
        },
        statRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 8,
            borderBottomWidth: 1,
            borderBottomColor: themeColors.border,
        },
        statLabel: {
            fontSize: 16,
            color: themeColors.text,
            flex: 1,
        },
        statValue: {
            fontSize: 16,
            fontWeight: 'bold',
            color: themeColors.primary,
        },
    });

export default StatisticsScreen;