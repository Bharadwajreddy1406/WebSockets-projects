// When a user joins a room
export interface JoinRoomEvent {
  type: "join-room";
  roomId: string;      // e.g. "room-abc123"
  name: string;        // e.g. "Guest512" or "Alice"
}

// Sending a chat message
export interface ChatEvent {
  type: "chat";
  roomId: string;
  text: string;        // message text (emojis included naturally)
}

// Sending a drawing event
export interface DrawEvent {
  type: "draw";
  roomId: string;
  stroke: {
    points: [number, number][]; // [x,y] pairs
    color: string;              // e.g. "#ff0000"
    thickness: number;          // line width
  };
}

// Updating canvas settings
export interface CanvasSettingsEvent {
  type: "canvas-settings";
  roomId: string;
  settings: {
    backgroundColor: string;    // e.g. "#ffffff"
    grid: boolean;              // grid toggle
  };
}

// Renaming user
export interface RenameEvent {
  type: "rename";
  roomId: string;
  newName: string;
}
