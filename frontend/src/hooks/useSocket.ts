import { io, Socket } from 'socket.io-client';
import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/stores/authStore';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(token: string): Socket {
  if (socket?.connected) return socket;
  socket = io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
  });
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export function useSocket() {
  const token = useAuthStore((s) => s.token);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token) return;
    socketRef.current = connectSocket(token);
    return () => { /* keep alive across mounts */ };
  }, [token]);

  return socketRef.current ?? socket;
}

export function useSocketEvent<T = unknown>(event: string, handler: (data: T) => void) {
  const sock = useSocket();
  useEffect(() => {
    if (!sock) return;
    sock.on(event, handler);
    return () => { sock.off(event, handler); };
  }, [sock, event, handler]);
}
