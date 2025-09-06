import { siswaMagangRealtimeService } from '@/services/siswaMagangRealtimeService';

interface ConnectionManagerConfig {
  maxConnections?: number;
  connectionTimeout?: number;
  healthCheckInterval?: number;
}

class RealtimeConnectionManager {
  private activeConnections = new Set<string>();
  private healthCheckTimer: NodeJS.Timeout | null = null;
  private config: Required<ConnectionManagerConfig>;

  constructor(config: ConnectionManagerConfig = {}) {
    this.config = {
      maxConnections: config.maxConnections || 5,
      connectionTimeout: config.connectionTimeout || 30000,
      healthCheckInterval: config.healthCheckInterval || 10000,
    };
    
    this.startHealthCheck();
  }

  private startHealthCheck() {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
    }
    
    this.healthCheckTimer = setInterval(() => {
      this.performHealthCheck();
    }, this.config.healthCheckInterval);
  }

  private performHealthCheck() {
    const allConnections = siswaMagangRealtimeService.getAllConnections();
    
    console.log('[RealtimeConnectionManager] Health check:', {
      total: allConnections.length,
      active: this.activeConnections.size,
      maxAllowed: this.config.maxConnections
    });
    
    // Clean up stale connections
    this.activeConnections.forEach(connectionId => {
      const status = siswaMagangRealtimeService.getConnectionStatus(connectionId);
      if (!status) {
        console.log('[RealtimeConnectionManager] Removing stale connection:', connectionId);
        this.activeConnections.delete(connectionId);
      }
    });
    
    // Force cleanup if too many connections
    if (allConnections.length > this.config.maxConnections) {
      console.warn('[RealtimeConnectionManager] Too many connections, cleaning up oldest...');
      const oldestConnections = allConnections.slice(0, allConnections.length - this.config.maxConnections);
      oldestConnections.forEach(connectionId => {
        siswaMagangRealtimeService.unsubscribe(connectionId);
        this.activeConnections.delete(connectionId);
      });
    }
  }

  registerConnection(connectionId: string): void {
    this.activeConnections.add(connectionId);
    console.log('[RealtimeConnectionManager] Registered connection:', connectionId);
  }

  unregisterConnection(connectionId: string): void {
    this.activeConnections.delete(connectionId);
    console.log('[RealtimeConnectionManager] Unregistered connection:', connectionId);
  }

  getConnectionStats(): {
    activeConnections: number;
    totalConnections: number;
    maxConnections: number;
  } {
    return {
      activeConnections: this.activeConnections.size,
      totalConnections: siswaMagangRealtimeService.getAllConnections().length,
      maxConnections: this.config.maxConnections,
    };
  }

  cleanup(): void {
    console.log('[RealtimeConnectionManager] Performing cleanup...');
    
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = null;
    }
    
    siswaMagangRealtimeService.cleanup();
    this.activeConnections.clear();
  }
}

// Singleton instance
export const realtimeConnectionManager = new RealtimeConnectionManager({
  maxConnections: 3, // Only allow 3 simultaneous connections
  connectionTimeout: 30000,
  healthCheckInterval: 15000, // Check every 15 seconds
});

// Global cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    realtimeConnectionManager.cleanup();
  });
}