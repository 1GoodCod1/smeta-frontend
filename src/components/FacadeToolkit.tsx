import {
  Building2,
  Calculator,
  Check,
  ChevronRight,
  ClipboardCheck,
  Layers3,
  Paintbrush,
  Ruler,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BlueprintConfig, Locale } from '../types';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  workModules: BlueprintConfig['workModules'];
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
};

const PACKAGES = {
  etics: [
    'scaffolding', 'preparation', 'repairs', 'insulation', 'mesh', 'slopes',
    'decorative_plaster', 'plinth', 'window_sills', 'facade_drip_edge', 'handover',
  ],
  renovation: [
    'scaffolding', 'facade_demolition', 'preparation', 'repairs', 'slopes',
    'painting', 'window_sills', 'facade_drip_edge', 'handover',
  ],
  finish: [
    'scaffolding', 'preparation', 'repairs', 'mesh', 'slopes',
    'decorative_plaster', 'painting', 'window_sills', 'facade_drip_edge', 'handover',
  ],
} as const;

function positive(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function enabledModules(diagnostic: Record<string, unknown>): string[] {
  return Array.isArray(diagnostic.enabledWorkModules)
    ? diagnostic.enabledWorkModules.filter((key): key is string => typeof key === 'string')
    : [];
}

export function FacadeToolkit({ locale, diagnostic, workModules, onApplyDiagnostic }: Props) {
  const isRu = locale === 'ru';
  const [activeTab, setActiveTab] = useState<'quantities' | 'packages' | 'audit'>('quantities');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [facadeLengthM, setFacadeLengthM] = useState(0);
  const [facadeHeightM, setFacadeHeightM] = useState(0);
  const [openingsAreaM2, setOpeningsAreaM2] = useState(0);
  const [scaffoldLengthM, setScaffoldLengthM] = useState(0);
  const [scaffoldHeightM, setScaffoldHeightM] = useState(0);
  const [eticsAreaM2, setEticsAreaM2] = useState(0);
  const [insulationThicknessCm, setInsulationThicknessCm] = useState(0);
  const [dowelsPerM2, setDowelsPerM2] = useState(0);
  const [meshReservePct, setMeshReservePct] = useState(0);

  const grossFacadeArea = round(facadeLengthM * facadeHeightM);
  const netFacadeArea = round(Math.max(0, grossFacadeArea - openingsAreaM2));
  const scaffoldArea = round(scaffoldLengthM * scaffoldHeightM);
  const insulationVolume = round(eticsAreaM2 * insulationThicknessCm / 100);
  const dowelQty = Math.ceil(eticsAreaM2 * dowelsPerM2);
  const meshArea = round(eticsAreaM2 * (1 + meshReservePct / 100));

  const moduleLabels = useMemo(
    () => new Map((workModules ?? []).map((module) => [module.key, module.label])),
    [workModules],
  );

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const applyValues = (moduleKeys: string[], patch: Record<string, number>, message: string) => {
    const nextEnabled = Array.from(new Set([...enabledModules(diagnostic), ...moduleKeys]));
    onApplyDiagnostic({ ...diagnostic, ...patch, enabledWorkModules: nextEnabled });
    showFeedback(message);
  };

  const applyFacadeArea = () => {
    if (netFacadeArea <= 0) return;
    onApplyDiagnostic({ ...diagnostic, facadeArea: netFacadeArea });
    showFeedback(isRu
      ? `Чистая площадь фасада установлена: ${netFacadeArea} м². Проёмы вычтены один раз.`
      : `Suprafața netă a fațadei a fost setată: ${netFacadeArea} m². Golurile au fost scăzute o singură dată.`);
  };

  const applyScaffolding = () => {
    if (scaffoldArea <= 0) return;
    applyValues(
      ['scaffolding'],
      { scaffoldingArea: scaffoldArea },
      isRu
        ? `Добавлено ${scaffoldArea} м² монтажной площади лесов. Аренда и транспорт вводятся по фактической стоимости.`
        : `S-au adăugat ${scaffoldArea} m² de schelă. Chiria și transportul se introduc la cost real.`,
    );
  };

  const applyEtics = () => {
    if (eticsAreaM2 <= 0 || insulationThicknessCm <= 0) return;
    applyValues(
      ['insulation', 'mesh'],
      {
        facadeArea: eticsAreaM2,
        insulationThicknessCm,
        dowelQty,
        meshArea,
      },
      isRu
        ? `Добавлена система ETICS: ${eticsAreaM2} м², ${insulationVolume} м³ утеплителя, ${dowelQty} дюбелей и ${meshArea} м² сетки.`
        : `Sistem ETICS adăugat: ${eticsAreaM2} m², ${insulationVolume} m³ izolație, ${dowelQty} dibluri și ${meshArea} m² plasă.`,
    );
  };

  const addPackage = (key: keyof typeof PACKAGES) => {
    const packageModules = [...PACKAGES[key]];
    const nextEnabled = Array.from(new Set([...enabledModules(diagnostic), ...packageModules]));
    onApplyDiagnostic({ ...diagnostic, enabledWorkModules: nextEnabled });
    showFeedback(isRu
      ? `Добавлено разделов: ${packageModules.length}. Объёмы и цены необходимо заполнить по замерам, проекту и предложениям.`
      : `Secțiuni adăugate: ${packageModules.length}. Cantitățile și prețurile se completează din măsurători, proiect și oferte.`);
  };

  return (
    <section className="paving-toolkit-container construction-toolkit-container facade-toolkit-container" aria-label={isRu ? 'Инструменты фасадной сметы' : 'Instrumente deviz fațadă'}>
      <div className="toolkit-header">
        <div className="toolkit-title-group">
          <div className="toolkit-icon-badge"><Building2 size={20} /></div>
          <div>
            <h3>{isRu ? 'Инструменты фасадной сметы' : 'Instrumente pentru devizul de fațadă'}</h3>
            <p>{isRu ? 'Чистая площадь, леса и ETICS по подтверждённым размерам' : 'Suprafață netă, schelă și ETICS din dimensiuni confirmate'}</p>
          </div>
        </div>
        <div className="toolkit-tabs">
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'quantities' ? 'active' : ''}`} onClick={() => setActiveTab('quantities')}>
            <Calculator size={16} /><span>{isRu ? 'Расчёт объёмов' : 'Calcul cantități'}</span>
          </button>
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'packages' ? 'active' : ''}`} onClick={() => setActiveTab('packages')}>
            <Layers3 size={16} /><span>{isRu ? 'Состав работ' : 'Seturi de lucrări'}</span>
          </button>
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
            <ShieldCheck size={16} /><span>{isRu ? 'Контроль сметы' : 'Control deviz'}</span>
          </button>
        </div>
      </div>

      {feedback && <div className="toolkit-feedback-toast" role="status"><Check size={16} /><span>{feedback}</span></div>}

      {activeTab === 'quantities' && (
        <div className="toolkit-body">
          <div className="construction-calculators-grid facade-calculators-grid">
            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading">
                <span className="professional-card-icon"><Ruler size={18} /></span>
                <div>
                  <h4>{isRu ? 'Чистая площадь фасада' : 'Suprafața netă a fațadei'}</h4>
                  <p>{isRu ? 'Длина фасадов × высота − площадь проёмов' : 'Lungimea fațadelor × înălțime − goluri'}</p>
                </div>
              </div>
              <div className="facade-three-fields professional-input-zone">
                <NumberInput label={isRu ? 'Длина, м' : 'Lungime, m'} value={facadeLengthM} step={0.1} onChange={setFacadeLengthM} />
                <NumberInput label={isRu ? 'Высота, м' : 'Înălțime, m'} value={facadeHeightM} step={0.1} onChange={setFacadeHeightM} />
                <NumberInput label={isRu ? 'Проёмы, м²' : 'Goluri, m²'} value={openingsAreaM2} step={0.1} onChange={setOpeningsAreaM2} />
              </div>
              <div className="construction-result">
                <span>{netFacadeArea} м²</span>
                <small>{isRu ? `Валовая площадь: ${grossFacadeArea} м²` : `Suprafață brută: ${grossFacadeArea} m²`}</small>
              </div>
              <button type="button" className="addon-apply-btn" disabled={netFacadeArea <= 0} onClick={applyFacadeArea}>
                <Check size={16} />{isRu ? 'Применить площадь' : 'Aplică suprafața'}
              </button>
            </article>

            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading">
                <span className="professional-card-icon"><Building2 size={18} /></span>
                <div>
                  <h4>{isRu ? 'Площадь строительных лесов' : 'Suprafața schelei'}</h4>
                  <p>{isRu ? 'Фронт установки × фактическая рабочая высота' : 'Frontul montat × înălțimea reală de lucru'}</p>
                </div>
              </div>
              <div className="toolkit-field-row-double professional-input-zone">
                <NumberInput label={isRu ? 'Фронт, м' : 'Front, m'} value={scaffoldLengthM} step={0.1} onChange={setScaffoldLengthM} />
                <NumberInput label={isRu ? 'Высота, м' : 'Înălțime, m'} value={scaffoldHeightM} step={0.1} onChange={setScaffoldHeightM} />
              </div>
              <div className="construction-result">
                <span>{scaffoldArea} м²</span>
                <small>{isRu ? 'Без автоматического пересчёта аренды и перестановок' : 'Fără conversii automate pentru chirie sau remutări'}</small>
              </div>
              <button type="button" className="addon-apply-btn" disabled={scaffoldArea <= 0} onClick={applyScaffolding}>
                <Check size={16} />{isRu ? 'Добавить леса' : 'Adaugă schela'}
              </button>
            </article>

            <article className="construction-calculator-card professional-calculator-card facade-etics-card">
              <div className="construction-card-heading">
                <span className="professional-card-icon"><Layers3 size={18} /></span>
                <div>
                  <h4>{isRu ? 'Система утепления ETICS' : 'Sistem termoizolant ETICS'}</h4>
                  <p>{isRu ? 'Утеплитель, дюбели и армирующая сетка считаются раздельно' : 'Izolația, diblurile și plasa se calculează separat'}</p>
                </div>
              </div>
              <div className="construction-four-fields facade-etics-fields professional-input-zone">
                <NumberInput label={isRu ? 'Площадь, м²' : 'Suprafață, m²'} value={eticsAreaM2} step={0.1} onChange={setEticsAreaM2} />
                <NumberInput label={isRu ? 'Толщина, см' : 'Grosime, cm'} value={insulationThicknessCm} step={1} onChange={setInsulationThicknessCm} />
                <NumberInput label={isRu ? 'Дюбелей/м²' : 'Dibluri/m²'} value={dowelsPerM2} step={0.1} onChange={setDowelsPerM2} />
                <NumberInput label={isRu ? 'Запас сетки, %' : 'Rezervă plasă, %'} value={meshReservePct} step={1} onChange={setMeshReservePct} />
              </div>
              <div className="construction-result facade-etics-result">
                <span>{insulationVolume} м³</span>
                <small>{isRu ? `${dowelQty} дюбелей · ${meshArea} м² сетки` : `${dowelQty} dibluri · ${meshArea} m² plasă`}</small>
              </div>
              <button type="button" className="addon-apply-btn" disabled={eticsAreaM2 <= 0 || insulationThicknessCm <= 0} onClick={applyEtics}>
                <Check size={16} />{isRu ? 'Добавить ETICS' : 'Adaugă ETICS'}
              </button>
            </article>
          </div>
          <p className="construction-toolkit-note">
            {isRu
              ? 'Проёмы вычитаются только в калькуляторе чистой площади. Плотность креплений и запас сетки задаёт сметчик по проекту системы; по умолчанию они равны нулю. Цены материалов не подставляются.'
              : 'Golurile se scad numai în calculatorul suprafeței nete. Densitatea fixărilor și rezerva plasei sunt introduse de devizier; implicit sunt zero. Prețurile nu se completează automat.'}
          </p>
        </div>
      )}

      {activeTab === 'packages' && (
        <div className="toolkit-body">
          <div className="construction-packages-grid facade-packages-grid">
            <PackageCard icon={<Layers3 size={19} />} title={isRu ? 'Полная система ETICS' : 'Sistem ETICS complet'} description={isRu ? 'Подготовка, утепление, армирование и фасадные детали' : 'Pregătire, izolație, armare și detalii'} modules={PACKAGES.etics} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă setul'} onApply={() => addPackage('etics')} />
            <PackageCard icon={<Wrench size={19} />} title={isRu ? 'Ремонт и покраска' : 'Reparație și vopsire'} description={isRu ? 'Демонтаж слабого слоя, ремонт основания и окраска' : 'Demontare, reparația suportului și vopsire'} modules={PACKAGES.renovation} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă setul'} onApply={() => addPackage('renovation')} />
            <PackageCard icon={<Paintbrush size={19} />} title={isRu ? 'Новая декоративная отделка' : 'Finisaj decorativ nou'} description={isRu ? 'Основание, армирование, декоративный слой и окраска' : 'Suport, armare, strat decorativ și vopsire'} modules={PACKAGES.finish} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă setul'} onApply={() => addPackage('finish')} />
          </div>
          <p className="construction-toolkit-note">
            {isRu ? 'Наборы включают только разделы работ. Они не задают площадь, толщину, расход материалов, цены или необходимость лесов для конкретного объекта.' : 'Seturile activează doar secțiunile. Nu stabilesc suprafața, grosimea, consumurile, prețurile sau necesitatea schelei.'}
          </p>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="toolkit-body">
          <div className="guide-container construction-guide-grid">
            <AuditCard icon={<ClipboardCheck size={18} />} title={isRu ? 'Основание и подготовка' : 'Suport și pregătire'} items={isRu
              ? ['Зафиксируйте чистую площадь после вычета проёмов.', 'Отдельно измерьте демонтаж слабой штукатурки и локальный ремонт.', 'Совместимость грунта, клея и основания подтверждается системой производителя.']
              : ['Fixați suprafața netă după scăderea golurilor.', 'Măsurați separat demolarea și reparațiile locale.', 'Compatibilitatea grundului, adezivului și suportului se verifică în sistem.']} />
            <AuditCard icon={<Layers3 size={18} />} title={isRu ? 'Комплектность ETICS' : 'Componența ETICS'} items={isRu
              ? ['Утеплитель считается по площади и проектной толщине.', 'Клей, механические крепления и армирующий слой учитываются раздельно.', 'Плотность дюбелей и нахлёсты сетки не должны быть скрытыми нормативами.']
              : ['Izolația se calculează din suprafață și grosimea proiectată.', 'Adezivul, fixările și stratul armat sunt poziții separate.', 'Densitatea diblurilor și suprapunerile nu sunt norme ascunse.']} />
            <AuditCard icon={<ShieldCheck size={18} />} title={isRu ? 'Проёмы и защита от воды' : 'Goluri și protecția la apă'} items={isRu
              ? ['Откосы, угловые профили и контуры проёмов измеряются в погонных метрах.', 'Наружные отливы и верхний капельник считаются отдельно.', 'Сопряжения должны отводить воду наружу и согласовываться с фасадной системой.']
              : ['Glafurile verticale, colțarele și contururile se măsoară în metri.', 'Glafurile exterioare și picurătorul superior sunt poziții separate.', 'Racordurile trebuie să evacueze apa spre exterior.']} />
            <AuditCard icon={<Building2 size={18} />} title={isRu ? 'Доступ и приёмка' : 'Acces și recepție'} items={isRu
              ? ['Площадь лесов берётся по реально закрываемому рабочему фронту.', 'Аренда, транспорт, сетки и защита пешеходов вводятся фактической стоимостью.', 'Перед сдачей проверяются слои, детали, дефекты и исполнительные документы.']
              : ['Schela se măsoară pe frontul real acoperit.', 'Chiria, transportul și protecțiile se introduc la cost real.', 'La recepție se verifică straturile, detaliile și documentele.']} />
          </div>
        </div>
      )}
    </section>
  );
}

function NumberInput({ label, value, step, onChange }: { label: string; value: number; step: number; onChange: (value: number) => void }) {
  return (
    <label className="toolkit-input-label">
      <span>{label}</span>
      <input type="number" min="0" step={step} value={value} onChange={(event) => onChange(positive(Number(event.target.value)))} />
    </label>
  );
}

function PackageCard({ icon, title, description, modules, moduleLabels, action, onApply }: { icon: React.ReactNode; title: string; description: string; modules: readonly string[]; moduleLabels: Map<string, string>; action: string; onApply: () => void }) {
  return (
    <article className="preset-card">
      <div>
        <div className="construction-card-heading">{icon}<div><h4>{title}</h4><p>{description}</p></div></div>
        <ul className="construction-package-modules">
          {modules.map((key) => <li key={key}>{moduleLabels.get(key) ?? key}</li>)}
        </ul>
      </div>
      <button type="button" className="preset-apply-btn" onClick={onApply}><span>{action}</span><ChevronRight size={16} /></button>
    </article>
  );
}

function AuditCard({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <article className="guide-card">
      <h5 className="solar-audit-heading">{icon}<span>{title}</span></h5>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </article>
  );
}
