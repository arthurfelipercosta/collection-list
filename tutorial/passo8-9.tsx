Passo 8: Serviço de Upload de Imagens
Copie o imageUploadService.ts do seu app anterior.
Passo 9: Tela de Lista (CarListScreen)
Adapte o TitleListScreen.tsx:

// src/screens/CarListScreen.tsx

import React, { useState, useCallback, useMemo, useLayoutEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Modal } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AntDesign, FontAwesome6, Entypo } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

import { RootStackParamList } from 'App';
import { getCars, updateCar, deleteCar, saveCars, TapAction, UserSettings, getSettings } from '@/services/storageServices';
import { Car } from '@/types';
import { useTheme } from '@/context/ThemeContext';
import { colors } from '@/styles/colors';
import ConfirmationModal from '../components/ConfirmationModal';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import CarListItem from '@/components/CarListItem';
import { ProfileButton } from '@/components/ProfileButton';

type CarListScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CarList'>;

const CarListScreen: React.FC = () => {
    const { theme } = useTheme();
    const themeColors = colors[theme];
    const styles = createStyles(theme, themeColors);
    const navigation = useNavigation<CarListScreenNavigationProp>();
    const [cars, setCars] = useState<Car[]>([]);
    const [loading, setLoading] = useState(true);
    const [menu, setMenu] = useState(false);
    const [settings, setSettings] = useState<UserSettings | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState<'alpha-asc' | 'alpha-desc' | 'brand' | 'year'>('alpha-asc');

    const [carToDeleteId, setCarToDeleteId] = useState<string | null>(null);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

    const loadData = async () => {
        setLoading(true);
        const [storedCars, userSettings] = await Promise.all([
            getCars(),
            getSettings()
        ]);
        setCars(storedCars);
        setSettings(userSettings);
        setLoading(false);
    };

    useLayoutEffect(() => {
        navigation.setOptions({
            title: ` Minha Coleção (${cars.length})`,
            headerRight: () => (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <ProfileButton />
                    <ThemeToggleButton />
                    <TouchableOpacity onPress={() => setMenu(true)} style={{ marginLeft: 15 }}>
                        <Entypo name="dots-three-vertical" size={24} color={themeColors.icon} />
                    </TouchableOpacity>
                </View>
            ),
        });
    }, [navigation, themeColors, cars.length]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const displayedCars = useMemo(() => {
        const filteredCars = cars.filter(car => 
            car.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            car.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
            car.model.toLowerCase().includes(searchQuery.toLowerCase())
        );

        switch (sortOrder) {
            case 'alpha-asc':
                return filteredCars.sort((a, b) => a.name.localeCompare(b.name));
            case 'alpha-desc':
                return filteredCars.sort((a, b) => b.name.localeCompare(a.name));
            case 'brand':
                return filteredCars.sort((a, b) => a.brand.localeCompare(b.brand));
            case 'year':
                return filteredCars.sort((a, b) => (b.year || 0) - (a.year || 0));
            default:
                return filteredCars;
        }
    }, [cars, searchQuery, sortOrder]);

    const getSortButtonText = () => {
        if (sortOrder === 'alpha-asc') return 'A-Z';
        if (sortOrder === 'alpha-desc') return 'Z-A';
        if (sortOrder === 'brand') return 'MARCA';
        return 'ANO';
    }

    const handleSortChange = () => {
        if (sortOrder === 'alpha-asc') {
            setSortOrder('alpha-desc');
        } else if (sortOrder === 'alpha-desc') {
            setSortOrder('brand');
        } else if (sortOrder === 'brand') {
            setSortOrder('year');
        } else { 
            setSortOrder('alpha-asc'); 
        }
    };

    const confirmDelete = async () => {
        if (carToDeleteId) {
            await deleteCar(carToDeleteId);
            await loadData();
            Toast.show({
                type: 'success',
                text1: 'Carro Deletado!',
                text2: 'O carro foi removido da coleção.',
            });
            setCarToDeleteId(null);
        }
        setIsDeleteModalVisible(false);
    };

    const cancelDelete = () => {
        setIsDeleteModalVisible(false);
        setCarToDeleteId(null);
    };

    const handleDeletePress = (id: string) => {
        setCarToDeleteId(id);
        setIsDeleteModalVisible(true);
    };

    const performTapAction = async (action: TapAction, item: Car) => {
        switch (action) {
            case 'edit':
                navigation.navigate('CarDetail', { id: item.id });
                break;
            case 'view_details':
                navigation.navigate('CarDetail', { id: item.id });
                break;
        }
    };

    const renderCarItem = ({ item }: { item: Car }) => (
        <CarListItem
            item={item}
            onDelete={handleDeletePress}
            onShortPress={() => settings && performTapAction(settings.shortTapAction, item)}
            onLongPress={() => settings && performTapAction(settings.longPressAction, item)}
            onNavigate={(id) => navigation.navigate('CarDetail', { id })}
        />
    );

    if (loading) {
        return (
            <View style={[styles.centered, { backgroundColor: themeColors.background }]}>
                <Text style={{ color: themeColors.text }}>Carregando coleção...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.controlsContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Pesquisar Carros..."
                    placeholderTextColor={themeColors.text}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <TouchableOpacity style={styles.sortButton} onPress={handleSortChange}>
                    <Text style={styles.sortButtonText}>{getSortButtonText()}</Text>
                </TouchableOpacity>
            </View>
            
            {displayedCars.length === 0 ? (
                <View style={styles.centered}>
                    <Text style={{ color: themeColors.text }}>
                        {searchQuery ? 'Nenhum carro encontrado.' : 'Nenhum carro na coleção ainda.'}
                    </Text>
                    {!searchQuery && <Text style={{ color: themeColors.text }}>
                        Toque no '+' para adicionar um novo carro.
                    </Text>}
                </View>
            ) : (
                <FlatList
                    data={displayedCars}
                    keyExtractor={(item) => item.id}
                    renderItem={renderCarItem}
                    contentContainerStyle={styles.listContent}
                />
            )}

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('CarDetail', undefined)}
            >
                <AntDesign name="plus" size={24} color="white" />
            </TouchableOpacity>

            <Modal
                transparent
                visible={menu}
                onRequestClose={() => setMenu(false)}
                animationType='fade'
            >
                <TouchableOpacity style={styles.modalOverlay} onPress={() => setMenu(false)}>
                    <View style={styles.menuContainer}>
                        <TouchableOpacity style={styles.menuItem} onPress={() => { setMenu(false); navigation.navigate('Statistics'); }}>
                            <Entypo name='area-graph' size={22} color={themeColors.text} />
                            <Text style={styles.menuItemText}>Estatísticas</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.menuItem} onPress={() => { setMenu(false); navigation.navigate('Settings'); }}>
                            <FontAwesome6 name='gear' size={22} color={themeColors.text} />
                            <Text style={styles.menuItemText}>Configurações</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            <ConfirmationModal
                isVisible={isDeleteModalVisible}
                title="Confirmar Exclusão"
                message="Tem certeza que deseja excluir este carro da coleção?"
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
                confirmButtonText="Deletar"
                cancelButtonText="Cancelar"
            />
        </View>
    );
};

