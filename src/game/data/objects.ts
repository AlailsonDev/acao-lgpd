// Objetos interativos do escritório (situações a resolver).
export interface InteractableObject {
  id: string;
  label: string;          // texto do aviso "E — ..."
  x: number; z: number;   // ponto de interação
  markerY: number;        // altura do marcador
  room: string;
}

export const OBJECTS: InteractableObject[] = [
  { id: 'recepcao-tela', label: 'Examinar o monitor do balcão', x: 14.25, z: 17.05, markerY: 1.55, room: 'recepcao' },
  { id: 'recepcao-papeis', label: 'Ver as fichas no balcão', x: 12.0, z: 17.05, markerY: 1.3, room: 'recepcao' },
  { id: 'ti-postit', label: 'Ver o bilhete no monitor', x: 3.4, z: 4.55, markerY: 1.55, room: 'ti' },
  { id: 'rh-armario', label: 'Examinar o arquivo de aço', x: 19.5, z: 0.6, markerY: 1.75, room: 'rh' },
  { id: 'adm-impressora', label: 'Ver a bandeja da impressora', x: 30.6, z: 12.6, markerY: 1.45, room: 'administrativa' },
  { id: 'arquivo-caixas', label: 'Organizar as caixas do arquivo', x: 26.6, z: 7.1, markerY: 1.4, room: 'arquivo' },
  { id: 'copa-mural', label: 'Ler o mural da copa', x: 2.6, z: 12.2, markerY: 1.95, room: 'copa' },
  { id: 'porta-arquivo', label: 'Porta do Arquivo (trancada)', x: 28.3, z: 9.15, markerY: 2.0, room: 'corredor' },
];

export const objectById = (id: string) => OBJECTS.find((o) => o.id === id);
