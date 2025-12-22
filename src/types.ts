// src/types.ts

// Interface para os carrinhos na coleção// src/types.ts
export interface Car {
    id: string;                    // ID único
    name: string;                  // Nome do carro (ex: "Ferrari 488")
    brand?: string;                // Marca (ex: "Ferrari")
    manufacture?: string;          // Marca (ex: "Hot Wheels")
    year?: number;                 // Ano de fabricação
    scale?: string;                // Escala (ex: "1:18", "1:24")
    condition?: 'mint' | 'excellent' | 'good' | 'fair' | 'poor'; // Estado de conservação
    purchasePrice?: number;        // Preço de compra
    currentValue?: number;         // Valor atual estimado
    purchaseDate?: string;         // Data de compra (ISO string)
    notes?: string;                // Observações
    imageUri?: string;             // Foto principal do carro
    thumbnailUri?: string;         // Miniatura para lista
    lastUpdate?: string;           // Última atualização

    color?: string;                // Cor base do carrinho
    baseColor?: string;            // Cor no site da wikia
    serie?: string;                // Série do carrinho (ex: HW Team1)
    country?: string;              // País da marca (Ex: Ferrari = Itália)
    baseCode?: string;             // Código do carrinho (EX: CFH20)
}

// Interface para o perfil do usuário
export interface UserProfile {
    uid: string;
    email: string;
    isPendingDeletion?: boolean;
    deletionScheduledDate?: string | null;
}