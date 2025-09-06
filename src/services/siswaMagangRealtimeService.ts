import { supabase } from '@/integrations/supabase/client';

interface RealtimeSubscriptionConfig {
  onDataChange: (event: any) => void;
  onStatusChange?: (status: string) => void;
  enableLogging?: boolean;
  maxRetries?: number;
  retryDelay?: number;
}

interface RealtimeConnection {
  channel: any;
  isConnected: boolean;
  retryCount: number;
  cleanup: () => void;
}

class SiswaMagangRealtimeService {
  private connections = new Map<string, RealtimeConnection>();
  private connectionCounter = 0;

  subscribe(config: RealtimeSubscriptionConfig): string {
    const connectionId = `siswa_magang_realtime_${++this.connectionCounter}_${Date.now()}`;
    
    const {
      onDataChange,
      onStatusChange,
      enableLogging = true,
      maxRetries = 3,
      retryDelay = 2000,
    } = config;

    const log = (message: string, ...args: any[]) => {
      if (enableLogging) {
        console.log(`[SiswaMagangRealtime:${connectionId}] ${message}`, ...args);
      }
    };

    let retryCount = 0;
    let retryTimeout: NodeJS.Timeout | null = null;

    const setupChannel = (): any => {
      log('Setting up realtime channel...');
      
      const channel = supabase
        .channel(connectionId, {
          config: {
            broadcast: { self: false },
          }
        })
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'siswa_magang'
          },
          (payload) => {
            log('Realtime event received:', payload.eventType);
            onDataChange(payload);
          }
        )
        .subscribe((status, err) => {
          log('Subscription status:', status);
          onStatusChange?.(status);
          
          if (err) {
            console.error(`[SiswaMagangRealtime:${connectionId}] Subscription error:`, err);
          }
          
          const connection = this.connections.get(connectionId);
          if (!connection) return;
          
          if (status === 'SUBSCRIBED') {
            log('Successfully subscribed');
            connection.isConnected = true;
            connection.retryCount = 0;
            retryCount = 0;
          } else if (status === 'CHANNEL_ERROR' || status === 'CLOSED') {
            connection.isConnected = false;
            
            if (retryCount < maxRetries) {
              retryCount++;
              connection.retryCount = retryCount;
              const delay = retryDelay * Math.pow(2, retryCount - 1);
              
              log(`Attempting reconnect ${retryCount}/${maxRetries} in ${delay}ms`);
              
              retryTimeout = setTimeout(() => {
                try {
                  supabase.removeChannel(channel);
                  const newChannel = setupChannel();
                  if (connection) {
                    connection.channel = newChannel;
                  }
                } catch (error) {
                  console.error(`[SiswaMagangRealtime:${connectionId}] Reconnect error:`, error);
                }
              }, delay);
            } else {
              console.error(`[SiswaMagangRealtime:${connectionId}] Max retries reached`);
            }
          }
        });

      return channel;
    };

    const channel = setupChannel();
    
    const connection: RealtimeConnection = {
      channel,
      isConnected: false,
      retryCount: 0,
      cleanup: () => {
        log('Cleaning up connection...');
        
        if (retryTimeout) {
          clearTimeout(retryTimeout);
        }
        
        try {
          supabase.removeChannel(channel);
        } catch (error) {
          console.error(`[SiswaMagangRealtime:${connectionId}] Cleanup error:`, error);
        }
        
        this.connections.delete(connectionId);
      }
    };

    this.connections.set(connectionId, connection);
    
    return connectionId;
  }

  unsubscribe(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (connection) {
      connection.cleanup();
    }
  }

  getConnectionStatus(connectionId: string): { isConnected: boolean; retryCount: number } | null {
    const connection = this.connections.get(connectionId);
    if (!connection) return null;
    
    return {
      isConnected: connection.isConnected,
      retryCount: connection.retryCount
    };
  }

  getAllConnections(): string[] {
    return Array.from(this.connections.keys());
  }

  cleanup(): void {
    console.log('[SiswaMagangRealtime] Cleaning up all connections...');
    this.connections.forEach(connection => connection.cleanup());
    this.connections.clear();
  }
}

export const siswaMagangRealtimeService = new SiswaMagangRealtimeService();