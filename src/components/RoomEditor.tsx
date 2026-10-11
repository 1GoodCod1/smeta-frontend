import { Plus, Trash2 } from 'lucide-react';
import type { Room } from '../types';

type Props = {
  rooms: Room[];
  labels: { title: string; add: string; room: string; width: string; length: string; area: string; remove: string };
  onChange: (rooms: Room[]) => void;
};

export function RoomEditor({ rooms, labels, onChange }: Props) {
  const update = (id: string, key: 'name' | 'width' | 'height', value: string) => {
    const parsed = Number(value);
    onChange(rooms.map((room) => room.id === id
      ? { ...room, [key]: key === 'name' ? value : Math.min(1_000, Math.max(0, Number.isFinite(parsed) ? parsed : 0)) }
      : room));
  };

  const add = () => onChange([
    ...rooms,
    { id: crypto.randomUUID(), name: `${labels.room} ${rooms.length + 1}`, width: 4, height: 4 },
  ]);

  return (
    <section className="form-section">
      <div className="section-heading">
        <h3>{labels.title}</h3>
        <button className="icon-text-button" type="button" onClick={add}>
          <Plus size={16} aria-hidden="true" /> {labels.add}
        </button>
      </div>
      <div className="rooms-table">
        {rooms.map((room) => (
          <div className="room-row" key={room.id}>
            <input aria-label={labels.room} value={room.name} onChange={(e) => update(room.id, 'name', e.target.value)} />
            <label><span>{labels.width}</span><input type="number" min="0" max="1000" step="0.1" value={room.width} onChange={(e) => update(room.id, 'width', e.target.value)} /></label>
            <label><span>{labels.length}</span><input type="number" min="0" max="1000" step="0.1" value={room.height} onChange={(e) => update(room.id, 'height', e.target.value)} /></label>
            <strong>{(room.width * room.height).toFixed(1)} m²</strong>
            <button className="icon-button" type="button" title={labels.remove} onClick={() => onChange(rooms.filter((item) => item.id !== room.id))}>
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
