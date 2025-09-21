import { WebSocket } from "ws";
export type User = {
  id: string;                // unique socket ID
  name: string;              // display name
  ws: WebSocket;             // connection reference
};

export type ChatMessage = {
  from: string;              // userId or name
  text: string;
  timestamp: number;
};

export type Stroke = {
  points: [number, number][];
  color: string;
  thickness: number;
};

export type CustomCanvasState = {
  settings: {
    backgroundColor: string;
    grid: boolean;
  };
  strokes: Stroke[];
};

export type Room = {
  id: string;
  users: User[];
  chat: ChatMessage[];
  canvas: CustomCanvasState;
};

export const rooms: Record<string, Room> = {};
