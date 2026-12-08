import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import Flag from './Flag';
import { countries } from '../data/countries';
import { useT } from '../i18n';

function Row({ id, index, onRemove }: { id: string; index: number; onRemove: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const { t, countryName } = useT();

  return (
    <div
      ref={setNodeRef}
      className="row"
      style={{
        // Solo se mueve en vertical
        transform: transform ? `translate3d(0, ${Math.round(transform.y)}px, 0)` : undefined,
        transition,
        position: 'relative',
        zIndex: isDragging ? 10 : undefined,
        background: isDragging ? '#f3f4f6' : 'transparent',
        boxShadow: isDragging ? '0 4px 14px rgba(0,0,0,0.2)' : undefined,
      }}
    >
      <span style={{ width: 24, color: '#888' }}>{index + 1}</span>
      <Flag code={countries[id]?.flag ?? id} />
      <span style={{ flex: 1 }}>{countryName(id)}</span>
      <button className="btn btn-danger btn-icon" title={t.remove} onClick={() => onRemove(id)}>
        ✕
      </button>
      <span
        {...attributes}
        {...listeners}
        title={t.dragToReorder}
        style={{
          cursor: 'grab',
          touchAction: 'none', // necesario para arrastrar con el dedo en táctil
          userSelect: 'none',
          fontSize: '1.5rem',
          padding: '0 8px',
          color: '#666',
        }}
      >
        ☰
      </span>
    </div>
  );
}

type Props = {
  queue: string[];
  onReorder: (from: number, to: number) => void;
  onRemove: (id: string) => void;
};

export default function SortableQueue({ queue, onReorder, onRemove }: Props) {
  const sensors = useSensors(
    // distance: 4 evita que un simple clic en el asa se tome por un arrastre
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(queue.indexOf(String(active.id)), queue.indexOf(String(over.id)));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={queue} strategy={verticalListSortingStrategy}>
        {queue.map((id, i) => (
          <Row key={id} id={id} index={i} onRemove={onRemove} />
        ))}
      </SortableContext>
    </DndContext>
  );
}