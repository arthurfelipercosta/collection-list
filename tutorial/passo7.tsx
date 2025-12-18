Passo 7: Serviços de Storage
Adapte o storageServices.ts para carrinhos:

// src/services/storageServices.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from 'uuid';
import { Car } from "@/types";

const STORAGE_KEY = '@collection:cars';
const SETTING_KEY = '@collection:settings';

export type TapAction = 'edit' | 'view_details';

export interface UserSettings {
    shortTapAction: TapAction;
    longPressAction: TapAction;
}

export const getSettings = async (): Promise<UserSettings> => {
    try {
        const settingsJson = await AsyncStorage.getItem(SETTING_KEY);
        if (settingsJson) {
            return JSON.parse(settingsJson);
        }
    } catch (e) {
        console.error("Falha ao carregar configurações: ", e);
    }

    return {
        shortTapAction: 'view_details',
        longPressAction: 'edit',
    };
};

export const saveSettings = async (settings: UserSettings) => {
    try {
        const settingsJson = JSON.stringify(settings);
        await AsyncStorage.setItem(SETTING_KEY, settingsJson);
    } catch (e) {
        console.error("Falha ao salvar configurações: ", e);
    }
};

export const getCars = async (): Promise<Car[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Erro ao buscar carros:', e);
        return [];
    }
};

export const saveCars = async (cars: Car[]) => {
    try {
        const jsonValue = JSON.stringify(cars);
        await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (e) {
        console.error('Erro ao salvar carros:', e);
    }
};

export const addCar = async (newCarData: Omit<Car, 'id'>): Promise<void> => {
    const existingCars = await getCars();
    const newCar: Car = {
        id: uuidv4(),
        ...newCarData,
    };
    const updatedCars = [...existingCars, newCar];
    await saveCars(updatedCars);
};

export const updateCar = async (updatedCar: Car): Promise<void> => {
    const existingCars = await getCars();
    const updatedCars = existingCars.map((c) =>
        c.id === updatedCar.id ? updatedCar : c
    );
    await saveCars(updatedCars);
};

export const deleteCar = async (id: string) => {
    const existingCars = await getCars();
    const filteredCars = existingCars.filter((car) => car.id !== id);
    await saveCars(filteredCars);
};

export const exportCars = async (): Promise<string> => {
    try {
        const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
        return jsonValue != null ? jsonValue : '[]';
    } catch (error) {
        console.error('Erro ao exportar carros: ', error);
        return '[]';
    }
};

export const importCars = async (jsonString: string): Promise<void> => {
    try {
        const parsedCars: Car[] = JSON.parse(jsonString);
        await saveCars(parsedCars);
    } catch (error) {
        console.error('Erro ao importar carros: ', error);
        throw new Error('Formato JSON inválido para importação.');
    }
};