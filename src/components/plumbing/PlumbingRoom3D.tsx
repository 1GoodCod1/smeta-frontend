import { useMemo, useState } from 'react';
import { FIXTURE_CONNECTIONS, PLUMBING_LABELS, type PlumbingFixtureType, type PlumbingZone } from '../../plumbing';
import type { Locale } from '../../types';
import { PLUMBING_MODELS, PLUMBING_ROOMS, PLUMBING_ROOM_SIZE } from './plumbingRoomModels';

const ISO = { angle: 36, tilt: 58 };

export function PlumbingRoom3D({ zone, locale }: { zone: PlumbingZone; locale: Locale }) {
  const ru = locale === 'ru';
  const labels = PLUMBING_LABELS[locale];
  const [open, setOpen] = useState(true);
  const [angle, setAngle] = useState(ISO.angle);
  const [tilt, setTilt] = useState(ISO.tilt);

  const surface = zone.type === 'kitchen' ? 'wood' : zone.type === 'technical' ? 'concrete' : 'tile';
  const types = useMemo(() => {
    const seen = new Set<PlumbingFixtureType>();
    zone.fixtures.forEach((item) => { if (item.count > 0) seen.add(item.type); });
    return [...seen];
  }, [zone.fixtures]);

  const totals = useMemo(() => zone.fixtures.reduce((sum, item) => {
    const connections = FIXTURE_CONNECTIONS[item.type];
    return {
      count: sum.count + item.count,
      water: sum.water + (item.includeConnections ? connections.water * item.count : 0),
      drain: sum.drain + (item.includeConnections ? connections.drain * item.count : 0),
      mixers: sum.mixers + (item.includeMixer ? item.count : 0),
    };
  }, { count: 0, water: 0, drain: 0, mixers: 0 }), [zone.fixtures]);

  const parts = [...PLUMBING_ROOMS[surface], ...types.flatMap((type) => PLUMBING_MODELS[type])];
  const planView = tilt < 10;
  const description = types.length
    ? types.map((type) => labels.fixtures[type]).join(', ')
    : (ru ? 'помещение без приборов' : 'încăpere fără obiecte');

  return (
    <section className="plumbing-room3d" aria-label={ru ? '3D-вид помещения' : 'Vizualizare 3D a încăperii'}>
      <header className="plumbing-room3d-head">
        <strong>{ru ? '3D-вид помещения' : 'Vizualizare 3D'}</strong>
        {open && (
          <div className="plumbing-room3d-views" role="group" aria-label={ru ? 'Вид' : 'Vedere'}>
            <button type="button" className={planView ? '' : 'active'} aria-pressed={!planView} onClick={() => { setTilt(ISO.tilt); setAngle(ISO.angle); }}>3D</button>
            <button type="button" className={planView ? 'active' : ''} aria-pressed={planView} onClick={() => { setTilt(0); setAngle(0); }}>{ru ? 'План' : 'Plan'}</button>
          </div>
        )}
        <button type="button" className="plumbing-room3d-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? (ru ? 'Свернуть' : 'Restrânge') : (ru ? 'Показать' : 'Afișează')}
        </button>
      </header>

      {open && (
        <>
          <div className="plumbing-room3d-stage" role="img" aria-label={`${zone.name}: ${description}`}>
            <div
              className="plumbing-room3d-scene"
              style={{
                width: PLUMBING_ROOM_SIZE.w,
                height: PLUMBING_ROOM_SIZE.d,
                transform: `rotateX(${tilt}deg) rotateZ(${angle}deg) scale3d(var(--room-scale), var(--room-scale), var(--room-scale)) translateZ(-50px)`,
              }}
            >
              {parts.map((part, index) => (
                <div key={index} className="plumbing-room3d-part" style={part.style}>
                  {part.faces.map((faceStyle, faceIndex) => <div key={faceIndex} className="plumbing-room3d-face" style={faceStyle} />)}
                </div>
              ))}
            </div>
            {!types.length && <p className="plumbing-room3d-empty">{ru ? 'Добавьте прибор — он появится в комнате' : 'Adăugați un obiect — va apărea în încăpere'}</p>}
          </div>

          <footer className="plumbing-room3d-foot">
            <label className="plumbing-room3d-range">
              <span>{ru ? 'Поворот' : 'Rotire'}</span>
              <input type="range" min="0" max="90" step="1" value={angle} onChange={(event) => setAngle(Number(event.target.value))} />
            </label>
            <dl className="plumbing-room3d-totals">
              <div><dt>{ru ? 'Приборов' : 'Obiecte'}</dt><dd>{totals.count}</dd></div>
              <div><dt>{ru ? 'Вода' : 'Apă'}</dt><dd>{totals.water}</dd></div>
              <div><dt>{ru ? 'Слив' : 'Scurgere'}</dt><dd>{totals.drain}</dd></div>
              <div><dt>{ru ? 'Смесители' : 'Baterii'}</dt><dd>{totals.mixers}</dd></div>
            </dl>
          </footer>
        </>
      )}
    </section>
  );
}
