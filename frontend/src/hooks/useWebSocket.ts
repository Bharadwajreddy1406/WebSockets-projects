import { useEffect, useState, useRef } from "react";
import type { ServerToClientEvent, ClientToServerEvent } from "../types/events";

export const useWebSocket = (url: string) => {
    const socketRef = useRef<WebSocket | null>(null);
    const [messages, setMessages] = useState<ServerToClientEvent[]>([]);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {

        // if (socketRef.current) return;
        const socket = new WebSocket(url);
        socketRef.current = socket;

        socket.onopen = () => {
            setIsConnected(true);
            console.log("WebSocket connected");
        };


        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            setMessages((prevMessages) => [...prevMessages, message]);
        };


        socket.onclose = () => {
            setIsConnected(false);
            console.log("WebSocket disconnected");
        };  

        return () => {
            socket.close();
        };


    },[]);
    
    const send = (data: ClientToServerEvent) => {
        if(socketRef.current && isConnected){
            socketRef.current.send(JSON.stringify(data));
        }else{
            console.error("WebSocket is not connected");
        }
    }
    return {messages, send, isConnected};
}   

