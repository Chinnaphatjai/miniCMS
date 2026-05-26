import { useEffect, useRef, useState } from 'react';
import * as signalR from '@microsoft/signalr';

export type VerdictUpdate = {
  submissionId: string;
  verdict: string;
  score: number;
};

const HUB_URL = `${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}/hubs/judge`;

export function useSignalR(contestId: string | undefined) {
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastVerdict, setLastVerdict] = useState<VerdictUpdate | null>(null);

  useEffect(() => {
    if (!contestId) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => localStorage.getItem('accessToken') || '',
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on('VerdictUpdated', (submissionId: string, verdict: string, score: number) => {
      setLastVerdict({ submissionId, verdict, score });
    });

    connection.onclose(() => setIsConnected(false));
    connection.onreconnected(() => setIsConnected(true));

    connection
      .start()
      .then(async () => {
        setIsConnected(true);
        await connection.invoke('JoinContest', contestId);
      })
      .catch((err) => console.warn('[SignalR] Connection failed:', err));

    connectionRef.current = connection;

    return () => {
      connection.stop().catch(() => {});
    };
  }, [contestId]);

  return { isConnected, lastVerdict };
}
