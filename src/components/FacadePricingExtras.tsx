import { Package, Truck } from 'lucide-react';
import type { Locale } from '../types';
import {
  facadeLumpSumRelevant,
  facadeModulesWithLumpSums,
  facadeRound,
  getFacadeProject,
  type FacadeLumpSumKey,
  type FacadeProject,
} from '../facade';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
  variant: 'card' | 'handover-only';
};

const LUMP_SUM_COPY: Record<FacadeLumpSumKey, { ru: string; ro: string }> = {
  facadeSystemQuoteCost: {
    ru: 'Материалы по предложению',
    ro: 'Materiale conform ofertei',
  },
  scaffoldingTransportCost: {
    ru: 'Леса: аренда и доставка',
    ro: 'Schelă: chirie și transport',
  },
  facadeDisposalCost: {
    ru: 'Вывоз отходов',
    ro: 'Evacuare deșeuri',
  },
};

export function FacadePricingExtras({ locale, diagnostic, onApplyDiagnostic, variant }: Props) {
  const ru = locale === 'ru';
  const project = getFacadeProject(diagnostic.facadeProject, locale, diagnostic);

  const commit = (nextDiagnostic: Record<string, unknown>, nextProject: FacadeProject = project) => {
    onApplyDiagnostic({
      ...nextDiagnostic,
      facadeProject: nextProject,
      enabledWorkModules: facadeModulesWithLumpSums(nextProject, nextDiagnostic),
    });
  };
  const setCost = (key: FacadeLumpSumKey, value: number) => {
    commit({ ...diagnostic, [key]: value });
  };
  const patchProject = (patch: Partial<FacadeProject>) => {
    const nextProject = { ...project, ...patch };
    commit({ ...diagnostic, facadeProject: nextProject }, nextProject);
  };

  const lumpKeys = (Object.keys(LUMP_SUM_COPY) as FacadeLumpSumKey[]).filter((key) =>
    facadeLumpSumRelevant(key, project),
  );

  if (variant === 'handover-only') {
    const on = project.handoverIncluded;
    return (
      <div className="facade-handover fp-handover">
        <div className="fp-handover-copy">
          <strong>{ru ? 'Приёмка и передача' : 'Control și predare'}</strong>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={ru ? 'Приёмка и передача' : 'Control și predare'}
          className={`switch ${on ? 'on' : ''}`}
          onClick={() => patchProject({ handoverIncluded: !on })}
        >
          <span />
          <b>{on ? (ru ? 'Да' : 'Da') : ru ? 'Нет' : 'Nu'}</b>
        </button>
      </div>
    );
  }

  if (lumpKeys.length === 0) return null;

  return (
    <article className="facade-card fp-lump-card">
      <header className="facade-card-head">
        <div>
          <h2>{ru ? 'Разовые расходы' : 'Cheltuieli unice'}</h2>
        </div>
        <span className="fp-lump-badge">
          <Truck size={14} />
          {lumpKeys.length}
        </span>
      </header>
      <div className="fp-lump-grid">
        {lumpKeys.map((key) => {
          const copy = LUMP_SUM_COPY[key];
          const value = num(diagnostic[key]);
          return (
            <label className={`fp-lump-tile${value > 0 ? ' filled' : ''}`} key={key}>
              <span className="fp-lump-tile-icon">
                <Package size={16} />
              </span>
              <span className="fp-lump-tile-text">
                <b>{ru ? copy.ru : copy.ro}</b>
              </span>
              <span className="fp-lump-tile-input">
                <input
                  type="number"
                  min="0"
                  max="100000000"
                  step="0.01"
                  value={value || ''}
                  placeholder="0"
                  onChange={(event) => setCost(key, bounded(event.target.value, 100000000))}
                />
                <i>MDL</i>
              </span>
            </label>
          );
        })}
      </div>
    </article>
  );
}

function bounded(raw: string, max: number): number {
  const value = Number(raw);
  return Number.isFinite(value) ? facadeRound(Math.max(0, Math.min(max, value))) : 0;
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}
