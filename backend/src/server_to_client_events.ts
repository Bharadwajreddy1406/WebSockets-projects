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

export interface ChatEvent {
    type: "chat";
    from: string;
    text: string;
    timestamp: number;
}

export interface DrawEvent {
    type: "draw";
    from: string;
    stroke: { points: [number, number][], color: string, thickness: number };
}

export interface CanvasSettingsEvent {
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
