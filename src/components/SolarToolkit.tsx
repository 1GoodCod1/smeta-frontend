import {
  BatteryCharging,
  Cable,
  Calculator,
  Check,
  ChevronRight,
  ClipboardCheck,
  Layers3,
  Network,
  ShieldCheck,
  Sun,
  Zap,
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
  grid: [
    'survey', 'engineering', 'permits', 'mounting_structure', 'panels', 'inverters',
    'dc_cabling', 'ac_cabling', 'protection', 'grounding', 'grid_connection',
    'monitoring', 'commissioning', 'handover', 'logistics',
  ],
  hybrid: [
    'survey', 'engineering', 'permits', 'mounting_structure', 'panels', 'inverters',
    'batteries', 'dc_cabling', 'ac_cabling', 'protection', 'grounding',
    'grid_connection', 'monitoring', 'commissioning', 'handover', 'logistics',
  ],
  micro: [
    'survey', 'engineering', 'permits', 'mounting_structure', 'panels', 'optimizers',
    'ac_cabling', 'protection', 'grounding', 'grid_connection', 'monitoring',
    'commissioning', 'handover', 'logistics',
  ],
  standalone: [
    'survey', 'engineering', 'mounting_structure', 'panels', 'inverters', 'batteries',
    'dc_cabling', 'ac_cabling', 'protection', 'grounding', 'monitoring',
    'commissioning', 'handover', 'logistics',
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

export function SolarToolkit({ locale, diagnostic, workModules, onApplyDiagnostic }: Props) {
  const isRu = locale === 'ru';
  const [activeTab, setActiveTab] = useState<'sizing' | 'packages' | 'audit'>('sizing');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [targetPowerKw, setTargetPowerKw] = useState(0);
  const [panelPowerW, setPanelPowerW] = useState(0);
  const [stringPanelCount, setStringPanelCount] = useState(0);
  const [panelsPerString, setPanelsPerString] = useState(0);
  const [oneWayCableM, setOneWayCableM] = useState(0);
  const [dcCircuitCount, setDcCircuitCount] = useState(0);
  const [cableReservePct, setCableReservePct] = useState(0);

  const calculatedPanelCount = targetPowerKw > 0 && panelPowerW > 0
    ? Math.ceil((targetPowerKw * 1000) / panelPowerW)
    : 0;
  const actualPowerKw = round((calculatedPanelCount * panelPowerW) / 1000, 3);
  const calculatedStringCount = stringPanelCount > 0 && panelsPerString > 0
    ? Math.ceil(stringPanelCount / panelsPerString)
    : 0;
  const lastStringPanels = calculatedStringCount > 0
    ? stringPanelCount - panelsPerString * (calculatedStringCount - 1)
    : 0;
  const calculatedDcCableM = round(
    oneWayCableM * dcCircuitCount * 2 * (1 + cableReservePct / 100),
    1,
  );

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

  const applyPanelSizing = () => {
    if (calculatedPanelCount <= 0) return;
    applyValues(
      ['panels'],
      { panelCount: calculatedPanelCount },
      isRu
        ? `Добавлено ${calculatedPanelCount} фотомодулей (${actualPowerKw} кВтp DC). Стоимость панелей не подставлялась.`
        : `S-au adăugat ${calculatedPanelCount} panouri (${actualPowerKw} kWp DC). Costul panourilor nu a fost completat automat.`,
    );
  };

  const applyStrings = () => {
    if (calculatedStringCount <= 0) return;
    applyValues(
      ['panels', 'dc_cabling'],
      { panelCount: stringPanelCount, dcStringCount: calculatedStringCount },
      isRu
        ? `Добавлено ${calculatedStringCount} DC-строк. Напряжение и температурные пределы должен проверить проектировщик.`
        : `S-au adăugat ${calculatedStringCount} stringuri DC. Tensiunea și limitele de temperatură trebuie verificate de proiectant.`,
    );
  };

  const applyDcCable = () => {
    if (calculatedDcCableM <= 0) return;
    applyValues(
      ['dc_cabling'],
      { dcCableLengthM: calculatedDcCableM, dcStringCount: dcCircuitCount },
      isRu
        ? `Добавлено ${calculatedDcCableM} м DC-кабеля для ${dcCircuitCount} цепей. Разъёмы не рассчитаны автоматически.`
        : `S-au adăugat ${calculatedDcCableM} m de cablu DC pentru ${dcCircuitCount} circuite. Conectorii nu au fost calculați automat.`,
    );
  };

  const addPackage = (key: keyof typeof PACKAGES) => {
    const packageModules = [...PACKAGES[key]];
    const nextEnabled = Array.from(new Set([...enabledModules(diagnostic), ...packageModules]));
    onApplyDiagnostic({ ...diagnostic, enabledWorkModules: nextEnabled });
    showFeedback(isRu
      ? `Добавлено разделов: ${packageModules.length}. Количества, оборудование и цены нужно заполнить по проекту и предложениям.`
      : `Secțiuni adăugate: ${packageModules.length}. Cantitățile, echipamentele și prețurile se completează din proiect și oferte.`);
  };

  return (
    <section className="paving-toolkit-container construction-toolkit-container solar-toolkit-container" aria-label={isRu ? 'Инструменты сметы солнечной электростанции' : 'Instrumente deviz fotovoltaic'}>
      <div className="toolkit-header">
        <div className="toolkit-title-group">
          <div className="toolkit-icon-badge"><Sun size={20} /></div>
          <div>
            <h3>{isRu ? 'Инструменты солнечной сметы' : 'Instrumente pentru devizul fotovoltaic'}</h3>
            <p>{isRu ? 'Мощность, DC-строки и кабельные трассы без скрытых норм и цен' : 'Putere, stringuri DC și trasee fără norme sau prețuri ascunse'}</p>
          </div>
        </div>
        <div className="toolkit-tabs">
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'sizing' ? 'active' : ''}`} onClick={() => setActiveTab('sizing')}>
            <Calculator size={16} /><span>{isRu ? 'Расчёт системы' : 'Calcul sistem'}</span>
          </button>
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'packages' ? 'active' : ''}`} onClick={() => setActiveTab('packages')}>
            <Layers3 size={16} /><span>{isRu ? 'Состав системы' : 'Configurații'}</span>
          </button>
          <button type="button" className={`toolkit-tab-btn ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
            <ShieldCheck size={16} /><span>{isRu ? 'Контроль сметы' : 'Control deviz'}</span>
          </button>
        </div>
      </div>

      {feedback && <div className="toolkit-feedback-toast" role="status"><Check size={16} /><span>{feedback}</span></div>}

      {activeTab === 'sizing' && (
        <div className="toolkit-body">
          <div className="construction-calculators-grid">
            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading">
                <span className="professional-card-icon"><Sun size={18} /></span>
                <div>
                  <h4>{isRu ? 'Количество фотомодулей' : 'Număr de panouri'}</h4>
                  <p>{isRu ? 'Целевая мощность ÷ мощность одного модуля' : 'Puterea țintă ÷ puterea unui panou'}</p>
                </div>
              </div>
              <div className="toolkit-field-row-double professional-input-zone">
                <NumberInput label={isRu ? 'Целевая мощность, кВтp' : 'Putere țintă, kWp'} value={targetPowerKw} step={0.1} onChange={setTargetPowerKw} />
                <NumberInput label={isRu ? 'Мощность модуля, Вт' : 'Putere panou, W'} value={panelPowerW} step={5} onChange={setPanelPowerW} />
              </div>
              <div className="construction-result">
                <span>{calculatedPanelCount} {isRu ? 'шт.' : 'buc.'}</span>
                <small>{isRu ? `Установленная мощность: ${actualPowerKw} кВтp DC` : `Putere instalată: ${actualPowerKw} kWp DC`}</small>
              </div>
              <button type="button" className="addon-apply-btn" disabled={calculatedPanelCount <= 0} onClick={applyPanelSizing}>
                <Check size={16} />{isRu ? 'Добавить панели' : 'Adaugă panourile'}
              </button>
            </article>

            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading">
                <span className="professional-card-icon"><Network size={18} /></span>
                <div>
                  <h4>{isRu ? 'Разбивка на DC-строки' : 'Împărțire în stringuri DC'}</h4>
                  <p>{isRu ? 'Организация модулей; не проверяет напряжение инвертора' : 'Organizarea panourilor; nu validează tensiunea invertorului'}</p>
                </div>
              </div>
              <div className="toolkit-field-row-double professional-input-zone">
                <NumberInput label={isRu ? 'Всего модулей, шт.' : 'Total panouri, buc.'} value={stringPanelCount} step={1} integer onChange={setStringPanelCount} />
                <NumberInput label={isRu ? 'Модулей в строке, шт.' : 'Panouri/string, buc.'} value={panelsPerString} step={1} integer onChange={setPanelsPerString} />
              </div>
              <div className="construction-result">
                <span>{calculatedStringCount} {isRu ? 'строк' : 'stringuri'}</span>
                <small>{calculatedStringCount > 0
                  ? (isRu ? `В последней строке: ${lastStringPanels} модулей` : `Ultimul string: ${lastStringPanels} panouri`)
                  : (isRu ? 'Введите проектные количества' : 'Introduceți cantitățile din proiect')}
                </small>
              </div>
              <button type="button" className="addon-apply-btn" disabled={calculatedStringCount <= 0} onClick={applyStrings}>
                <Check size={16} />{isRu ? 'Добавить строки' : 'Adaugă stringurile'}
              </button>
            </article>

            <article className="construction-calculator-card professional-calculator-card">
              <div className="construction-card-heading">
                <span className="professional-card-icon"><Cable size={18} /></span>
                <div>
                  <h4>{isRu ? 'Длина DC-кабеля' : 'Lungime cablu DC'}</h4>
                  <p>{isRu ? 'Трасса в одну сторону × 2 полюса × число цепей' : 'Traseu pe un sens × 2 poli × număr circuite'}</p>
                </div>
              </div>
              <div className="construction-four-fields solar-cable-fields professional-input-zone">
                <NumberInput label={isRu ? 'Трасса, м' : 'Traseu, m'} value={oneWayCableM} step={0.1} onChange={setOneWayCableM} />
                <NumberInput label={isRu ? 'DC-цепи, шт.' : 'Circuite DC, buc.'} value={dcCircuitCount} step={1} integer onChange={setDcCircuitCount} />
                <NumberInput label={isRu ? 'Запас, %' : 'Rezervă, %'} value={cableReservePct} step={1} onChange={setCableReservePct} />
              </div>
              <div className="construction-result">
                <span>{calculatedDcCableM} м</span>
                <small>{isRu ? 'Запас задаётся сметчиком; по умолчанию 0%' : 'Rezerva este stabilită de devizier; implicit 0%'}</small>
              </div>
              <button type="button" className="addon-apply-btn" disabled={calculatedDcCableM <= 0} onClick={applyDcCable}>
                <Check size={16} />{isRu ? 'Добавить кабель' : 'Adaugă cablul'}
              </button>
            </article>
          </div>
          <p className="construction-toolkit-note">
            {isRu
              ? 'Калькуляторы переносят только подтверждённые количества. Крепления, разъёмы, защиты, сечение кабеля, допустимое напряжение строки и цены заполняются отдельно по проекту и предложениям поставщиков.'
              : 'Calculatoarele transferă doar cantități confirmate. Prinderile, conectorii, protecțiile, secțiunea cablului, tensiunea admisă și prețurile se completează separat din proiect și oferte.'}
          </p>
        </div>
      )}

      {activeTab === 'packages' && (
        <div className="toolkit-body">
          <div className="construction-packages-grid solar-packages-grid">
            <PackageCard icon={<Zap size={19} />} title={isRu ? 'Сетевая станция' : 'Sistem on-grid'} description={isRu ? 'Строковый инвертор, учёт и подключение к сети' : 'Invertor string, contorizare și racordare'} modules={PACKAGES.grid} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă configurația'} onApply={() => addPackage('grid')} />
            <PackageCard icon={<BatteryCharging size={19} />} title={isRu ? 'Гибрид с накопителем' : 'Sistem hibrid cu stocare'} description={isRu ? 'Сеть, гибридный инвертор и аккумуляторные модули' : 'Rețea, invertor hibrid și module de baterii'} modules={PACKAGES.hybrid} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă configurația'} onApply={() => addPackage('hybrid')} />
            <PackageCard icon={<Network size={19} />} title={isRu ? 'Микроинверторы' : 'Sistem cu microinvertoare'} description={isRu ? 'Преобразование на уровне модулей и AC-трасса' : 'Conversie la nivel de panou și traseu AC'} modules={PACKAGES.micro} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă configurația'} onApply={() => addPackage('micro')} />
            <PackageCard icon={<Sun size={19} />} title={isRu ? 'Автономная система' : 'Sistem autonom'} description={isRu ? 'Без сетевого учёта и пакета подключения' : 'Fără contorizare și racordare la rețea'} modules={PACKAGES.standalone} moduleLabels={moduleLabels} action={isRu ? 'Добавить состав' : 'Adaugă configurația'} onApply={() => addPackage('standalone')} />
          </div>
          <p className="construction-toolkit-note">
            {isRu ? 'Набор включает только разделы работ. Он не проставляет количества, марки оборудования, стоимость или обязательность конкретной защиты.' : 'Configurația activează doar secțiunile de lucru. Nu completează cantități, modele, costuri sau protecții obligatorii.'}
          </p>
        </div>
      )}

      {activeTab === 'audit' && (
        <div className="toolkit-body">
          <div className="guide-container construction-guide-grid">
            <AuditCard icon={<ClipboardCheck size={18} />} title={isRu ? 'Проект и исходные данные' : 'Proiect și date inițiale'} items={isRu
              ? ['Обследование кровли или основания и допустимые нагрузки.', 'Раскладка модулей, однолинейная схема и спецификация оборудования.', 'Согласования и пакет на подключение учитываются отдельными работами.']
              : ['Inspectarea acoperișului sau suportului și sarcinile admise.', 'Planul panourilor, schema unifilară și lista echipamentelor.', 'Avizele și dosarul de racordare sunt lucrări separate.']} />
            <AuditCard icon={<Layers3 size={18} />} title={isRu ? 'Механическая часть' : 'Partea mecanică'} items={isRu
              ? ['Направляющие, анкеры и балластные опоры измеряются отдельно.', 'Тип и количество креплений берутся из проекта системы.', 'Доступ, подъёмная техника и доставка не скрываются в коэффициенте.']
              : ['Șinele, ancorele și suporții balastați se măsoară separat.', 'Tipul și numărul prinderilor provin din proiectul sistemului.', 'Accesul, ridicarea și transportul nu sunt ascunse într-un coeficient.']} />
            <AuditCard icon={<ShieldCheck size={18} />} title={isRu ? 'DC/AC и безопасность' : 'DC/AC și siguranță'} items={isRu
              ? ['DC-строки сверяются с диапазоном напряжения инвертора и температурой.', 'DC/AC кабели, коммутация, защиты и заземление считаются раздельно.', 'Сечения, аппараты защиты и места отключения подтверждает проектировщик.']
              : ['Stringurile DC se verifică față de tensiunea invertorului și temperatură.', 'Cablurile, conexiunile, protecțiile și împământarea se măsoară separat.', 'Secțiunile și aparatele de protecție sunt confirmate de proiectant.']} />
            <AuditCard icon={<Check size={18} />} title={isRu ? 'Испытания и передача' : 'Testare și predare'} items={isRu
              ? ['Визуальная проверка, электрические измерения и настройка — отдельные позиции.', 'Исполнительная документация и результаты испытаний передаются заказчику.', 'Мониторинг, обучение и финальный ввод учитываются явно.']
              : ['Inspecția, măsurătorile electrice și configurarea sunt poziții separate.', 'Documentația as-built și rezultatele testelor se predau beneficiarului.', 'Monitorizarea, instruirea și punerea în funcțiune sunt explicite.']} />
          </div>
        </div>
      )}
    </section>
  );
}

function NumberInput({ label, value, step, integer, onChange }: { label: string; value: number; step: number; integer?: boolean; onChange: (value: number) => void }) {
  return (
    <label className="toolkit-input-label">
      <span>{label}</span>
      <input type="number" min="0" step={step} value={value} onChange={(event) => {
        const next = positive(Number(event.target.value));
        onChange(integer ? Math.floor(next) : next);
      }} />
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
