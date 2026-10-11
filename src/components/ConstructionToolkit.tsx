import {
  Building2,
  Calculator,
  Check,
  ChevronRight,
  Layers3,
  Ruler,
  ShieldCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BlueprintConfig, Locale } from '../types';
import { SelectField } from './SelectField';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  workModules: BlueprintConfig['workModules'];
  onApplyDiagnostic: (value: Record<string, unknown>) => void;
};

type ConcreteTarget = 'foundations' | 'ground_floor' | 'slabs' | 'retaining_walls';
type ExcavationTarget = 'mechanicalExcavationM3' | 'manualExcavationM3';
type MasonryTarget = 'exteriorMasonryM3' | 'interiorMasonryM3';

const CONCRETE_TARGETS: Record<ConcreteTarget, { moduleKey: string; fieldKey: string }> = {
  foundations: { moduleKey: 'foundations', fieldKey: 'foundationConcreteM3' },
  ground_floor: { moduleKey: 'ground_floor', fieldKey: 'groundFloorConcreteM3' },
  slabs: { moduleKey: 'slabs', fieldKey: 'slabConcreteM3' },
  retaining_walls: { moduleKey: 'retaining_walls', fieldKey: 'retainingWallConcreteM3' },
};

const PACKAGES = {
  house: [
    'engineering', 'site_setup', 'site_clearance', 'excavation', 'subbase', 'foundations',
    'waterproofing', 'drainage', 'ground_floor', 'masonry', 'roof_structure',
    'rough_utilities', 'quality_control', 'equipment', 'logistics', 'handover',
  ],
  frame: [
    'engineering', 'site_setup', 'excavation', 'subbase', 'foundations', 'basement',
    'waterproofing', 'ground_floor', 'concrete_frame', 'slabs', 'stairs',
    'quality_control', 'equipment', 'logistics', 'handover',
  ],
  reconstruction: [
    'engineering', 'site_setup', 'demolition', 'excavation', 'foundations', 'masonry',
    'quality_control', 'equipment', 'logistics', 'handover',
  ],
} as const;