const createStyles = (theme: 'light' | 'dark', themeColors: typeof colors.light) =>
    StyleSheet.create({
        // Copie todos os estilos do TitleListScreen, mantendo os mesmos nomes
        container: {
            flex: 1,
            backgroundColor: themeColors.background,
        },
        centered: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: themeColors.background,
        },
        listContent: {
            paddingBottom: 80,
        },
        controlsContainer: {
            flexDirection: 'row',
            paddingHorizontal: 10,
            paddingTop: 10,
            alignItems: 'center',
        },
        fab: {
            position: 'absolute',
            width: 60,
            height: 60,
            alignItems: 'center',
            justifyContent: 'center',
            right: 30,
            bottom: 50,
            backgroundColor: themeColors.primary,
            borderRadius: 30,
            elevation: 4,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
        },
        searchInput: {
            flex: 1,
            height: 40,
            backgroundColor: themeColors.card,
            color: themeColors.text,
            borderRadius: 8,
            paddingHorizontal: 10,
            borderWidth: 1,
            borderColor: themeColors.border,
            marginRight: 10,
        },
        sortButton: {
            paddingVertical: 10,
            paddingHorizontal: 12,
            backgroundColor: themeColors.primary,
            borderRadius: 8,
            justifyContent: 'center',
            alignItems: 'center',
        },
        sortButtonText: {
            color: 'white',
            fontWeight: 'bold',
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'flex-start',
            alignItems: 'flex-end',
            paddingTop: 50,
            paddingRight: 10,
        },
        menuContainer: {
            alignItems: 'center',
            backgroundColor: themeColors.card,
            borderRadius: 8,
            padding: 10,
            width: 220,
            elevation: 5,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
        },
        menuItem: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
        },
        menuItemText: {
            color: themeColors.text,
            fontSize: 16,
            marginLeft: 15,
            width: 120
        },
    });

export default CarListScreen;