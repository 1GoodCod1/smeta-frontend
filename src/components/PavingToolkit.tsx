import {
  Calculator,
  Check,
  ChevronRight,
  Droplets,
  Footprints,
  HelpCircle,
  Layers,
  Sparkles,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import type { BlueprintConfig, Locale } from '../types';

type Props = {
  locale: Locale;
  diagnostic: Record<string, unknown>;
  workModules: BlueprintConfig['workModules'];
  onApplyDiagnostic: (patch: Record<string, unknown>) => void;
};

type TrafficLoad = 'pedestrian' | 'car' | 'heavy' | 'concrete';
type PatternType = 'straight' | 'offset' | 'decorative';

const CALCULATOR_MODULE_KEYS = [
  'excavation',
  'geotextile',
  'gravel',
  'sand',
  'concrete_base',
  'borders',
  'paving',
  'compaction',
] as const;

function selectedModules(diagnostic: Record<string, unknown>): string[] {
  return Array.isArray(diagnostic.enabledWorkModules)
    ? diagnostic.enabledWorkModules.filter((key): key is string => typeof key === 'string')
    : [];
}

export function PavingToolkit({ locale, diagnostic, workModules, onApplyDiagnostic }: Props) {
  const isRu = locale === 'ru';
  const [activeTab, setActiveTab] = useState<'calc' | 'presets' | 'addons' | 'guide'>('calc');
  const [appliedFeedback, setAppliedFeedback] = useState<string | null>(null);

  // Calculator inputs
  const currentArea = typeof diagnostic.pavementAreaM2 === 'number' && diagnostic.pavementAreaM2 > 0
    ? diagnostic.pavementAreaM2
    : 0;
  const currentBorders = typeof diagnostic.borderLengthM === 'number' && diagnostic.borderLengthM > 0
    ? diagnostic.borderLengthM
    : 0;
  const initiallyEnabled = selectedModules(diagnostic);

  const [calcMode, setCalcMode] = useState<'area' | 'dimensions'>('area');
  const [areaInput, setAreaInput] = useState<number>(currentArea);
  const [lengthInput, setLengthInput] = useState<number>(0);
  const [widthInput, setWidthInput] = useState<number>(0);
  const [borderInput, setBorderInput] = useState<number>(currentBorders);

  const [trafficLoad, setTrafficLoad] = useState<TrafficLoad>('car');
  const [patternType, setPatternType] = useState<PatternType>('offset');

  // Options
  const [includeExcavation, setIncludeExcavation] = useState(initiallyEnabled.includes('excavation'));
  const [includeGeotextile, setIncludeGeotextile] = useState(initiallyEnabled.includes('geotextile'));
  const [includeGravel, setIncludeGravel] = useState(initiallyEnabled.includes('gravel'));
  const [includeSand, setIncludeSand] = useState(initiallyEnabled.includes('sand'));
  const [includeBorders, setIncludeBorders] = useState(initiallyEnabled.includes('borders'));
  const [includePaving, setIncludePaving] = useState(initiallyEnabled.includes('paving'));
  const [includeCompaction, setIncludeCompaction] = useState(initiallyEnabled.includes('compaction'));

  // Addons inputs (steps & drainage)
  const [stepCountInput, setStepCountInput] = useState<number>(0);
  const [stepWidthInput, setStepWidthInput] = useState<number>(0);
  const [drainLengthInput, setDrainLengthInput] = useState<number>(0);
  const [drainOutletsInput, setDrainOutletsInput] = useState<number>(0);

  // Computed base area & borders
  const effectiveArea = calcMode === 'dimensions'
    ? Math.round(Math.max(0, lengthInput) * Math.max(0, widthInput) * 10) / 10
    : Math.max(0, areaInput);

  const measuredRectanglePerimeter = Math.round((Math.max(0, lengthInput) + Math.max(0, widthInput)) * 2 * 10) / 10;

  const effectiveBorders = Math.max(0, borderInput);

  // Thicknesses by traffic load
  const gravelThicknessCm = trafficLoad === 'pedestrian' ? 12 : trafficLoad === 'car' ? 18 : trafficLoad === 'heavy' ? 25 : 10;
  const sandThicknessCm = trafficLoad === 'pedestrian' ? 4 : trafficLoad === 'car' ? 5 : trafficLoad === 'heavy' ? 5 : 4;
  const isConcreteBase = trafficLoad === 'concrete';

  // Waste margin by pattern
  const wasteMarginPct = patternType === 'straight' ? 0.05 : patternType === 'offset' ? 0.08 : 0.12;
  const cutRatePerSqm = patternType === 'straight' ? 0.15 : patternType === 'offset' ? 0.35 : 0.75;

  // Layer calculations
  const paverSupplyArea = Math.round(effectiveArea * (1 + wasteMarginPct) * 10) / 10;
  const paverCutLength = Math.round(effectiveArea * cutRatePerSqm * 10) / 10;

  // Gravel: volume in compacted state and supplied volume with compaction factor 1.25
  const gravelCompactedM3 = Math.round(effectiveArea * (gravelThicknessCm / 100) * 100) / 100;
  const gravelSupplyM3 = Math.round(gravelCompactedM3 * 1.25 * 100) / 100;

  // Bedding sand: supplied volume with compaction factor 1.15
  const beddingSandM3 = Math.round(effectiveArea * (sandThicknessCm / 100) * 1.15 * 100) / 100;

  // Concrete for borders foundation/lock (0.025 m3 per meter)
  const borderConcreteM3 = Math.round(effectiveBorders * 0.025 * 100) / 100;

  // Total excavation depth (cm)
  const pavingThicknessCm = trafficLoad === 'pedestrian' ? 4 : trafficLoad === 'car' ? 6 : 8;
  const totalSubgradeDepthCm = gravelThicknessCm + sandThicknessCm + pavingThicknessCm + (isConcreteBase ? 15 : 0);
  const mechanicalExcavationM3 = Math.round(effectiveArea * (totalSubgradeDepthCm / 100) * 100) / 100;
  const soilHaulageM3 = Math.round(mechanicalExcavationM3 * 1.25 * 100) / 100;

  // Concrete base calculations (if selected)
  const concreteBaseConcreteM3 = isConcreteBase ? Math.round(effectiveArea * 0.15 * 100) / 100 : 0;
  const concreteBaseFormworkM2 = isConcreteBase ? Math.round(effectiveBorders * 0.15 * 10) / 10 : 0;
  const concreteBaseRebarKg = isConcreteBase ? Math.round(effectiveArea * 6) : 0;
  const hasCalculatorSelection = includeExcavation || includeGeotextile || includeGravel || includeSand
    || includeBorders || includePaving || includeCompaction || isConcreteBase;
  const canApplyCalculator = effectiveArea > 0 && hasCalculatorSelection;

  const triggerFeedback = (message: string) => {
    setAppliedFeedback(message);
    window.setTimeout(() => setAppliedFeedback(null), 3500);
  };

  const applyCalculatorToEstimate = () => {
    if (!canApplyCalculator) return;
    const modulesToEnable = new Set<string>();
    const patch: Record<string, unknown> = {};

    if (includeExcavation) {
      modulesToEnable.add('excavation');
      patch.mechanicalExcavationM3 = mechanicalExcavationM3;
      // Manual excavation cannot be inferred from the mechanical volume.
      patch.manualExcavationM3 = 0;
      patch.soilHaulageM3 = soilHaulageM3;
      patch.subgradePreparationAreaM2 = effectiveArea;
    }

    if (includeGeotextile) {
      modulesToEnable.add('geotextile');
      patch.geotextileAreaM2 = Math.round(effectiveArea * 1.1 * 10) / 10;
    }

    if (includeGravel) {
      modulesToEnable.add('gravel');
      patch.gravelSupplyVolumeM3 = gravelSupplyM3;
      patch.gravelCompactionVolumeM3 = gravelCompactedM3;
    }

    if (includeSand) {
      modulesToEnable.add('sand');
      patch.beddingSandVolumeM3 = beddingSandM3;
      patch.sandScreedingAreaM2 = effectiveArea;
    }

    if (isConcreteBase) {
      modulesToEnable.add('concrete_base');
      patch.concreteBaseConcreteM3 = concreteBaseConcreteM3;
      patch.concreteBaseFormworkM2 = concreteBaseFormworkM2;
      patch.concreteBaseRebarKg = concreteBaseRebarKg;
    }

    if (includeBorders) {
      modulesToEnable.add('borders');
      patch.borderLengthM = effectiveBorders;
      patch.borderConcreteM3 = borderConcreteM3;
    }

    if (includePaving) {
      modulesToEnable.add('paving');
      patch.pavementAreaM2 = effectiveArea;
      patch.paverSupplyAreaM2 = paverSupplyArea;
      patch.paverCutLengthM = paverCutLength;
    }

    if (includeCompaction) {
      modulesToEnable.add('compaction');
      patch.jointSandAreaM2 = effectiveArea;
      patch.finalCompactionAreaM2 = effectiveArea;
      patch.cleaningAreaM2 = effectiveArea;
      patch.handoverHours = Math.max(1, Math.round(effectiveArea / 50));
    }

    // Merge enabled modules with existing ones
    const currentEnabled = selectedModules(diagnostic);
    const managed = new Set<string>(CALCULATOR_MODULE_KEYS);
    const nextEnabled = Array.from(new Set([
      ...currentEnabled.filter((key) => !managed.has(key)),
      ...modulesToEnable,
    ]));
    const nextDiagnostic: Record<string, unknown> = {
      ...diagnostic,
      ...patch,
      enabledWorkModules: nextEnabled,
    };

    // An unchecked calculator option removes both its checkbox and stale values.
    for (const module of workModules ?? []) {
      if (!managed.has(module.key) || modulesToEnable.has(module.key)) continue;
      for (const fieldKey of module.fieldKeys) delete nextDiagnostic[fieldKey];
    }

    onApplyDiagnostic(nextDiagnostic);

    triggerFeedback(
      isRu
        ? `Применено! Рассчитано ${effectiveArea} м² брусчатки, ${gravelSupplyM3} м³ щебня, ${beddingSandM3} м³ песка.`
        : `Aplicat! Calculat ${effectiveArea} m² pavaj, ${gravelSupplyM3} m³ balast, ${beddingSandM3} m³ nisip.`,
    );
  };

  const applyPreset = (presetName: 'walkways' | 'parking' | 'heavy' | 'renovation') => {
    const patch: Record<string, unknown> = {};
    const modules: string[] = [];

    if (presetName === 'walkways') {
      modules.push('excavation', 'geotextile', 'gravel', 'sand', 'borders', 'paving', 'compaction');
      patch.pavementAreaM2 = 40;
      patch.paverSupplyAreaM2 = 42;
      patch.paverCutLengthM = 8;
      patch.borderLengthM = 28;
      patch.borderConcreteM3 = 0.7;
      patch.geotextileAreaM2 = 44;
      patch.gravelSupplyVolumeM3 = 6;
      patch.gravelCompactionVolumeM3 = 4.8;
      patch.beddingSandVolumeM3 = 1.8;
      patch.sandScreedingAreaM2 = 40;
      patch.mechanicalExcavationM3 = 8;
      patch.subgradePreparationAreaM2 = 40;
      patch.soilHaulageM3 = 10;
      patch.jointSandAreaM2 = 40;
      patch.finalCompactionAreaM2 = 40;
      patch.cleaningAreaM2 = 40;
      patch.handoverHours = 1;
      triggerFeedback(isRu ? 'Применён сценарий «Садовые дорожки и отмостка»' : 'S-a aplicat scenariul «Alei pietonale»');
    } else if (presetName === 'parking') {
      modules.push('excavation', 'geotextile', 'gravel', 'sand', 'borders', 'paving', 'drainage', 'compaction');
      patch.pavementAreaM2 = 80;
      patch.paverSupplyAreaM2 = 86.4;
      patch.paverCutLengthM = 28;
      patch.borderLengthM = 36;
      patch.borderConcreteM3 = 0.9;
      patch.geotextileAreaM2 = 88;
      patch.gravelSupplyVolumeM3 = 20;
      patch.gravelCompactionVolumeM3 = 16;
      patch.beddingSandVolumeM3 = 4.6;
      patch.sandScreedingAreaM2 = 80;
      patch.mechanicalExcavationM3 = 24;
      patch.subgradePreparationAreaM2 = 80;
      patch.soilHaulageM3 = 30;
      patch.drainageChannelLengthM = 6;
      patch.drainOutletCount = 1;
      patch.drainageConcreteM3 = 0.15;
      patch.jointSandAreaM2 = 80;
      patch.finalCompactionAreaM2 = 80;
      patch.cleaningAreaM2 = 80;
      patch.handoverHours = 2;
      triggerFeedback(isRu ? 'Применён сценарий «Парковка и въезд для авто»' : 'S-a aplicat scenariul «Parcare auto»');
    } else if (presetName === 'heavy') {
      modules.push('excavation', 'geotextile', 'gravel', 'sand', 'concrete_base', 'borders', 'paving', 'drainage', 'compaction');
      patch.pavementAreaM2 = 120;
      patch.paverSupplyAreaM2 = 132;
      patch.paverCutLengthM = 60;
      patch.borderLengthM = 45;
      patch.borderConcreteM3 = 1.35;
      patch.geotextileAreaM2 = 132;
      patch.gravelSupplyVolumeM3 = 18;
      patch.gravelCompactionVolumeM3 = 14.4;
      patch.concreteBaseConcreteM3 = 18;
      patch.concreteBaseFormworkM2 = 7;
      patch.concreteBaseRebarKg = 720;
      patch.beddingSandVolumeM3 = 5.5;
      patch.sandScreedingAreaM2 = 120;
      patch.mechanicalExcavationM3 = 45;
      patch.subgradePreparationAreaM2 = 120;
      patch.soilHaulageM3 = 56;
      patch.drainageChannelLengthM = 10;
      patch.drainOutletCount = 2;
      patch.drainageConcreteM3 = 0.25;
      patch.jointSandAreaM2 = 120;
      patch.finalCompactionAreaM2 = 120;
      patch.cleaningAreaM2 = 120;
      patch.handoverHours = 3;
      triggerFeedback(isRu ? 'Применён сценарий «Тяжёлая площадка на бетонном основании»' : 'S-a aplicat scenariul «Platformă betonată»');
    } else if (presetName === 'renovation') {
      modules.push('removal', 'excavation', 'geotextile', 'gravel', 'sand', 'borders', 'paving', 'manholes', 'compaction');
      patch.oldPavingRemovalAreaM2 = 50;
      patch.removalWasteM3 = 6;
      patch.pavementAreaM2 = 50;
      patch.paverSupplyAreaM2 = 54;
      patch.paverCutLengthM = 18;
      patch.borderLengthM = 30;
      patch.borderConcreteM3 = 0.75;
      patch.geotextileAreaM2 = 55;
      patch.gravelSupplyVolumeM3 = 9.5;
      patch.gravelCompactionVolumeM3 = 7.5;
      patch.beddingSandVolumeM3 = 2.9;
      patch.sandScreedingAreaM2 = 50;
      patch.mechanicalExcavationM3 = 8;
      patch.subgradePreparationAreaM2 = 50;
      patch.soilHaulageM3 = 10;
      patch.manholeAdjustmentCount = 2;
      patch.jointSandAreaM2 = 50;
      patch.finalCompactionAreaM2 = 50;
      patch.cleaningAreaM2 = 50;
      patch.handoverHours = 2;
      triggerFeedback(isRu ? 'Применён сценарий «Замена и реконструкция покрытия»' : 'S-a aplicat scenariul «Renovare pavaj»');
    }

    const nextDiagnostic: Record<string, unknown> = {
      ...diagnostic,
      enabledWorkModules: modules,
    };
    for (const module of workModules ?? []) {
      for (const fieldKey of module.fieldKeys) delete nextDiagnostic[fieldKey];
    }
    Object.assign(nextDiagnostic, patch);
    onApplyDiagnostic(nextDiagnostic);

    setIncludeExcavation(modules.includes('excavation'));
    setIncludeGeotextile(modules.includes('geotextile'));
    setIncludeGravel(modules.includes('gravel'));
    setIncludeSand(modules.includes('sand'));
    setIncludeBorders(modules.includes('borders'));
    setIncludePaving(modules.includes('paving'));
    setIncludeCompaction(modules.includes('compaction'));
  };

  const applySteps = () => {
    if (stepCountInput <= 0 || stepWidthInput <= 0) return;
    const totalStepLength = Math.round(stepCountInput * stepWidthInput * 10) / 10;
    const foundationConcrete = Math.round(totalStepLength * 0.25 * 0.2 * 100) / 100;
    const currentEnabled = Array.isArray(diagnostic.enabledWorkModules)
      ? diagnostic.enabledWorkModules.filter((k): k is string => typeof k === 'string')
      : [];

    onApplyDiagnostic({
      ...diagnostic,
      enabledWorkModules: Array.from(new Set([...currentEnabled, 'steps'])),
      stepsLengthM: totalStepLength,
      stepCount: stepCountInput,
      stepFoundationConcreteM3: foundationConcrete,
    });

    triggerFeedback(
      isRu
        ? `Ступени добавлены: ${totalStepLength} м ступеней, ${foundationConcrete} м³ бетона фундамента.`
        : `Trepte adăugate: ${totalStepLength} m trepte, ${foundationConcrete} m³ beton fundație.`,
    );
  };

  const applyDrainage = () => {
    if (drainLengthInput <= 0 || drainOutletsInput <= 0) return;
    const concrete = Math.round(drainLengthInput * 0.025 * 100) / 100;
    const currentEnabled = Array.isArray(diagnostic.enabledWorkModules)
      ? diagnostic.enabledWorkModules.filter((k): k is string => typeof k === 'string')
      : [];

    onApplyDiagnostic({
      ...diagnostic,
      enabledWorkModules: Array.from(new Set([...currentEnabled, 'drainage'])),
      drainageChannelLengthM: drainLengthInput,
      drainOutletCount: drainOutletsInput,
      drainageConcreteM3: concrete,
    });

    triggerFeedback(
      isRu
        ? `Водоотвод добавлен: ${drainLengthInput} м лотков, ${drainOutletsInput} точек сброса, ${concrete} м³ бетона.`
        : `Drenaj adăugat: ${drainLengthInput} m rigole, ${drainOutletsInput} puncte evacuare.`,
    );
  };

  return (
    <section className="paving-toolkit-container" aria-label="Инструменты для укладки брусчатки">
      <div className="toolkit-header">
        <div className="toolkit-title-group">
          <div className="toolkit-icon-badge">
            <Wrench size={18} />
          </div>
          <div>
            <h3>{isRu ? 'Инструменты сметчика: Укладка брусчатки' : 'Instrumente devizier: Montaj pavaj'}</h3>
            <p>{isRu ? 'Калькулятор пирога основания, готовые сценарии и нормы расхода' : 'Calculator straturi suport, scenarii rapide și norme tehnice'}</p>
          </div>
        </div>
        <div className="toolkit-tabs">
          <button
            type="button"
            className={`toolkit-tab-btn ${activeTab === 'calc' ? 'active' : ''}`}
            onClick={() => setActiveTab('calc')}
          >
            <Calculator size={15} />
            <span>{isRu ? 'Калькулятор пирога' : 'Calculator straturi'}</span>
          </button>
          <button
            type="button"
            className={`toolkit-tab-btn ${activeTab === 'presets' ? 'active' : ''}`}
            onClick={() => setActiveTab('presets')}
          >
            <Zap size={15} />
            <span>{isRu ? 'Готовые сценарии' : 'Scenarii rapide'}</span>
          </button>
          <button
            type="button"
            className={`toolkit-tab-btn ${activeTab === 'addons' ? 'active' : ''}`}
            onClick={() => setActiveTab('addons')}
          >
            <Footprints size={15} />
            <span>{isRu ? 'Ступени и водоотвод' : 'Trepte & Drenaj'}</span>
          </button>
          <button
            type="button"
            className={`toolkit-tab-btn ${activeTab === 'guide' ? 'active' : ''}`}
            onClick={() => setActiveTab('guide')}
          >
            <HelpCircle size={15} />
            <span>{isRu ? 'Нормы расхода' : 'Ghid & Norme'}</span>
          </button>
        </div>
      </div>

      {appliedFeedback && (
        <div className="toolkit-feedback-toast" role="status">
          <Check size={16} />
          <span>{appliedFeedback}</span>
        </div>
      )}

      {activeTab === 'calc' && (
        <div className="toolkit-body">
          <div className="toolkit-grid">
            {/* Left Column: Parameters */}
            <div className="toolkit-column">
              <h4 className="toolkit-subheading">
                <Layers size={15} />
                <span>{isRu ? '1. Геометрия участка и бордюров' : '1. Geometria suprafeței'}</span>
              </h4>

              <div className="toolkit-mode-selector">
                <button
                  type="button"
                  className={`mode-btn ${calcMode === 'area' ? 'active' : ''}`}
                  onClick={() => setCalcMode('area')}
                >
                  {isRu ? 'Площадь напрямую (м²)' : 'Suprafață directă (m²)'}
                </button>
                <button
                  type="button"
                  className={`mode-btn ${calcMode === 'dimensions' ? 'active' : ''}`}
                  onClick={() => setCalcMode('dimensions')}
                >
                  {isRu ? 'Размеры (Длина × Ширина)' : 'Dimensiuni (Lungime × Lățime)'}
                </button>
              </div>

              {calcMode === 'area' ? (
                <div className="toolkit-field-row">
                  <label className="toolkit-input-label">
                    <span>{isRu ? 'Площадь мощения (м²)' : 'Suprafață pavaj (m²)'}</span>
                    <input
                      type="number"
                      min={1}
                      step="any"
                      value={areaInput}
                      onChange={(e) => setAreaInput(Number(e.target.value) || 0)}
                    />
                  </label>
                </div>
              ) : (
                <div className="toolkit-field-row-double">
                  <label className="toolkit-input-label">
                    <span>{isRu ? 'Длина (м)' : 'Lungime (m)'}</span>
                    <input
                      type="number"
                      min={0.5}
                      step="any"
                      value={lengthInput}
                      onChange={(e) => setLengthInput(Number(e.target.value) || 0)}
                    />
                  </label>
                  <label className="toolkit-input-label">
                    <span>{isRu ? 'Ширина (м)' : 'Lățime (m)'}</span>
                    <input
                      type="number"
                      min={0.5}
                      step="any"
                      value={widthInput}
                      onChange={(e) => setWidthInput(Number(e.target.value) || 0)}
                    />
                  </label>
                </div>
              )}

              <div className="toolkit-field-row border-calc-row">
                <label className="toolkit-input-label">
                  <div className="label-with-action">
                    <span>{isRu ? 'Длина бордюров (пог. м)' : 'Lungime borduri (m)'}</span>
                    {calcMode === 'dimensions' && measuredRectanglePerimeter > 0 && (
                      <button
                        type="button"
                        className="calc-helper-link"
                        onClick={() => setBorderInput(measuredRectanglePerimeter)}
                        title={isRu ? 'Периметр прямоугольника по введённым размерам' : 'Perimetrul dreptunghiului din dimensiunile introduse'}
                      >
                        {isRu ? `Взять периметр (${measuredRectanglePerimeter} м)` : `Preia perimetrul (${measuredRectanglePerimeter} m)`}
                      </button>
                    )}
                  </div>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={borderInput}
                    onChange={(e) => setBorderInput(Number(e.target.value) || 0)}
                  />
                </label>
              </div>

              <h4 className="toolkit-subheading mt-3">
                <Truck size={15} />
                <span>{isRu ? '2. Назначение и тип нагрузки' : '2. Destinație și sarcină'}</span>
              </h4>

              <div className="toolkit-load-cards">
                <button
                  type="button"
                  className={`load-card ${trafficLoad === 'pedestrian' ? 'active' : ''}`}
                  onClick={() => setTrafficLoad('pedestrian')}
                >
                  <b>🚶 {isRu ? 'Пешеходная' : 'Pietonal'}</b>
                  <small>{isRu ? 'Щебень 12 см · Песок 4 см · Плитка 4 см' : 'Piatră 12cm · Nisip 4cm'}</small>
                </button>
                <button
                  type="button"
                  className={`load-card ${trafficLoad === 'car' ? 'active' : ''}`}
                  onClick={() => setTrafficLoad('car')}
                >
                  <b>🚗 {isRu ? 'Легковой авто' : 'Auto ușor'}</b>
                  <small>{isRu ? 'Щебень 18 см · Песок 5 см · Брусчатка 6 см' : 'Piatră 18cm · Nisip 5cm'}</small>
                </button>
                <button
                  type="button"
                  className={`load-card ${trafficLoad === 'heavy' ? 'active' : ''}`}
                  onClick={() => setTrafficLoad('heavy')}
                >
                  <b>🚛 {isRu ? 'Грузовой' : 'Trafic greu'}</b>
                  <small>{isRu ? 'Щебень 25 см · Песок 5 см · Брусчатка 8 см' : 'Piatră 25cm · Nisip 5cm'}</small>
                </button>
                <button
                  type="button"
                  className={`load-card ${trafficLoad === 'concrete' ? 'active' : ''}`}
                  onClick={() => setTrafficLoad('concrete')}
                >
                  <b>🏗️ {isRu ? 'Бетонная плита' : 'Pat beton'}</b>
                  <small>{isRu ? 'Монолит 15 см · Арматура · Подушка' : 'Beton 15cm armat'}</small>
                </button>
              </div>

              <h4 className="toolkit-subheading mt-3">
                <Sparkles size={15} />
                <span>{isRu ? '3. Схема раскладки и подрезка' : '3. Model montaj & tăieri'}</span>
              </h4>

              <div className="toolkit-pattern-buttons">
                <button
                  type="button"
                  className={`pattern-btn ${patternType === 'straight' ? 'active' : ''}`}
                  onClick={() => setPatternType('straight')}
                >
                  <span>{isRu ? 'Прямая укладка (+5% запас)' : 'Liniar (+5% rezervă)'}</span>
                </button>
                <button
                  type="button"
                  className={`pattern-btn ${patternType === 'offset' ? 'active' : ''}`}
                  onClick={() => setPatternType('offset')}
                >
                  <span>{isRu ? 'Кирпичик / Ёлочка (+8% запас)' : 'Întrețesut (+8% rezervă)'}</span>
                </button>
                <button
                  type="button"
                  className={`pattern-btn ${patternType === 'decorative' ? 'active' : ''}`}
                  onClick={() => setPatternType('decorative')}
                >
                  <span>{isRu ? 'Радиус / Диагональ (+12% запас)' : 'Diagonal / Decorativ (+12%)'}</span>
                </button>
              </div>
            </div>

            {/* Right Column: Live Calculated Breakdown */}
            <div className="toolkit-column summary-column">
              <h4 className="toolkit-subheading">
                <Calculator size={15} />
                <span>{isRu ? 'Расчёт материалов и объёмов пирога' : 'Calcul materiale & volume'}</span>
              </h4>

              <div className="toolkit-summary-cards">
                <div className="summary-item">
                  <div className="item-icon bg-blue">🧱</div>
                  <div className="item-details">
                    <span>{isRu ? 'Брусчатка к заказу' : 'Pavele comandate'}</span>
                    <strong>{paverSupplyArea} м²</strong>
                    <small>{isRu ? `Укладка ${effectiveArea} м² + запас ${(wasteMarginPct * 100).toFixed(0)}%` : `Suprafață ${effectiveArea} m² + rezervă`}</small>
                  </div>
                </div>

                <div className="summary-item">
                  <div className="item-icon bg-amber">🪨</div>
                  <div className="item-details">
                    <span>{isRu ? 'Щебёночное основание' : 'Balast / Piatră spartă'}</span>
                    <strong>{gravelSupplyM3} м³</strong>
                    <small>{isRu ? `Слой ${gravelThicknessCm} см, в уплотнении ${gravelCompactedM3} м³ (k=1.25)` : `Grosime ${gravelThicknessCm} cm`}</small>
                  </div>
                </div>

                <div className="summary-item">
                  <div className="item-icon bg-yellow">🏖️</div>
                  <div className="item-details">
                    <span>{isRu ? 'Песок подстилающий' : 'Nisip de poză'}</span>
                    <strong>{beddingSandM3} м³</strong>
                    <small>{isRu ? `Слой ${sandThicknessCm} см под укладку брусчатки` : `Strat ${sandThicknessCm} cm`}</small>
                  </div>
                </div>

                <div className="summary-item">
                  <div className="item-icon bg-slate">🚧</div>
                  <div className="item-details">
                    <span>{isRu ? 'Бордюры и бетонный замок' : 'Borduri & Beton'}</span>
                    <strong>{effectiveBorders} м / {borderConcreteM3} м³</strong>
                    <small>{isRu ? 'Бетонный упор 0.025 м³/п.м' : 'Reazem beton 0.025 m³/m'}</small>
                  </div>
                </div>

                <div className="summary-item">
                  <div className="item-icon bg-emerald">🚜</div>
                  <div className="item-details">
                    <span>{isRu ? 'Земляные работы (корыто)' : 'Săpături & Terasamente'}</span>
                    <strong>{mechanicalExcavationM3} м³</strong>
                    <small>{isRu ? `Глубина корыта ~${totalSubgradeDepthCm} см, вывоз ${soilHaulageM3} м³` : `Adâncime ~${totalSubgradeDepthCm} cm`}</small>
                  </div>
                </div>

                {isConcreteBase && (
                  <div className="summary-item">
                    <div className="item-icon bg-indigo">🏗️</div>
                    <div className="item-details">
                      <span>{isRu ? 'Бетонное монолитное основание' : 'Pat beton armat'}</span>
                      <strong>{concreteBaseConcreteM3} м³ бетон / {concreteBaseRebarKg} кг арматура</strong>
                      <small>{isRu ? `Плита 15 см, опалубка ${concreteBaseFormworkM2} м²` : 'Grosime 15 cm'}</small>
                    </div>
                  </div>
                )}
              </div>

              <div className="toolkit-options-toggles">
                <span className="toggles-header">{isRu ? 'Включаемые разделы в смету:' : 'Module incluse în deviz:'}</span>
                <div className="toggles-row">
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includeExcavation} onChange={(e) => setIncludeExcavation(e.target.checked)} />
                    <span>{isRu ? 'Земляные работы' : 'Săpături'}</span>
                  </label>
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includeGeotextile} onChange={(e) => setIncludeGeotextile(e.target.checked)} />
                    <span>{isRu ? 'Геотекстиль' : 'Geotextil'}</span>
                  </label>
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includeGravel} onChange={(e) => setIncludeGravel(e.target.checked)} />
                    <span>{isRu ? 'Щебень' : 'Piatră'}</span>
                  </label>
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includeSand} onChange={(e) => setIncludeSand(e.target.checked)} />
                    <span>{isRu ? 'Песок' : 'Nisip'}</span>
                  </label>
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includeBorders} onChange={(e) => setIncludeBorders(e.target.checked)} />
                    <span>{isRu ? 'Бордюры' : 'Borduri'}</span>
                  </label>
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includePaving} onChange={(e) => setIncludePaving(e.target.checked)} />
                    <span>{isRu ? 'Брусчатка' : 'Montaj'}</span>
                  </label>
                  <label className="toggle-chip">
                    <input type="checkbox" checked={includeCompaction} onChange={(e) => setIncludeCompaction(e.target.checked)} />
                    <span>{isRu ? 'Трамбовка & Швы' : 'Rosturi'}</span>
                  </label>
                </div>
              </div>

              <button
                type="button"
                className="toolkit-apply-btn"
                onClick={applyCalculatorToEstimate}
                disabled={!canApplyCalculator}
              >
                <Check size={18} />
                <span>{isRu ? 'Применить расчёт в смету' : 'Aplică calculul în deviz'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'presets' && (
        <div className="toolkit-body">
          <div className="presets-grid">
            <div className="preset-card">
              <div className="preset-card-header">
                <span className="preset-icon">🏡</span>
                <div>
                  <h4>{isRu ? 'Садовые дорожки и отмостка' : 'Alei pietonale & trotuar'}</h4>
                  <small>{isRu ? 'Пешеходная зона · 40 м² мощения · 28 м бордюра' : 'Pietonal · 40 m² pavaj · 28 m bordură'}</small>
                </div>
              </div>
              <ul className="preset-features">
                <li>✓ {isRu ? 'Щебёночное основание 12 см (6 м³ поставка)' : 'Piatră spartă 12 cm'}</li>
                <li>✓ {isRu ? 'Песчаная подушка 4 см (1.8 м³)' : 'Nisip de poză 4 cm'}</li>
                <li>✓ {isRu ? 'Геотекстиль 44 м² с нахлёстами' : 'Geotextil 44 m²'}</li>
                <li>✓ {isRu ? 'Тротуарный бордюр на бетонный замок 0.7 м³' : 'Borduri cu beton de poză'}</li>
                <li>✓ {isRu ? 'Брусчатка 40 мм (заказ 42 м²)' : 'Pavele 40 mm'}</li>
                <li>✓ {isRu ? 'Просыпка швов и вибротрамбовка' : 'Umplere rosturi și compactare'}</li>
              </ul>
              <button
                type="button"
                className="preset-apply-btn"
                onClick={() => applyPreset('walkways')}
              >
                <span>{isRu ? 'Применить сценарий' : 'Aplică scenariul'}</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="preset-card highlighted">
              <div className="preset-card-badge">{isRu ? 'Популярный' : 'Popular'}</div>
              <div className="preset-card-header">
                <span className="preset-icon">🚗</span>
                <div>
                  <h4>{isRu ? 'Парковка и заезд для автомобиля' : 'Parcare & acces auto'}</h4>
                  <small>{isRu ? 'Легковой автотранспорт · 80 м² мощения · 36 м бордюра' : 'Auto ușor · 80 m² · 36 m bordură'}</small>
                </div>
              </div>
              <ul className="preset-features">
                <li>✓ {isRu ? 'Усиленный щебень 18-20 см (20 м³ поставка)' : 'Piatră compactată 18-20 cm'}</li>
                <li>✓ {isRu ? 'Песчаная подушка 5 см (4.6 м³)' : 'Nisip 5 cm'}</li>
                <li>✓ {isRu ? 'Плотный дорожный геотекстиль 88 м²' : 'Geotextil dens 88 m²'}</li>
                <li>✓ {isRu ? 'Бордюры с бетонным замком 0.9 м³' : 'Borduri reazem beton'}</li>
                <li>✓ {isRu ? 'Брусчатка 60 мм (заказ 86.4 м²)' : 'Pavele 60 mm (86.4 m²)'}</li>
                <li>✓ {isRu ? 'Линейный водоотвод 6 м с дождеприёмником' : 'Rigolă 6 m cu evacuare'}</li>
                <li>✓ {isRu ? 'Виброплита с полиуретановым ковриком' : 'Compactare mecanică'}</li>
              </ul>
              <button
                type="button"
                className="preset-apply-btn"
                onClick={() => applyPreset('parking')}
              >
                <span>{isRu ? 'Применить сценарий' : 'Aplică scenariul'}</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="preset-card">
              <div className="preset-card-header">
                <span className="preset-icon">🏗️</span>
                <div>
                  <h4>{isRu ? 'Тяжёлая площадка (бетонное основание)' : 'Platformă betonată (trafic greu)'}</h4>
                  <small>{isRu ? 'Грузовой транспорт · 120 м² · Монолитная плита' : 'Camioane · 120 m² · Pat beton armat'}</small>
                </div>
              </div>
              <ul className="preset-features">
                <li>✓ {isRu ? 'Монолитная бетонная плита 15 см (18 м³ бетона)' : 'Beton armat 15 cm'}</li>
                <li>✓ {isRu ? 'Армирование плиты (720 кг арматуры)' : 'Armătură 720 kg'}</li>
                <li>✓ {isRu ? 'Опалубка по контуру 7 м²' : 'Cofraj perimetral'}</li>
                <li>✓ {isRu ? 'Щебёночная подушка под бетоном 18 м³' : 'Strat piatră sub beton'}</li>
                <li>✓ {isRu ? 'Дорожный бордюр 45 м с замком 1.35 м³' : 'Borduri carosabile'}</li>
                <li>✓ {isRu ? 'Брусчатка 80 мм (заказ 132 м²)' : 'Pavele 80 mm (132 m²)'}</li>
                <li>✓ {isRu ? 'Усиленный водоотвод 10 м' : 'Drenaj carosabil 10 m'}</li>
              </ul>
              <button
                type="button"
                className="preset-apply-btn"
                onClick={() => applyPreset('heavy')}
              >
                <span>{isRu ? 'Применить сценарий' : 'Aplică scenariul'}</span>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="preset-card">
              <div className="preset-card-header">
                <span className="preset-icon">🔄</span>
                <div>
                  <h4>{isRu ? 'Замена старого покрытия' : 'Renovare pavaj existent'}</h4>
                  <small>{isRu ? 'Демонтаж · 50 м² · Регулировка люков' : 'Demontare 50 m² · Ajustare cămine'}</small>
                </div>
              </div>
              <ul className="preset-features">
                <li>✓ {isRu ? 'Демонтаж старой плитки/асфальта 50 м²' : 'Demontare suprafață 50 m²'}</li>
                <li>✓ {isRu ? 'Вывоз строительного мусора 6 м³' : 'Evacuare deșeuri 6 m³'}</li>
                <li>✓ {isRu ? 'Коррекция корыта и укладка геотекстиля' : 'Pregătire teren și geotextil'}</li>
                <li>✓ {isRu ? 'Свежая подушка: щебень 9.5 м³ + песок 2.9 м³' : 'Straturi suport refăcute'}</li>
                <li>✓ {isRu ? 'Новые бордюры 30 м и брусчатка 54 м²' : 'Borduri noi și pavele'}</li>
                <li>✓ {isRu ? 'Регулировка 2 люков/колодцев в уровень' : 'Reglare 2 cămine la cotă'}</li>
              </ul>
              <button
                type="button"
                className="preset-apply-btn"
                onClick={() => applyPreset('renovation')}
              >
                <span>{isRu ? 'Применить сценарий' : 'Aplică scenariul'}</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'addons' && (
        <div className="toolkit-body">
          <div className="addons-grid">
            {/* Steps Calculator */}
            <div className="addon-tool-card">
              <div className="addon-header">
                <div className="item-icon bg-indigo">🪜</div>
                <div>
                  <h4>{isRu ? 'Калькулятор ступеней из брусчатки' : 'Calculator trepte din pavaj'}</h4>
                  <p>{isRu ? 'Расчёт длины ступеней и бетона фундамента' : 'Calcul lungime trepte și fundație'}</p>
                </div>
              </div>

              <div className="addon-inputs">
                <label className="toolkit-input-label">
                  <span>{isRu ? 'Количество ступеней' : 'Număr trepte'}</span>
                  <input
                    type="number"
                    min={1}
                    value={stepCountInput}
                    onChange={(e) => setStepCountInput(Math.max(0, Number(e.target.value) || 0))}
                  />
                </label>
                <label className="toolkit-input-label">
                  <span>{isRu ? 'Ширина лестницы / марша (м)' : 'Lățime treaptă (m)'}</span>
                  <input
                    type="number"
                    min={0.5}
                    step="0.1"
                    value={stepWidthInput}
                    onChange={(e) => setStepWidthInput(Math.max(0, Number(e.target.value) || 0))}
                  />
                </label>
              </div>

              <div className="addon-calc-result">
                <div>
                  <span>{isRu ? 'Общая длина ступеней:' : 'Lungime totală trepte:'}</span>
                  <b>{Math.round(stepCountInput * stepWidthInput * 10) / 10} м</b>
                </div>
                <div>
                  <span>{isRu ? 'Бетон фундамента ступеней:' : 'Beton fundație:'}</span>
                  <b>{Math.round(stepCountInput * stepWidthInput * 0.25 * 0.2 * 100) / 100} м³</b>
                </div>
              </div>

              <button
                type="button"
                className="addon-apply-btn"
                onClick={applySteps}
                disabled={stepCountInput <= 0 || stepWidthInput <= 0}
              >
                <Check size={16} />
                <span>{isRu ? 'Добавить ступени в смету' : 'Adaugă trepte în deviz'}</span>
              </button>
            </div>

            {/* Drainage Calculator */}
            <div className="addon-tool-card">
              <div className="addon-header">
                <div className="item-icon bg-cyan">
                  <Droplets size={20} />
                </div>
                <div>
                  <h4>{isRu ? 'Калькулятор водоотвода и ливнёвки' : 'Calculator rigole & drenaj'}</h4>
                  <p>{isRu ? 'Линейные лотки, точки сброса и бетонная обойма' : 'Rigole liniare și puncte evacuare'}</p>
                </div>
              </div>

              <div className="addon-inputs">
                <label className="toolkit-input-label">
                  <span>{isRu ? 'Длина водоотводных лотков (м)' : 'Lungime rigole liniare (m)'}</span>
                  <input
                    type="number"
                    min={1}
                    value={drainLengthInput}
                    onChange={(e) => setDrainLengthInput(Math.max(0, Number(e.target.value) || 0))}
                  />
                </label>
                <label className="toolkit-input-label">
                  <span>{isRu ? 'Точки водосброса / дождеприёмники (шт)' : 'Puncte evacuare (buc)'}</span>
                  <input
                    type="number"
                    min={1}
                    value={drainOutletsInput}
                    onChange={(e) => setDrainOutletsInput(Math.max(0, Number(e.target.value) || 0))}
                  />
                </label>
              </div>

              <div className="addon-calc-result">
                <div>
                  <span>{isRu ? 'Бетон для обоймы лотков:' : 'Beton fixare rigole:'}</span>
                  <b>{Math.round(drainLengthInput * 0.025 * 100) / 100} м³</b>
                </div>
                <div>
                  <span>{isRu ? 'Ориентир уклона водосброса:' : 'Pantă recomandată:'}</span>
                  <b>1 – 2% (1-2 см/м)</b>
                </div>
              </div>

              <button
                type="button"
                className="addon-apply-btn"
                onClick={applyDrainage}
                disabled={drainLengthInput <= 0 || drainOutletsInput <= 0}
              >
                <Check size={16} />
                <span>{isRu ? 'Добавить водоотвод в смету' : 'Adaugă drenaj în deviz'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'guide' && (
        <div className="toolkit-body">
          <div className="guide-container">
            <div className="guide-card">
              <h5>{isRu ? '📐 Толщина брусчатки и назначение' : 'Grosime pavele și destinație'}</h5>
              <ul>
                <li><b>40 мм:</b> {isRu ? 'Пешеходные зоны, садовые дорожки, отмостка вокруг дома.' : 'Zone pietonale, alei de grădină.'}</li>
                <li><b>60 мм:</b> {isRu ? 'Парковки легковых авто, въезды во двор, средняя нагрузка.' : 'Parcare auto ușor, curți rezidențiale.'}</li>
                <li><b>80 мм:</b> {isRu ? 'Грузовой транспорт, коммерческие площадки, АЗС, тяжёлый трафик.' : 'Camioane, platforme comerciale.'}</li>
              </ul>
            </div>

            <div className="guide-card">
              <h5>{isRu ? '🪨 Нормы расхода сыпучих материалов' : 'Norme consum agregate'}</h5>
              <ul>
                <li><b>{isRu ? 'Коэффициент уплотнения щебня:' : 'Coeficient compactare piatră:'}</b> 1.25 – 1.30. {isRu ? 'На 1 м³ плотного слоя требуется заказывать ~1.25 м³ щебня.' : 'Comandă = Volum × 1.25.'}</li>
                <li><b>{isRu ? 'Песчаная подушка:' : 'Nisip de poză:'}</b> {isRu ? 'Оптимально 4–5 см мытого песка или отсева фракции 0-4 мм.' : 'Grosime 4-5 cm nisip spălat.'}</li>
                <li><b>{isRu ? 'Песок для швов:' : 'Nisip pentru rosturi:'}</b> {isRu ? '3–5 кг сухого кварцевого песка на 1 м² брусчатки.' : '3-5 kg nisip cuarțos per m².'}</li>
              </ul>
            </div>

            <div className="guide-card">
              <h5>{isRu ? '🚧 Бордюры и бетонный замок' : 'Borduri și reazem de beton'}</h5>
              <ul>
                <li>{isRu ? 'Бордюры обязательно монтируются на бетонный замок (обойму) толщиной не менее 8–10 см.' : 'Bordurile se așază obligatoriu pe pat de beton.'}</li>
                <li><b>{isRu ? 'Расход бетона на бордюр:' : 'Consum beton per metru:'}</b> 0.02 – 0.03 м³ бетона марки M150–M200 на 1 погонный метр.</li>
                <li>{isRu ? 'Без бетонного упора брусчатка по краям разойдётся в первый же сезон.' : 'Fără reazem perimetral pavajul se deplasează.'}</li>
              </ul>
            </div>

            <div className="guide-card">
              <h5>{isRu ? '✂️ Запас на подрезку и рисунок' : 'Rezervă tăiere și model'}</h5>
              <ul>
                <li><b>{isRu ? 'Прямая укладка шов-в-шов:' : 'Model liniar:'}</b> {isRu ? '+5% к площади.' : '+5% la suprafață.'}</li>
                <li><b>{isRu ? 'Со смещением / Кирпичик:' : 'Model întrețesut:'}</b> {isRu ? '+7–8% к площади.' : '+7-8% la suprafață.'}</li>
                <li><b>{isRu ? 'Диагональная / Круговой узор:' : 'Model circular / diagonal:'}</b> {isRu ? '+12–15% к площади (много клиновидных подрезок).' : '+12-15% la suprafață.'}</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
