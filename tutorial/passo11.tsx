Passo 11: Tela de Detalhes (CarDetailScreen)
Esta será a tela mais complexa, adaptada do TitleDetailScreen.tsx:

// src/screens/CarDetailScreen.tsx

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Picker
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AntDesign } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import * as ImagePicker from 'expo-image-picker';

import { RootStackParamList } from 'App';
import { addCar, updateCar, getCars } from '@/services/storageServices';
import { Car } from '@/types';
import { useTheme } from '@/context/ThemeContext';
import { colors } from '@/styles/colors';
import { uploadImageToFirebase } from '@/services/imageUploadService';
import CarImageInput from '@/components/CarImageInput';

type CarDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'CarDetail'>;

const CarDetailScreen: React.FC = () => {
    const { theme } = useTheme();
    const themeColors = colors[theme];
    const styles = createStyles(theme, themeColors);

    const navigation = useNavigation<CarDetailScreenProps['navigation']>();
    const route = useRoute<CarDetailScreenProps['route']>();
    const { id } = route.params || {};

    const [car, setCar] = useState<Car | null>(null);
    const [carName, setCarName] = useState('');
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState('');
    const [year, setYear] = useState('');
    const [scale, setScale] = useState('');
    const [condition, setCondition] = useState<Car['condition']>('good');
    const [purchasePrice, setPurchasePrice] = useState('');
    const [currentValue, setCurrentValue] = useState('');
    const [purchaseDate, setPurchaseDate] = useState('');
    const [notes, setNotes] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const [carImageUri, setCarImageUri] = useState<string | null>(null);

    useEffect(() => {
        if (id) {
            setIsEditing(true);
            const loadCarToEdit = async () => {
                const cars = await getCars();
                const carToEdit = cars.find((c) => c.id === id);
                if (carToEdit) {
                    const updatedCar = { ...carToEdit, lastUpdate: new Date().toISOString() };
                    await updateCar(updatedCar);

                    setCar(updatedCar);
                    setCarName(updatedCar.name);
                    setBrand(updatedCar.brand);
                    setModel(updatedCar.model);
                    setYear(updatedCar.year?.toString() || '');
                    setScale(updatedCar.scale);
                    setCondition(updatedCar.condition);
                    setPurchasePrice(updatedCar.purchasePrice?.toString() || '');
                    setCurrentValue(updatedCar.currentValue?.toString() || '');
                    setPurchaseDate(updatedCar.purchaseDate || '');
                    setNotes(updatedCar.notes || '');
                    setCarImageUri(updatedCar.imageUri || null);
                }
            };
            loadCarToEdit();
        } else {
            setIsEditing(false);
            setCar(null);
            setCarName('');
            setBrand('');
            setModel('');
            setYear('');
            setScale('');
            setCondition('good');
            setPurchasePrice('');
            setCurrentValue('');
            setPurchaseDate('');
            setNotes('');
            setCarImageUri(null);
        }
    }, [id]);

    const handlePickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Toast.show({
                type: 'error',
                text1: 'Permissão Necessária',
                text2: 'Precisamos de permissão para acessar sua galeria de fotos.',
            });
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setCarImageUri(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!carName.trim() || !brand.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Erro',
                text2: 'Nome do carro e marca são obrigatórios.',
            });
            return;
        }

        const yearNumber = year ? parseInt(year) : undefined;
        const purchasePriceNumber = purchasePrice ? parseFloat(purchasePrice.replace(',', '.')) : undefined;
        const currentValueNumber = currentValue ? parseFloat(currentValue.replace(',', '.')) : undefined;

        if (year && (isNaN(yearNumber!) || yearNumber! < 1900 || yearNumber! > new Date().getFullYear() + 1)) {
            Toast.show({
                type: 'error',
                text1: 'Erro',
                text2: 'Ano inválido.',
            });
            return;
        }

        let uploadUrl = carImageUri;

        if (carImageUri && carImageUri.startsWith('file://')) {
            const fileName = `carro-${isEditing && id ? id : Date.now()}.jpg`;
            try {
                uploadUrl = await uploadImageToFirebase(carImageUri, fileName);
            } catch (e) {
                Toast.show({
                    type: 'error',
                    text1: 'Erro ao enviar imagem',
                    text2: 'Falha ao subir a imagem para o servidor.',
                });
                return;
            }
        }

        const carData: Car = {
            id: isEditing && car?.id ? car.id : '',
            name: carName,
            brand: brand,
            model: model,
            year: yearNumber,
            scale: scale,
            condition: condition,
            purchasePrice: purchasePriceNumber,
            currentValue: currentValueNumber,
            purchaseDate: purchaseDate || undefined,
            notes: notes.trim() || undefined,
            imageUri: uploadUrl || undefined,
            thumbnailUri: uploadUrl || undefined,
            lastUpdate: new Date().toISOString(),
        };

        if (isEditing && id) {
            carData.id = id;
            await updateCar(carData);
            Toast.show({
                type: 'success',
                text1: 'Sucesso',
                text2: 'Carro atualizado!',
            });
        } else {
            await addCar(carData);
            Toast.show({
                type: 'success',
                text1: 'Sucesso',
                text2: 'Carro adicionado à coleção!',
            });
        }
        navigation.goBack();
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.formWrapper}
                scrollEnabled={true}
                keyboardShouldPersistTaps='handled'
            >
                <View style={styles.form}>
                    <CarImageInput imageUri={carImageUri} onPress={handlePickImage} />

                    <Text style={styles.label}>Nome do Carro:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Ferrari 488 Spider"
                        placeholderTextColor={themeColors.textSecondary}
                        value={carName}
                        onChangeText={setCarName}
                    />

                    <Text style={styles.label}>Marca:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: Ferrari"
                        placeholderTextColor={themeColors.textSecondary}
                        value={brand}
                        onChangeText={setBrand}
                    />

                    <Text style={styles.label}>Modelo:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ex: 488 Spider"
                        placeholderTextColor={themeColors.textSecondary}
                        value={model}
                        onChangeText={setModel}
                    />

                    <View style={styles.row}>
                        <View style={styles.halfInput}>
                            <Text style={styles.label}>Ano:</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="2020"
                                placeholderTextColor={themeColors.textSecondary}
                                keyboardType="number-pad"
                                value={year}
                                onChangeText={setYear}
                            />
                        </View>
                        <View style={styles.halfInput}>
                            <Text style={styles.label}>Escala:</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="1:18"
                                placeholderTextColor={themeColors.textSecondary}
                                value={scale}
                                onChangeText={setScale}
                            />
                        </View>
                    </View>

                    <Text style={styles.label}>Estado de Conservação:</Text>
                    <View style={styles.pickerContainer}>
                        <Picker
                            selectedValue={condition}
                            onValueChange={(itemValue) => setCondition(itemValue)}
                            style={styles.picker}
                        >
                            <Picker.Item label="Novo (Mint)" value="mint" />
                            <Picker.Item label="Excelente" value="excellent" />
                            <Picker.Item label="Bom" value="good" />
                            <Picker.Item label="Regular" value="fair" />
                            <Picker.Item label="Ruim" value="poor" />
                        </Picker>
                    </View>

                    <View style={styles.row}>
                        <View style={styles.halfInput}>
                            <Text style={styles.label}>Preço de Compra (R$):</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="150.00"
                                placeholderTextColor={themeColors.textSecondary}
                                keyboardType="decimal-pad"
                                value={purchasePrice}
                                onChangeText={(text) => {
                                    const cleanedText = text.replace(/[^0-9.,]/g, '').replace(',', '.');
                                    const parts = cleanedText.split('.');
                                    if (parts.length > 2) {
                                        setPurchasePrice(`${parts[0]}.${parts.slice(1).join('')}`);
                                    } else {
                                        setPurchasePrice(cleanedText);
                                    }
                                }}
                            />
                        </View>
                        <View style={styles.halfInput}>
                            <Text style={styles.label}>Valor Atual (R$):</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="200.00"
                                placeholderTextColor={themeColors.textSecondary}
                                keyboardType="decimal-pad"
                                value={currentValue}
                                onChangeText={(text) => {
                                    const cleanedText = text.replace(/[^0-9.,]/g, '').replace(',', '.');
                                    const parts = cleanedText.split('.');
                                    if (parts.length > 2) {
                                        setCurrentValue(`${parts[0]}.${parts.slice(1).join('')}`);
                                    } else {
                                        setCurrentValue(cleanedText);
                                    }
                                }}
                            />
                        </View>
                    </View>

                    <Text style={styles.label}>Data de Compra (Opcional):</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="DD/MM/AAAA"
                        placeholderTextColor={themeColors.textSecondary}
                        value={purchaseDate}
                        onChangeText={setPurchaseDate}
                    />

                    <Text style={styles.label}>Observações (Opcional):</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Detalhes sobre o carro, história, etc."
                        placeholderTextColor={themeColors.textSecondary}
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        numberOfLines={4}
                    />

                    <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                        <Text style={styles.saveButtonText}>{isEditing ? 'Salvar' : 'Adicionar'}</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const createStyles = (theme: 'light' | 'dark', themeColors: typeof colors.light) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: themeColors.background,
        },
        formWrapper: {
            padding: 20,
            paddingBottom: 60,
        },
        form: {
            backgroundColor: themeColors.card,
            padding: 20,
            borderRadius: 10,
            ...(theme === 'light'
                ? {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3.84,
                    elevation: 5,
                }
                : {
                    borderWidth: 1,
                    borderColor: themeColors.border,
                }),
        },
        label: {
            fontSize: 16,
            marginBottom: 5,
            fontWeight: 'bold',
            color: themeColors.text,
        },
        input: {
            borderWidth: 1,
            borderColor: themeColors.border,
            backgroundColor: themeColors.background,
            padding: 10,
            borderRadius: 5,
            marginBottom: 15,
            fontSize: 16,
            color: themeColors.text,
        },
        textArea: {
            height: 80,
            textAlignVertical: 'top',
        },
        row: {
            flexDirection: 'row',
            justifyContent: 'space-between',
        },
        halfInput: {
            width: '48%',
        },
        pickerContainer: {
            borderWidth: 1,
            borderColor: themeColors.border,
            backgroundColor: themeColors.background,
            borderRadius: 5,
            marginBottom: 15,
        },
        picker: {
            color: themeColors.text,
        },
        saveButton: {
            backgroundColor: themeColors.primary,
            padding: 15,
            borderRadius: 5,
            alignItems: 'center',
        },
        saveButtonText: {
            color: '#fff',
            fontSize: 18,
            fontWeight: 'bold',
        },
    });

export default CarDetailScreen;