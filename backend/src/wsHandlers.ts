import { WebSocket, WebSocketServer } from "ws";
import { IncomingMessage } from "http";
import { v4 as uuidv4 } from "uuid";
import {
  Room,
  ChatMessage,
  Stroke,
  User,
  CustomCanvasState,
} from "./in_memory";

const rooms: Record<string, Room> = {};

export function handleConnection(
  socket: WebSocket,
  request: IncomingMessage,
  wss: WebSocketServer
) {
  console.log(
    "New client connected:",
    request.socket.remoteAddress
    // request.socket.remotePort
  );

  let currentUser_id: string | null = null;
  let currentRoom_id: string | null = null;

  socket.on("message", (message) => {
    const data = JSON.parse(message.toString());
    console.log("Received message:", data);

    switch (data.type) {
      case "join-room": {
        const { roomId, name } = data;
        currentRoom_id = roomId;
        currentUser_id = uuidv4();
        if (!rooms[roomId]) {
          rooms[roomId] = {
            id: roomId,
            users: [],
            chat: [],
            canvas: {
              settings: { backgroundColor: "#ffffff", grid: true },
              strokes: [],
            },
          };
        }

        const room = rooms[roomId];

        const existingUser = room.users.find((u) => u.name === name);
        if (existingUser) {
          socket.send(
            JSON.stringify({
              type: "error",
              message: "Name already taken in this room.",
            })
          );
          return;
        }

        const user: User = {
          id: currentUser_id as string,
          name: name,
          ws: socket,
        };
        room.users.push(user);

        socket.send(
          JSON.stringify({
            type: "room-state",
            roomId: room.id,
            users: room.users.map((u) => ({ id: u.id, name: u.name })),
            chat: room.chat,
            canvas: room.canvas,
          })
        );

        broadcast(
          roomId,
          {
            type: "user-joined",
            user: { id: user.id, name: user.name },
          },
          socket
        );

        break;
      }

      case "chat": {
        if (!currentRoom_id || !currentUser_id) return;
        const room = rooms[currentRoom_id];
        const user = room.users.find((u) => u.id === currentUser_id);
        if (!user) return;

        const chatMsg: ChatMessage = {
          from: user.name,
          text: data.text,
          timestamp: Date.now(),
        };
        room.chat.push(chatMsg);

        broadcast(
          currentRoom_id,
          {
            type: "chat",
            ...chatMsg,
          },
          // socket
        );

        break;
      }

      case "draw": {
        if (!currentRoom_id || !currentUser_id) return;
        const room = rooms[currentRoom_id];

        room.canvas.strokes.push(data.stroke as Stroke);
        broadcast(
          currentRoom_id,
          {
            type: "draw",
            from: currentUser_id,
            stroke: data.stroke,
          }
          //   socket
        );
        break;
      }

      case "canvas-settings": {
        if (!currentRoom_id) return;
        const room = rooms[currentRoom_id];
        room.canvas.settings = data.settings as CustomCanvasState["settings"];

        broadcast(
          currentRoom_id,
          {
            type: "canvas-settings",
            settings: room.canvas.settings,
          }
          //   socket
        );

        break;
      }

      case "rename": {
        if (!currentRoom_id || !currentUser_id) return;
        const room = rooms[currentRoom_id];
        const user = room.users.find((u) => u.id === currentUser_id);
        if (!user) return;

        const oldname = user.name;
        user.name = data.newName;

        broadcast(
          currentRoom_id,
          {
            type: "user-renamed",
            userId: user.id,
            newName: user.name,
          }
          //   socket
        );
      }
    }
  });

  socket.on("close", () => {
    if (currentRoom_id && currentUser_id) {
      const room = rooms[currentRoom_id];
      if (!room) return;
      room.users = room.users.filter((u) => u.id !== currentUser_id);

      broadcast(currentRoom_id, {
        type: "user-left",
        userId: currentUser_id,
      });

      console.log("User disconnected:", currentUser_id);
    }
  });

  const broadcast = (roomId: string, data: any, excludeSocket?: WebSocket) => {
    const room = rooms[roomId];

    console.log("Broadcasting to room:", roomId, "data:", data);
    if (!room) return;
    room.users.forEach((u) => {
      if (u.ws.readyState === WebSocket.OPEN && u.ws !== excludeSocket) {
        u.ws.send(JSON.stringify(data));
      }
    });
  };
}
