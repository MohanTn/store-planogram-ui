import React, { useCallback, useRef, useState } from 'react';
import { AvailabilityResponse, Placement, Store } from '../../api/types';
import styles from './PlanogramGrid.module.css';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface PlanogramGridProps {
  store: Store;
  placements: Placement[];
  availabilityMap: Map<string, AvailabilityResponse>;
  onPlacementClick: (placement: Placement) => void;
  onPlacementMove: (placementId: string, newGridX: number, newGridY: number) => void;
}

type AvailabilityStatus = 'available' | 'partial' | 'full' | 'archived';

// ─── Helpers ────────────────────────────────────────────────────────────────

function getStatus(placement: Placement, avail?: AvailabilityResponse): AvailabilityStatus {
  if (placement.isArchived) return 'archived';
  if (!avail) return 'available';
  if (avail.remainingCapacity <= 0) return 'full';
  if (avail.bookedCount > 0) return 'partial';
  return 'available';
}

function statusLabel(s: AvailabilityStatus): string {
  switch (s) {
    case 'available': return 'Available';
    case 'partial': return 'Partially booked';
    case 'full': return 'Fully booked';
    case 'archived': return 'Archived';
  }
}

function cellStyleClass(s: AvailabilityStatus): string {
  switch (s) {
    case 'available': return styles.cellAvailable;
    case 'partial': return styles.cellPartial;
    case 'full': return styles.cellFull;
    case 'archived': return styles.cellArchived;
  }
}

const CELL_SIZE = 80; // px per grid unit

// ─── Component ──────────────────────────────────────────────────────────────