function positive(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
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

export function ConstructionToolkit({ locale, diagnostic, workModules, onApplyDiagnostic }: Props) {
  const isRu = locale === 'ru';
  const [activeTab, setActiveTab] = useState<'quantities' | 'packages' | 'guide'>('quantities');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [excavationArea, setExcavationArea] = useState(0);
  const [excavationDepth, setExcavationDepth] = useState(0);
  const [excavationTarget, setExcavationTarget] = useState<ExcavationTarget>('mechanicalExcavationM3');

  const [concreteTarget, setConcreteTarget] = useState<ConcreteTarget>('foundations');
  const [concreteArea, setConcreteArea] = useState(0);
  const [concreteThicknessCm, setConcreteThicknessCm] = useState(0);

  const [masonryTarget, setMasonryTarget] = useState<MasonryTarget>('exteriorMasonryM3');
  const [wallLength, setWallLength] = useState(0);
  const [wallHeight, setWallHeight] = useState(0);
  const [wallThicknessCm, setWallThicknessCm] = useState(0);
  const [openingArea, setOpeningArea] = useState(0);

  const excavationVolume = round(excavationArea * excavationDepth);
  const concreteVolume = round(concreteArea * concreteThicknessCm / 100);
  const grossWallArea = round(wallLength * wallHeight);
  const netWallArea = round(Math.max(0, grossWallArea - openingArea));
  const masonryVolume = round(netWallArea * wallThicknessCm / 100);

  const moduleLabels = useMemo(
    () => new Map((workModules ?? []).map((module) => [module.key, module.label])),
    [workModules],
  );

  const showFeedback = (message: string) => {
    setFeedback(message);
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const applyModuleValue = (moduleKey: string, patch: Record<string, number>, message: string) => {
    const nextEnabled = Array.from(new Set([...enabledModules(diagnostic), moduleKey]));
    onApplyDiagnostic({ ...diagnostic, ...patch, enabledWorkModules: nextEnabled });
    showFeedback(message);
  };

  const applyExcavation = () => {
    if (excavationVolume <= 0) return;
    applyModuleValue(
      'excavation',
      { [excavationTarget]: excavationVolume },
      isRu
        ? `Добавлено ${excavationVolume} м³ выемки. Вывоз, обратная засыпка и уплотнение заполняются отдельно.`
        : `S-au adăugat ${excavationVolume} m³ de excavație. Transportul și umplutura se completează separat.`,
    );
  };

  const applyConcrete = () => {
    if (concreteVolume <= 0) return;
    const target = CONCRETE_TARGETS[concreteTarget];
    applyModuleValue(
      target.moduleKey,
      { [target.fieldKey]: concreteVolume },
      isRu
        ? `Добавлено ${concreteVolume} м³ бетона. Опалубка и арматура не рассчитаны автоматически.`
        : `S-au adăugat ${concreteVolume} m³ de beton. Cofrajul și armătura nu au fost calculate automat.`,
    );
  };

  const applyMasonry = () => {
    if (masonryVolume <= 0) return;
    applyModuleValue(
      'masonry',
      { [masonryTarget]: masonryVolume },
      isRu
        ? `Добавлено ${masonryVolume} м³ кладки по чистой площади ${netWallArea} м².`
        : `S-au adăugat ${masonryVolume} m³ de zidărie pentru suprafața netă de ${netWallArea} m².`,
    );
  };

  const addPackage = (key: keyof typeof PACKAGES) => {
    const packageModules = [...PACKAGES[key]];
    const nextEnabled = Array.from(new Set([...enabledModules(diagnostic), ...packageModules]));
    onApplyDiagnostic({ ...diagnostic, enabledWorkModules: nextEnabled });
    showFeedback(isRu
      ? `Добавлено этапов: ${packageModules.length}. Объёмы и расценки необходимо заполнить по проекту.`
      : `Etape adăugate: ${packageModules.length}. Cantitățile și tarifele se completează din proiect.`);
  };

  return (
    <section className="paving-toolkit-container construction-toolkit-container" aria-label={isRu ? 'Инструменты строительной сметы' : 'Instrumente deviz construcții'}>
      <div className="toolkit-header">
        <div className="toolkit-title-group">
          <div className="toolkit-icon-badge"><Building2 size={20} /></div>
          <div>
            <h3>{isRu ? 'Инструменты строительной сметы' : 'Instrumente pentru devizul de construcții'}</h3>
            <p>{isRu ? 'Геометрические объёмы и наборы этапов без скрытых нормативов' : 'Cantități geometrice și seturi de etape fără norme ascunse'}</p>
          </div>
        </div>
        <div className="toolkit-tabs">
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'quantities' ? 'active' : ''}`} onClick={() => setActiveTab('quantities')}>
            <Calculator size={16} /><span>{isRu ? 'Расчёт объёмов' : 'Calcul cantități'}</span>
          </button>
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'packages' ? 'active' : ''}`} onClick={() => setActiveTab('packages')}>
            <Layers3 size={16} /><span>{isRu ? 'Наборы этапов' : 'Seturi de etape'}</span>
          </button>
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'guide' ? 'active' : ''}`} onClick={() => setActiveTab('guide')}>
            <ShieldCheck size={16} /><span>{isRu ? 'Контроль сметы' : 'Control deviz'}</span>
          </button>
        </div>
      </div>

      {feedback && <div className="toolkit-feedback-toast" role="status"><Check size={16} /><span>{feedback}</span></div>}

      {activeTab === 'quantities' && (
        <div className="toolkit-body">
          <div className="construction-calculators-grid">
            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading"><span className="professional-card-icon"><Ruler size={18} /></span><div><h4>{isRu ? 'Выемка грунта' : 'Volum excavație'}</h4><p>{isRu ? 'Площадь котлована × средняя глубина' : 'Suprafață × adâncime medie'}</p></div></div>
              <div className="calculator-inputs">
                <div className="toolkit-field-row-double">
                  <NumberInput label={isRu ? 'Площадь, м²' : 'Suprafață, m²'} value={excavationArea} onChange={setExcavationArea} />
                  <NumberInput label={isRu ? 'Глубина, м' : 'Adâncime, m'} value={excavationDepth} onChange={setExcavationDepth} />
                </div>
                <SelectField
                  className="toolkit-input-label"
                  label={isRu ? 'Способ разработки' : 'Tip excavație'}
                  value={excavationTarget}
                  options={[
                    { value: 'mechanicalExcavationM3', label: isRu ? 'Механизированная' : 'Mecanizată' },
                    { value: 'manualExcavationM3', label: isRu ? 'Ручная' : 'Manuală' },
                  ]}
                  onChange={(value) => setExcavationTarget(value as ExcavationTarget)}
                />
              </div>
              <Result value={`${excavationVolume} м³`} note={isRu ? 'Без автоматического увеличения на вывоз' : 'Fără majorare automată pentru transport'} />
              <ApplyButton disabled={excavationVolume <= 0} onClick={applyExcavation} label={isRu ? 'Добавить объём' : 'Adaugă cantitatea'} />
            </article>

            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading"><span className="professional-card-icon"><Layers3 size={18} /></span><div><h4>{isRu ? 'Монолитный бетон' : 'Volum beton monolit'}</h4><p>{isRu ? 'Площадь элемента × толщина' : 'Suprafață element × grosime'}</p></div></div>
              <div className="calculator-inputs">
                <SelectField
                  className="toolkit-input-label"
                  label={isRu ? 'Конструкция' : 'Element'}
                  value={concreteTarget}
                  options={[
                    { value: 'foundations', label: isRu ? 'Фундаменты' : 'Fundații' },
                    { value: 'ground_floor', label: isRu ? 'Плита по грунту' : 'Placă pe sol' },
                    { value: 'slabs', label: isRu ? 'Монолитное перекрытие' : 'Planșeu monolit' },
                    { value: 'retaining_walls', label: isRu ? 'Подпорная стена' : 'Zid de sprijin' },
                  ]}
                  onChange={(value) => setConcreteTarget(value as ConcreteTarget)}
                />
                <div className="toolkit-field-row-double">
                  <NumberInput label={isRu ? 'Площадь, м²' : 'Suprafață, m²'} value={concreteArea} onChange={setConcreteArea} />
                  <NumberInput label={isRu ? 'Толщина, см' : 'Grosime, cm'} value={concreteThicknessCm} onChange={setConcreteThicknessCm} />
                </div>
              </div>
              <Result value={`${concreteVolume} м³`} note={isRu ? 'Арматура и опалубка вводятся по проекту' : 'Armătura și cofrajul se introduc din proiect'} />
              <ApplyButton disabled={concreteVolume <= 0} onClick={applyConcrete} label={isRu ? 'Добавить бетон' : 'Adaugă betonul'} />
            </article>

            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading"><span className="professional-card-icon"><Building2 size={18} /></span><div><h4>{isRu ? 'Объём кладки' : 'Volum zidărie'}</h4><p>{isRu ? 'Чистая площадь стен × толщина' : 'Suprafață netă × grosime'}</p></div></div>
              <div className="calculator-inputs">
                <SelectField
                  className="toolkit-input-label"
                  label={isRu ? 'Тип стен' : 'Tip pereți'}
                  value={masonryTarget}
                  options={[
                    { value: 'exteriorMasonryM3', label: isRu ? 'Наружные стены' : 'Pereți exteriori' },
                    { value: 'interiorMasonryM3', label: isRu ? 'Внутренние стены' : 'Pereți interiori' },
                  ]}
                  onChange={(value) => setMasonryTarget(value as MasonryTarget)}
                />
                <div className="construction-four-fields">
                  <NumberInput label={isRu ? 'Длина, м' : 'Lungime, m'} value={wallLength} onChange={setWallLength} />
                  <NumberInput label={isRu ? 'Высота, м' : 'Înălțime, m'} value={wallHeight} onChange={setWallHeight} />
                  <NumberInput label={isRu ? 'Толщина, см' : 'Grosime, cm'} value={wallThicknessCm} onChange={setWallThicknessCm} />
                  <NumberInput label={isRu ? 'Проёмы к вычету, м²' : 'Goluri deductibile, m²'} value={openingArea} onChange={setOpeningArea} />
                </div>
              </div>
              <Result value={`${masonryVolume} м³`} note={isRu ? `Чистая площадь: ${netWallArea} м². Вычеты задаёт сметчик по применяемой норме.` : `Suprafață netă: ${netWallArea} m². Devizierul stabilește deducerile conform normei aplicate.`} />
              <ApplyButton disabled={masonryVolume <= 0} onClick={applyMasonry} label={isRu ? 'Добавить кладку' : 'Adaugă zidăria'} />
            </article>
          </div>
          <p className="construction-toolkit-note">{isRu ? 'Калькуляторы переносят только геометрически подтверждённый объём. Вывоз грунта, отходы, арматура, опалубка, техника и цены не подставляются автоматически.' : 'Calculatoarele transferă numai cantitatea geometrică. Transportul, deșeurile, armătura, cofrajul, utilajele și prețurile nu se completează automat.'}</p>
        </div>
      )}

      {activeTab === 'packages' && (
        <div className="toolkit-body">
          <div className="construction-packages-grid">
            <PackageCard title={isRu ? 'Частный дом — конструктив' : 'Casă individuală — structură'} description={isRu ? 'Подготовка, фундамент, плита, кладка, кровельная конструкция и внешние сети.' : 'Pregătire, fundații, placă, zidărie, structură acoperiș și rețele.'} modules={PACKAGES.house} moduleLabels={moduleLabels} button={isRu ? 'Добавить этапы' : 'Adaugă etapele'} onClick={() => addPackage('house')} />
            <PackageCard title={isRu ? 'Железобетонный каркас' : 'Cadru din beton armat'} description={isRu ? 'Фундаменты, подвал, каркас, перекрытия, лестницы, испытания и техника.' : 'Fundații, subsol, cadru, planșee, scări, încercări și utilaje.'} modules={PACKAGES.frame} moduleLabels={moduleLabels} button={isRu ? 'Добавить этапы' : 'Adaugă etapele'} onClick={() => addPackage('frame')} />
            <PackageCard title={isRu ? 'Реконструкция' : 'Reconstrucție'} description={isRu ? 'Обследование, организация, демонтаж, усиление, кладка и контроль.' : 'Ridicare, organizare, demolări, fundații, zidărie și control.'} modules={PACKAGES.reconstruction} moduleLabels={moduleLabels} button={isRu ? 'Добавить этапы' : 'Adaugă etapele'} onClick={() => addPackage('reconstruction')} />
          </div>
          <p className="construction-toolkit-note">{isRu ? 'Набор только включает подходящие чекбоксы и не удаляет уже выбранные работы. Количества остаются пустыми до ввода сметчиком.' : 'Setul doar activează etapele potrivite și nu elimină lucrările deja selectate. Cantitățile rămân goale până la completarea devizierului.'}</p>
        </div>
      )}

      {activeTab === 'guide' && (
        <div className="toolkit-body">
          <div className="guide-container construction-guide-grid">
            <Guide title={isRu ? 'Ресурсный метод' : 'Metoda de resurse'} items={isRu ? ['Количество каждой работы берётся из ведомости объёмов.', 'Материалы, труд и техника оцениваются отдельными позициями.', 'Цены подтверждаются текущими предложениями или актуальным каталогом, а не прошиваются в калькулятор.'] : ['Cantitatea fiecărei lucrări se preia din lista de cantități.', 'Materialele, manopera și utilajele se evaluează separat.', 'Prețurile se confirmă prin oferte curente sau catalog actual, nu se codifică în calculator.']} />
            <Guide title={isRu ? 'До расчёта' : 'Înainte de calcul'} items={isRu ? ['Проверьте актуальную геологию и отметки.', 'Используйте последнюю ревизию конструктивных чертежей.', 'Разделяйте проектные объёмы, запас и фактические затраты.'] : ['Verificați geologia și cotele actuale.', 'Folosiți ultima revizie a planșelor structurale.', 'Separați cantitățile, rezerva și costurile reale.']} />
            <Guide title={isRu ? 'Бетон и арматура' : 'Beton și armătură'} items={isRu ? ['Объём бетона берётся по геометрии элемента.', 'Масса арматуры — только из ведомости или модели.', 'Опалубка считается по площади контакта, а не по площади плиты.'] : ['Betonul se măsoară după geometria elementului.', 'Armătura se preia numai din extras sau model.', 'Cofrajul se măsoară pe suprafața de contact.']} />
            <Guide title={isRu ? 'Контроль итоговой сметы' : 'Controlul devizului final'} items={isRu ? ['Не дублируйте доставку в цене материала и логистике.', 'Проверяйте единицы: м², м³, кг, м, часы и штуки.', 'Фактические предложения должны иметь дату и поставщика.'] : ['Nu dublați transportul în material și logistică.', 'Verificați unitățile: m², m³, kg, m, ore și bucăți.', 'Ofertele reale trebuie să aibă dată și furnizor.']} />
          </div>
        </div>
      )}
    </section>
  );
}

function NumberInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label className="toolkit-input-label"><span>{label}</span><input type="number" min="0" step="any" value={value} onChange={(event) => onChange(positive(event.target.value))} /></label>;
}

function Result({ value, note }: { value: string; note: string }) {
  return <div className="construction-result"><span>{value}</span><small>{note}</small></div>;
}

function ApplyButton({ disabled, onClick, label }: { disabled: boolean; onClick: () => void; label: string }) {
  return <button type="button" className="addon-apply-btn" disabled={disabled} onClick={onClick}><Check size={16} /><span>{label}</span></button>;
}

function PackageCard({ title, description, modules, moduleLabels, button, onClick }: { title: string; description: string; modules: readonly string[]; moduleLabels: Map<string, string>; button: string; onClick: () => void }) {
  return <article className="preset-card"><div><div className="preset-card-header"><span className="preset-icon">🏗️</span><div><h4>{title}</h4><small>{description}</small></div></div><ul className="construction-package-modules">{modules.map((key) => <li key={key}>{moduleLabels.get(key) ?? key}</li>)}</ul></div><button type="button" className="preset-apply-btn" onClick={onClick}><span>{button}</span><ChevronRight size={16} /></button></article>;
}

function Guide({ title, items }: { title: string; items: string[] }) {
  return <article className="guide-card"><h5>{title}</h5><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></article>;
}
