const INK = "#344740";
const BLUE = "#1b4895";
const EARTH = "#5c5852";
const IVORY = "#f6f4ee";
const SAND = "#ece7dc";
const PAPER = "#f3efe6";

export function PyramidModel() {
  return (
    <figure className="pyramid">
      <div className="pyramid__stage">
        <svg
          className="pyramid__art"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          role="img"
          aria-labelledby="pyramid-title pyramid-desc"
        >
          <title id="pyramid-title">Pause Lab workshop pyramid</title>
          <desc id="pyramid-desc">
            A pyramid in three tiers, rising to a point. Lead yourself is the widest tier, at the base. Lead others sits above it. Lead through change is at the top and builds on both.
          </desc>
          <polygon points="50,0 75,50 25,50" fill={IVORY} />
          <polygon points="25,50 75,50 87.5,75 12.5,75" fill={SAND} />
          <polygon points="12.5,75 87.5,75 100,100 0,100" fill={INK} />
          <path d="M25 50 H75" stroke={INK} strokeWidth="1.7" vectorEffect="non-scaling-stroke" />
          <polygon points="50,0 100,100 0,100" fill="none" stroke={INK} strokeWidth="1.7" strokeLinejoin="miter" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="pyramid__bands">
          <li className="pyramid__band pyramid__band--apex">
            <p className="pyramid__name">Lead <br className="pyramid__break" />through<br />change</p>
            <p className="pyramid__meta"><span>6 hours</span><span className="pyramid__dot"> · </span><span>Builds on both</span></p>
          </li>
          <li className="pyramid__band pyramid__band--mid">
            <p className="pyramid__name">Lead others</p>
            <p className="pyramid__meta"><span>3 hours</span><span className="pyramid__dot"> · </span><span>Builds on Lead yourself</span></p>
          </li>
          <li className="pyramid__band pyramid__band--base">
            <p className="pyramid__name">Lead yourself</p>
            <p className="pyramid__meta">1 hour · The foundation</p>
          </li>
        </ol>
      </div>
      <figcaption className="pyramid__caption">
        A sequential system. Each workshop depends on the one beneath it.
      </figcaption>
    </figure>
  );
}

function SpotFrame({ children, label }) {
  return (
    <svg className="workshop__spot" viewBox="0 0 260 188" role="img" aria-label={label}>
      <rect width="260" height="188" rx="12" fill={PAPER} />
      {children}
    </svg>
  );
}

export function SpotNervous() {
  return (
    <SpotFrame label="A leader looking internally fried, with stress lines around their head.">
      <ellipse cx="130" cy="172" rx="58" ry="7" fill={SAND} />
      <path
        d="M78 172 C80 132 96 116 130 116 C164 116 180 132 182 172"
        fill="#e7efe9"
        stroke={INK}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M108 128 C116 120 124 122 130 130 C136 122 144 120 152 128" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M92 142 C84 150 86 162 96 168" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M168 142 C176 150 174 162 164 168" fill="none" stroke={INK} strokeWidth="1.5" />
      <path d="M118 116 V128" stroke={INK} strokeWidth="1.4" />
      <path d="M142 116 V128" stroke={INK} strokeWidth="1.4" />
      <ellipse cx="130" cy="78" rx="32" ry="36" fill={IVORY} stroke={INK} strokeWidth="1.7" />
      <path d="M100 62 C104 42 118 34 130 36 C146 34 160 46 160 64" fill="#d9e2dc" stroke={INK} strokeWidth="1.5" />
      <path d="M104 68 L120 74" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M156 68 L140 74" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="114" cy="80" r="1.8" fill={INK} />
      <circle cx="146" cy="80" r="1.8" fill={INK} />
      <path d="M128 84 C130 90 132 92 130 96" fill="none" stroke={INK} strokeWidth="1.3" />
      <path d="M118 104 C124 108 136 108 142 104" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M108 96 H116" stroke={BLUE} strokeWidth="1.2" />
      <path d="M144 96 H152" stroke={BLUE} strokeWidth="1.2" />
      <path d="M98 86 C92 94 96 108 108 110" fill="none" stroke={INK} strokeWidth="1.4" />
      <path d="M162 86 C168 94 164 108 152 110" fill="none" stroke={INK} strokeWidth="1.4" />
      <path d="M72 48 L84 34 L76 56 L92 40" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M188 46 L176 32 L186 54 L168 38" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M88 26 L96 14 L102 28" fill="none" stroke={BLUE} strokeWidth="1.4" />
      <path d="M158 24 L168 12 L172 28" fill="none" stroke={BLUE} strokeWidth="1.4" />
      <path d="M130 20 V8" stroke={BLUE} strokeWidth="1.4" />
      <path d="M112 24 L102 12" stroke={BLUE} strokeWidth="1.4" />
      <path d="M148 24 L158 12" stroke={BLUE} strokeWidth="1.4" />
      <path d="M64 68 L54 62" stroke={BLUE} strokeWidth="1.3" />
      <path d="M196 68 L206 62" stroke={BLUE} strokeWidth="1.3" />
    </SpotFrame>
  );
}

