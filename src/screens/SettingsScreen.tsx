import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/../App'; // Ajuste o caminho conforme necessário
import { useTheme } from '@/context/ThemeContext';
import { colors } from '@/styles/colors';
import { useAuth } from '@/context/AuthContext'; // Se você tiver um contexto de autenticação

type SettingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

const SettingsScreen = () => {
    const { theme, toggleTheme } = useTheme();
    const themeColors = colors[theme];
    const navigation = useNavigation<SettingsScreenNavigationProp>();
    const { logout } = useAuth(); // Assumindo que você tem uma função de logout

    const handleLogout = async () => {
        // Implementar lógica de logout aqui
        await logout(); // Chame a função de logout do seu AuthContext
        navigation.navigate('Login'); // Redireciona para a tela de login
    };

    return (
        <View style={[styles.container, { backgroundColor: themeColors.background }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Geral</Text>

            <View style={[styles.optionRow, { borderBottomColor: themeColors.border }]}>
                <Text style={[styles.optionText, { color: themeColors.text }]}>Tema Escuro</Text>
                <Switch
                    trackColor={{ false: themeColors.textSecondary, true: themeColors.primary }}
                    thumbColor={theme === 'dark' ? themeColors.primary : themeColors.card}
                    ios_backgroundColor={themeColors.textSecondary}
                    onValueChange={toggleTheme}
                    value={theme === 'dark'}
                />
            </View>

            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Conta</Text>

            <TouchableOpacity
                style={[styles.optionRow, { borderBottomColor: themeColors.border }]}
                onPress={() => navigation.navigate('Profile')}
            >
                <Text style={[styles.optionText, { color: themeColors.text }]}>Editar Perfil</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.optionRow, { borderBottomColor: themeColors.border }]}
                onPress={() => navigation.navigate('ChangePassword')}
            >
                <Text style={[styles.optionText, { color: themeColors.text }]}>Trocar Senha</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.optionRow, { borderBottomColor: themeColors.border }]}
                onPress={handleLogout}
            >
                <Text style={[styles.optionText, { color: themeColors.danger }]}>Sair</Text>
            </TouchableOpacity>

            {/* Adicione mais opções de configuração aqui */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
    },
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
    },
    optionText: {
        fontSize: 16,
    },
});

export default SettingsScreen;