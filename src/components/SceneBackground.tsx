import { CategoryIllustration } from './CategoryIllustration';

type Props = {
  step: number;
  slug: string;
};

export function SceneBackground({ step, slug }: Props) {
  return (
    <div className={`scene-background scene-step-${step}`} aria-hidden="true">
      <div className="scene-glow" />
      <svg className="scene-blueprint" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <g className="scene-plan-lines">
          <path d="M-80 180H290V72h252v206h322V112h338v142h478" />
          <path d="M78 876V644h232v-92h236v231h265V615h296v183h413" />
          <path d="M188 180v126h104v128M542 278v134h165m495-158v134h120" />
          <circle cx="1410" cy="190" r="116" />
          <circle cx="1410" cy="190" r="82" />
          <path d="M1294 190h232M1410 74v232" />
          <path d="M34 448h218m-109-72v144M1160 690h330m-165-120v240" />
        </g>
        <g className="scene-measures">
          <path d="M84 152h210m-210-8v16m210-16v16" />
          <path d="M1268 852h218m-218-8v16m218-16v16" />
          <text x="165" y="139">FORMA / 1:50</text>
          <text x="1350" y="838">{String(step + 1).padStart(2, '0')} / 05</text>
        </g>
      </svg>
      <div className="scene-category-art" key={`${step}-${slug}`}>
        <CategoryIllustration slug={slug} />
      </div>
      <div className="scene-orbit scene-orbit-one" />
      <div className="scene-orbit scene-orbit-two" />
    </div>
  );
}