export const PlanogramGrid = React.memo(function PlanogramGrid({
  store,
  placements,
  availabilityMap,
  onPlacementClick,
  onPlacementMove,
}: PlanogramGridProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCell, setDragOverCell] = useState<string | null>(null);
  const [moveMode, setMoveMode] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const dragIdRef = useRef<string | null>(null);

  // Build occupied set for DnD validation
  const occupiedCells = new Set<string>();
  for (const p of placements) {
    if (p.gridX != null && p.gridY != null) {
      occupiedCells.add(`${p.gridX},${p.gridY}`);
    }
  }

  // ── Drag handlers ──

  const handleDragStart = useCallback(
    (e: React.DragEvent, placementId: string) => {
      e.dataTransfer.setData('text/plain', placementId);
      e.dataTransfer.effectAllowed = 'move';
      dragIdRef.current = placementId;
      setDraggingId(placementId);
    },
    []
  );

  const handleDragEnd = useCallback(() => {
    dragIdRef.current = null;
    setDraggingId(null);
    setDragOverCell(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, cellKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCell(cellKey);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverCell(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent, targetX: number, targetY: number) => {
      e.preventDefault();
      setDragOverCell(null);

      const rawId = e.dataTransfer.getData('text/plain');
      // Validate UUID format
      if (!/^[0-9a-f-]{36}$/i.test(rawId)) return;

      const targetKey = `${targetX},${targetY}`;
      const sourcePlacement = placements.find((p) => p.id === rawId);
      if (!sourcePlacement) return;

      // Reject if target is occupied by another placement
      if (
        occupiedCells.has(targetKey) &&
        !(sourcePlacement.gridX === targetX && sourcePlacement.gridY === targetY)
      ) {
        return;
      }

      setDraggingId(null);
      dragIdRef.current = null;
      onPlacementMove(rawId, targetX, targetY);
      setAnnouncement(
        `${sourcePlacement.name} moved to column ${targetX + 1}, row ${targetY + 1}`
      );
    },
    [placements, occupiedCells, onPlacementMove]
  );

  // ── Keyboard move mode ──

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, placement: Placement) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPlacementClick(placement);
        return;
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setMoveMode(moveMode === placement.id ? null : placement.id);
        setAnnouncement(
          moveMode === placement.id
            ? 'Move mode cancelled'
            : `Move mode: use arrow keys to move ${placement.name}, Enter to confirm, Escape to cancel`
        );
        return;
      }
      if (moveMode === placement.id) {
        const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (dx !== 0 || dy !== 0) {
          e.preventDefault();
          const newX = (placement.gridX ?? 0) + dx;
          const newY = (placement.gridY ?? 0) + dy;
          if (newX >= 0 && newX < store.gridWidth && newY >= 0 && newY < store.gridHeight) {
            onPlacementMove(placement.id, newX, newY);
            setAnnouncement(`${placement.name} moved to column ${newX + 1}, row ${newY + 1}`);
          }
        }
        if (e.key === 'Escape') {
          setMoveMode(null);
          setAnnouncement('Move mode cancelled');
        }
      }
    },
    [moveMode, onPlacementClick, onPlacementMove, store.gridWidth, store.gridHeight]
  );

  // ── Render ──

  const gridStyle: React.CSSProperties = {
    gridTemplateColumns: `repeat(${store.gridWidth}, ${CELL_SIZE}px)`,
    gridTemplateRows: `repeat(${store.gridHeight}, ${CELL_SIZE}px)`,
    width: store.gridWidth * CELL_SIZE,
    minWidth: store.gridWidth * CELL_SIZE,
  };

  return (
    <div
      className={styles.grid}
      style={gridStyle}
      role="grid"
      aria-label={`Planogram for ${store.name}`}
      aria-busy={false}
    >
      {/* Empty background cells as drop targets */}
      {Array.from({ length: store.gridHeight }, (_, rowIdx) =>
        Array.from({ length: store.gridWidth }, (_, colIdx) => {
          const key = `${colIdx},${rowIdx}`;
          const isDragOver = dragOverCell === key;
          const isOccupied = occupiedCells.has(key);
          if (isOccupied) return null;
          return (
            <div
              key={`empty-${key}`}
              className={[styles.emptyCell, isDragOver ? styles.cellDragOver : ''].join(' ')}
              style={{
                gridColumn: `${colIdx + 1}`,
                gridRow: `${rowIdx + 1}`,
                width: CELL_SIZE,
                height: CELL_SIZE,
              }}
              onDragOver={(e) => handleDragOver(e, key)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, colIdx, rowIdx)}
              aria-dropeffect={draggingId ? 'move' : 'none'}
            />
          );
        })
      )}

      {/* Placement cells */}
      {placements
        .filter((p) => p.gridX != null && p.gridY != null)
        .map((placement) => {
          const avail = availabilityMap.get(placement.id);
          const status = getStatus(placement, avail);
          const label = statusLabel(status);
          const isDragging = draggingId === placement.id;
          const isInMoveMode = moveMode === placement.id;

          const cellClasses = [
            styles.cell,
            cellStyleClass(status),
            isDragging ? styles.cellDragging : '',
            isInMoveMode ? styles.cellMoveMode : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={placement.id}
              role="button"
              tabIndex={0}
              className={cellClasses}
              style={{
                gridColumn: `${(placement.gridX ?? 0) + 1} / span ${placement.gridWidth ?? 1}`,
                gridRow: `${(placement.gridY ?? 0) + 1} / span ${placement.gridHeight ?? 1}`,
                width: (placement.gridWidth ?? 1) * CELL_SIZE,
                height: (placement.gridHeight ?? 1) * CELL_SIZE,
              }}
              title={placement.name}
              aria-label={`${placement.name} — ${label}${avail ? `, ${avail.remainingCapacity} of ${avail.maxConcurrentBookings} available` : ''}`}
              draggable={!placement.isArchived}
              onDragStart={(e) => handleDragStart(e, placement.id)}
              onDragEnd={handleDragEnd}
              onClick={() => onPlacementClick(placement)}
              onKeyDown={(e) => handleKeyDown(e, placement)}
            >
              <span className={styles.grabHandle} aria-hidden="true">⠿</span>
              <span className={styles.cellName}>{placement.name}</span>
              <span className={styles.cellStatus}>{label}</span>
              {avail && (
                <span className={styles.cellStatus}>
                  {avail.remainingCapacity}/{avail.maxConcurrentBookings}
                </span>
              )}
            </div>
          );
        })}

      {/* Accessibility live region */}
      <div
        className={styles.liveRegion}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>
    </div>
  );
});
