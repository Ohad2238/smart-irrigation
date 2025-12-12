export interface ComponentItem {
  id: string;
  name: string;
  category: 'electronics' | 'mechanical' | 'power';
  description?: string;
  checked: boolean;
}

export interface ArduinoConfig {
  sensorPin: string;
  potPin: string;
  relayPin: string;
  buttonPin: string;
  ledGreenPin: string;
  ledRedPin: string;
  threshold: number; // 0-1023
  dryThreshold: number; // 0-100%
  pumpTime: number; // milliseconds
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isError?: boolean;
}