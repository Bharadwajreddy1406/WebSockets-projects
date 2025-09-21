// Client to Server Events
export interface JoinRoomEvent {
  type: "join-room";
  roomId: string;
  name: string;
}

export interface ChatEvent {
  type: "chat";
  roomId: string;
  text: string;
}

export interface DrawEvent {
  type: "draw";
  roomId: string;
  stroke: {
    points: [number, number][];
    color: string;
    thickness: number;
  };
}

export interface CanvasSettingsEvent {
  type: "canvas-settings";
  roomId: string;
  settings: {
    backgroundColor: string;
    grid: boolean;
  };
}

export interface RenameEvent {
  type: "rename";
  roomId: string;
  newName: string;
}

export type ClientToServerEvent = JoinRoomEvent | ChatEvent | DrawEvent | CanvasSettingsEvent | RenameEvent;

// Server to Client Events
export interface RoomStateEvent {
  type: "room-state";
  roomId: string;
  users: { id: string; name: string }[];
  chat: { from: string; text: string; timestamp: number }[];
  canvas: {
    settings: { backgroundColor: string; grid: boolean };
    strokes: {
      points: [number, number][];
      color: string;
      thickness: number;
    }[];
  };
}

export interface ServerChatEvent {
  type: "chat";
  from: string;
  text: string;
  timestamp: number;
}

export interface ServerDrawEvent {
  type: "draw";
  from: string;
  stroke: { points: [number, number][], color: string, thickness: number };
}

export interface ServerCanvasSettingsEvent {
  type: "canvas-settings";
  settings: { backgroundColor: string; grid: boolean };
}

export interface UserJoinedEvent {
  type: "user-joined";
  user: { id: string; name: string };
}

export interface UserLeftEvent {
  type: "user-left";
  userId: string;
}

export interface UserRenamedEvent {
  type: "user-renamed";
  userId: string;
  newName: string;
}

export type ServerToClientEvent = RoomStateEvent | ServerChatEvent | ServerDrawEvent | ServerCanvasSettingsEvent | UserJoinedEvent | UserLeftEvent | UserRenamedEvent;