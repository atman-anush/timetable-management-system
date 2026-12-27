import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

interface SocketState {
  socket: Socket | null;
  connect: (token: string) => void;
  disconnect: () => void;
}

export const useSocketStore = create<SocketState>()((set, get) => ({
  socket: null,
  connect: (token: string) => {
    if (get().socket) return;
    
    // Connect through the origin so remote devices on LAN/Wi-Fi proxy properly through Vite to the backend
    const defaultSocketUrl = window.location.origin;
    const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || defaultSocketUrl;
    
    const newSocket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    set({ socket: newSocket });
  },
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
}));
