import { useState } from "react";

interface Props {
  onJoin: (name: string, roomId: string) => void;
}

export default function RoomJoin({ onJoin }: Props) {
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");

  return (
    <div className="flex flex-col gap-4 items-center justify-center h-screen">
      <h1 className="text-2xl font-bold">Join or Create Room</h1>
      <input
        className="border p-2 rounded w-64"
        placeholder="Your Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="border p-2 rounded w-64"
        placeholder="Room ID"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
      />
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        onClick={() => onJoin(name, roomId)}
      >
        Join Room
      </button>
    </div>
  );
}
