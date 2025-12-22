2. Criando um Componente HotWheelsCard(Ex: src / components / HotWheelsCard.tsx)
Você criaria um componente específico para renderizar a cartela, que receberia os dados do carro.
    A.Estrutura Básica com Imagem de Fundo e Posicionamento
Você usaria ImageBackground para a imagem da cartela e Text com position: 'absolute' para colocar as informações nos cantos.

import React from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity } from 'react-native';
import { Car } from '@/types'; // Importa a interface Car

interface HotWheelsCardProps {
    car: Car;
    onFlip?: () => void; // Para a animação de virar
    isFront?: boolean;   // Para saber se está mostrando a frente ou o verso
}

const HotWheelsCard: React.FC<HotWheelsCardProps> = ({ car, onFlip, isFront = true }) => {
    // Mapeamento de imagens de fundo por ano (você precisaria ter essas imagens)
    const getCardBackgroundImage = (year: number) => {
        switch (year) {
            case 2023:
                return require('../assets/card_backgrounds/2023_card.png'); // Exemplo
            case 2024:
                return require('../assets/card_backgrounds/2024_card.png'); // Exemplo
            // Adicione mais anos e caminhos de imagem aqui
            default:
                return require('../assets/card_backgrounds/default_card.png'); // Imagem padrão
        }
    };

    const backgroundImage = car.cardBackgroundImage
        ? { uri: car.cardBackgroundImage }
        : getCardBackgroundImage(car.year);

    return (
        <TouchableOpacity
            onPress={onFlip}
            style={styles.cardContainer}
            activeOpacity={0.9} // Para dar feedback ao toque
        >
            <ImageBackground source={backgroundImage} style={styles.cardImageBackground} resizeMode="contain">
                {isFront ? (
                    <View style={styles.overlayContainer}>
                        {/* Informações da frente */}
                        {car.cardSeriesNumber && (
                            <Text style={[styles.textTopRight, styles.hotWheelsText]}>
                                {car.cardSeriesNumber}
                            </Text>
                        )}
                        {car.cardCollectionNumber && (
                            <Text style={[styles.textCollectionNumber, styles.hotWheelsText]}>
                                {car.cardCollectionNumber}
                            </Text>
                        )}
                        {car.cardSeriesName && (
                            <Text style={[styles.textSeriesName, styles.hotWheelsText]}>
                                {car.cardSeriesName}
                            </Text>
                        )}
                        {car.cardCarName && (
                            <Text style={[styles.textCarName, styles.hotWheelsText]}>
                                {car.cardCarName}
                            </Text>
                        )}
                        {/* Imagem principal do carro */}
                        {car.imageUri && (
                            <Image
                                source={{ uri: car.imageUri }}
                                style={styles.carImage}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                ) : (
                    <View style={styles.overlayContainer}>
                        {/* Informações do verso */}
                        {car.cardSeriesName && ( // Reutilizando o campo para a série no verso
                            <Text style={[styles.textBackSeriesName, styles.hotWheelsText]}>
                                {car.cardSeriesName}
                            </Text>
                        )}
                        {car.cardBackCode && (
                            <Text style={[styles.textBackCode, styles.hotWheelsText]}>
                                {car.cardBackCode}
                            </Text>
                        )}
                        {/* Você pode adicionar mais informações do verso aqui */}
                    </View>
                )}
            </ImageBackground>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        width: 300, // Ajuste o tamanho da cartela conforme necessário
        height: 450, // Proporção aproximada de uma cartela
        borderRadius: 15,
        overflow: 'hidden',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        marginVertical: 20,
    },
    cardImageBackground: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlayContainer: {
        ...StyleSheet.absoluteFillObject, // Preenche todo o espaço da imagem de fundo
        // Adicione padding ou ajustes se a imagem de fundo tiver bordas que não devem ser preenchidas
    },
    hotWheelsText: {
        fontFamily: 'HotWheelsFont', // Você precisaria importar uma fonte personalizada
        color: 'black', // Cor padrão, ajuste conforme a cartela
        fontWeight: 'bold',
        position: 'absolute', // Fundamental para posicionar
    },
    textTopRight: {
        top: 20,
        right: 20,
        fontSize: 14,
    },
    textCollectionNumber: {
        top: 250, // Ajuste a posição Y
        right: 20,
        fontSize: 16,
    },
    textSeriesName: {
        top: 300, // Ajuste a posição Y
        right: 10,
        fontSize: 12,
        transform: [{ rotate: '90deg' }], // Para texto vertical
        width: 100, // Para o texto ocupar espaço rotacionado
        textAlign: 'center',
    },
    textCarName: {
        bottom: 20,
        left: '50%',
        transform: [{ translateX: -70 }], // Centralizar na parte inferior
        fontSize: 18,
    },
    carImage: {
        position: 'absolute',
        width: '70%', // Ajuste o tamanho do carro na cartela
        height: '30%',
        top: '30%', // Ajuste a posição Y para o carro
        left: '15%',
    },
    textBackSeriesName: {
        top: 100,
        left: '50%',
        transform: [{ translateX: -80 }],
        fontSize: 20,
    },
    textBackCode: {
        bottom: 50,
        right: 50,
        fontSize: 16,
    },
});

export default HotWheelsCard;