import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import InfiniteLoader from 'react-window-infinite-loader';
import { Box, CircularProgress, Typography } from '@mui/material';
import { SiswaMagangTable } from '@/components/SiswaMagangTable';
import type { SiswaMagang } from '@/types/siswaMagang';
import type { SiswaColumnConfig } from '@/hooks/useSiswaColumnVisibility';

interface VirtualizedListProps {
  items: SiswaMagang[];
  hasMore: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
  onEdit: (item: SiswaMagang) => void;
  onView: (item: SiswaMagang) => void;
  onDelete: (id: string) => void;
  searchTerm: string;
  visibleColumns: SiswaColumnConfig[];
  isCreating?: boolean;
  editingItem?: SiswaMagang | null;
  onCreateNew?: () => void;
  onSave?: () => void;
  onCancel?: () => void;
  isDeleting?: boolean;
}

const ITEM_HEIGHT = 80; // Height of each row in pixels
const CONTAINER_HEIGHT = 600; // Height of the virtualized container

export function VirtualizedList({
  items,
  hasMore,
  isLoading,
  isLoadingMore,
  loadMore,
  onEdit,
  onView,
  onDelete,
  searchTerm,
  visibleColumns,
  isCreating = false,
  editingItem = null,
  onCreateNew,
  onSave,
  onCancel,
  isDeleting = false
}: VirtualizedListProps) {
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);

  // Check if item is loaded
  const isItemLoaded = useCallback((index: number) => {
    return !!items[index];
  }, [items]);

  // Load more items when needed
  const loadMoreItems = useCallback(async () => {
    if (!isLoadingMore && hasMore) {
      await loadMore();
    }
  }, [isLoadingMore, hasMore, loadMore]);

  // Item count includes a loading indicator if we have more items
  const itemCount = hasMore ? items.length + 1 : items.length;

  // Render individual row
  const Row = useCallback(({ index, style }: { index: number; style: React.CSSProperties }) => {
    const item = items[index];
    
    // Loading indicator for items being fetched
    if (!item) {
      return (
        <div style={style}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              height: ITEM_HEIGHT,
              borderBottom: '1px solid #e0e0e0'
            }}
          >
            <CircularProgress size={20} />
            <Typography variant="body2" sx={{ ml: 1 }}>Loading...</Typography>
          </Box>
        </div>
      );
    }

    // Regular item row
    return (
      <div style={style}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            padding: '12px 16px',
            borderBottom: '1px solid #e0e0e0',
            backgroundColor: 'background.paper',
            '&:hover': {
              backgroundColor: 'action.hover'
            },
            height: ITEM_HEIGHT,
            overflow: 'hidden'
          }}
        >
          {/* Compact row display */}
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ minWidth: 200 }}>
              <Typography variant="subtitle2" noWrap>
                {item.siswa?.nama || 'No Name'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {item.siswa?.nik || 'No NIK'}
              </Typography>
            </Box>
            
            <Box sx={{ minWidth: 150 }}>
              <Typography variant="body2" noWrap>
                {item.kumiai?.nama || '-'}
              </Typography>
            </Box>
            
            <Box sx={{ minWidth: 150 }}>
              <Typography variant="body2" noWrap>
                {item.perusahaan?.nama || '-'}
              </Typography>
            </Box>
            
            <Box sx={{ minWidth: 120 }}>
              <Typography 
                variant="caption" 
                sx={{ 
                  px: 1, 
                  py: 0.5, 
                  borderRadius: 1, 
                  backgroundColor: item.status_magang === 'Aktif' ? 'success.light' : 'grey.200',
                  color: item.status_magang === 'Aktif' ? 'success.dark' : 'text.secondary'
                }}
              >
                {item.status_magang || 'Unknown'}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 1 }}>
              <button
                onClick={() => onView(item)}
                className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
              >
                View
              </button>
              <button
                onClick={() => onEdit(item)}
                className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(item.id)}
                className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
              >
                Delete
              </button>
            </Box>
          </Box>
        </Box>
      </div>
    );
  }, [items, onEdit, onView, onDelete]);

  if (isLoading && items.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading data...</Typography>
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          No data found
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {searchTerm ? `No results found for "${searchTerm}"` : 'No siswa magang data available'}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          padding: '12px 16px',
          backgroundColor: 'grey.50',
          borderBottom: '2px solid #e0e0e0',
          fontWeight: 'bold',
          height: ITEM_HEIGHT
        }}
      >
        <Box sx={{ minWidth: 200 }}>Siswa</Box>
        <Box sx={{ minWidth: 150 }}>Kumiai</Box>
        <Box sx={{ minWidth: 150 }}>Perusahaan</Box>
        <Box sx={{ minWidth: 120 }}>Status</Box>
        <Box>Actions</Box>
      </Box>

      {/* Virtualized List */}
      <Box ref={setContainerRef} sx={{ height: CONTAINER_HEIGHT, overflow: 'hidden' }}>
        <InfiniteLoader
          isItemLoaded={isItemLoaded}
          itemCount={itemCount}
          loadMoreItems={loadMoreItems}
          threshold={10} // Load more when 10 items from the end
        >
          {({ onItemsRendered, ref }) => (
            <List
              ref={ref}
              height={CONTAINER_HEIGHT}
              width="100%"
              itemCount={itemCount}
              itemSize={ITEM_HEIGHT}
              onItemsRendered={onItemsRendered}
              overscanCount={5} // Render 5 extra items outside viewport
            >
              {Row}
            </List>
          )}
        </InfiniteLoader>
      </Box>

      {/* Loading more indicator */}
      {isLoadingMore && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={20} />
          <Typography variant="body2" sx={{ ml: 1 }}>Loading more...</Typography>
        </Box>
      )}
    </Box>
  );
}