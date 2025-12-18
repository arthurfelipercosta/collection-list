// src/screens/CarListScrren.tsx

// import de pacotes
import React, { useState, useCallback, useMemo, useLayoutEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, Modal } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AntDesign, FontAwesome6, Entypo } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';

//import de arquivos
import { RootStackParamList }