export function SpotConflict() {
  return (
    <SpotFrame label="Two colleagues turning away from each other, with awkward tension between them.">
      <ellipse cx="130" cy="174" rx="96" ry="7" fill={SAND} />
      <path
        d="M28 172 C30 132 48 116 78 116 C100 116 112 132 114 172"
        fill="#e7efe9"
        stroke={INK}
        strokeWidth="1.7"
      />
      <path d="M58 128 C64 122 72 122 78 128" fill="none" stroke={INK} strokeWidth="1.4" />
      <ellipse cx="68" cy="78" rx="26" ry="30" fill={IVORY} stroke={INK} strokeWidth="1.7" />
      <path d="M46 64 C50 46 62 40 74 44 C84 42 92 54 90 70" fill="#d9e2dc" stroke={INK} strokeWidth="1.4" />
      <path d="M50 76 C54 74 58 74 60 76" fill="none" stroke={INK} strokeWidth="1.4" />
      <circle cx="54" cy="80" r="1.5" fill={INK} />
      <path d="M50 90 C54 92 58 92 60 90" fill="none" stroke={INK} strokeWidth="1.4" />
      <path d="M46 86 C42 90 42 96 46 98" fill="none" stroke={INK} strokeWidth="1.3" />
      <path d="M48 96 C40 108 42 124 52 134" fill="none" stroke={INK} strokeWidth="1.4" />
      <path
        d="M232 172 C230 132 212 116 182 116 C160 116 148 132 146 172"
        fill="#efe8dc"
        stroke={INK}
        strokeWidth="1.7"
      />
      <path d="M182 128 C188 122 196 122 202 128" fill="none" stroke={INK} strokeWidth="1.4" />
      <ellipse cx="192" cy="78" rx="26" ry="30" fill={IVORY} stroke={INK} strokeWidth="1.7" />
      <path d="M170 70 C174 48 188 40 200 46 C212 50 216 64 212 78" fill="#cfd8d2" stroke={INK} strokeWidth="1.4" />
      <path d="M200 76 C204 74 208 74 210 76" fill="none" stroke={INK} strokeWidth="1.4" />
      <circle cx="206" cy="80" r="1.5" fill={INK} />
      <path d="M200 90 C204 92 208 92 210 90" fill="none" stroke={INK} strokeWidth="1.4" />
      <path d="M214 86 C218 90 218 96 214 98" fill="none" stroke={INK} strokeWidth="1.3" />
      <path d="M212 96 C220 108 218 124 208 134" fill="none" stroke={INK} strokeWidth="1.4" />
      <path d="M118 78 H142" stroke={BLUE} strokeWidth="1.4" strokeDasharray="2.5 3.5" />
      <path d="M120 94 H140" stroke={BLUE} strokeWidth="1.4" strokeDasharray="2.5 3.5" />
      <path d="M122 110 H138" stroke={EARTH} strokeWidth="1.3" strokeDasharray="2.5 3.5" />
    </SpotFrame>
  );
}

export function SpotReorg() {
  return (
    <SpotFrame label="A department org chart reshuffling, with dashed arrows between boxes.">
      <rect x="98" y="18" width="64" height="32" rx="3" fill={IVORY} stroke={INK} strokeWidth="1.6" />
      <path d="M110 34 H150" stroke={INK} strokeWidth="1.35" />
      <path d="M130 50 V66" stroke={INK} strokeWidth="1.45" />
      <path d="M62 66 H198" stroke={INK} strokeWidth="1.45" />
      <path d="M62 66 V80" stroke={INK} strokeWidth="1.45" />
      <path d="M130 66 V80" stroke={INK} strokeWidth="1.45" />
      <path d="M198 66 V80" stroke={INK} strokeWidth="1.45" />
      <rect x="30" y="80" width="64" height="32" rx="3" fill={SAND} stroke={INK} strokeWidth="1.6" />
      <path d="M42 96 H82" stroke={INK} strokeWidth="1.35" />
      <rect x="98" y="80" width="64" height="32" rx="3" fill={IVORY} stroke={INK} strokeWidth="1.6" />
      <path d="M110 96 H150" stroke={INK} strokeWidth="1.35" />
      <rect x="166" y="80" width="64" height="32" rx="3" fill={SAND} stroke={INK} strokeWidth="1.6" />
      <path d="M178 96 H218" stroke={INK} strokeWidth="1.35" />
      <path
        d="M62 112 C62 138 96 140 130 140"
        fill="none"
        stroke={BLUE}
        strokeWidth="1.5"
        strokeDasharray="3.5 4"
      />
      <path d="M130 140 L120 134 M130 140 L120 146" fill="none" stroke={BLUE} strokeWidth="1.5" />
      <path
        d="M198 112 C198 152 164 156 130 156"
        fill="none"
        stroke={BLUE}
        strokeWidth="1.5"
        strokeDasharray="3.5 4"
      />
      <path d="M130 156 L140 150 M130 156 L140 162" fill="none" stroke={BLUE} strokeWidth="1.5" />
      <rect x="98" y="128" width="64" height="32" rx="3" fill={IVORY} stroke={BLUE} strokeWidth="1.7" />
      <path d="M110 144 H150" stroke={BLUE} strokeWidth="1.35" />
    </SpotFrame>
  );
}
