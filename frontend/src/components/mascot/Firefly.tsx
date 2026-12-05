import { useId, type CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * The DevTech firefly — "the little guide". A layered 2.5D vector character drawn after the mascot reference
 * (docs/brand/mascot-reference.png): a big glossy olive head lit from below by its own glow, huge glassy green eyes
 * with layered highlights, iridescent veined wings, tiny arms and a bright lime abdomen with bloom.
 * Every part is its own layer so it moves independently (styles/mascot.css):
 *   bloom · wings (4, flap + shimmer) · antennae (sway, flickering tips) · thorax + arms · abdomen (breathes,
 *   glow pulse) · head (idle sway) › tilt (expressions) › eyes (gaze follows --look-x/--look-y, idle wander,
 *   blinking lids) · cheeks · mouth (per expression).
 * It is NOT a 3D model and does not pretend to be one; an official vector/3D asset can replace this file without
 * touching the mascot system. Purely decorative (aria-hidden) — the guide's messages are text elsewhere.
 */

export type FireflyExpression = "happy" | "curious" | "excited" | "sleepy";

const EYES = [
  { cx: 95, cy: 106 },
  { cx: 145, cy: 106 },
];

export function Firefly({
  expression = "happy",
  className,
  style,
}: {
  expression?: FireflyExpression;
  className?: string;
  style?: CSSProperties;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const g = (name: string) => `${name}-${id}`;
  const url = (name: string) => `url(#${g(name)})`;

  return (
    <svg
      viewBox="0 0 240 240"
      className={cn("firefly", className)}
      style={style}
      data-expression={expression}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={g("bloom")} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e4ff8a" stopOpacity="0.75" />
          <stop offset="30%" stopColor="#b6f04e" stopOpacity="0.32" />
          <stop offset="65%" stopColor="#7fd23a" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#7fd23a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g("wing")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#efffc4" stopOpacity="0.82" />
          <stop offset="35%" stopColor="#bdf27a" stopOpacity="0.5" />
          <stop offset="70%" stopColor="#86d957" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#5fbf4a" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={g("wingSheen")} cx="30%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={g("belly")} cx="50%" cy="60%" r="62%">
          <stop offset="0%" stopColor="#fdffe8" />
          <stop offset="28%" stopColor="#ecff9c" />
          <stop offset="62%" stopColor="#b9f04c" />
          <stop offset="100%" stopColor="#5fa82a" />
        </radialGradient>
        <radialGradient id={g("thorax")} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#4a5a30" />
          <stop offset="100%" stopColor="#1a2412" />
        </radialGradient>
        <radialGradient id={g("head")} cx="40%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#54653a" />
          <stop offset="40%" stopColor="#3a4826" />
          <stop offset="78%" stopColor="#212c16" />
          <stop offset="100%" stopColor="#141c0d" />
        </radialGradient>
        <linearGradient id={g("rim")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="50%" stopColor="#c6ff5e" stopOpacity="0" />
          <stop offset="88%" stopColor="#c6ff5e" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#e6ff9a" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id={g("iris")} cx="50%" cy="66%" r="62%">
          <stop offset="0%" stopColor="#e9ffa6" />
          <stop offset="30%" stopColor="#9cf05c" />
          <stop offset="68%" stopColor="#3fbf4f" />
          <stop offset="100%" stopColor="#14602b" />
        </radialGradient>
        <linearGradient id={g("eyeShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Bloom: the light the firefly casts into the scene. */}
      <circle className="firefly__halo" cx="120" cy="178" r="104" fill={url("bloom")} />

      {/* Wings — behind the body; each flaps around its shoulder joint and shimmers. */}
      <g className="firefly__wings">
        {[
          { cls: "firefly__wing--l", d: "M104 128 C 70 84, 10 70, 6 106 C 2 140, 52 160, 104 140 Z", veins: "M102 132 C 76 112, 44 100, 18 104 M102 134 C 78 132, 50 136, 22 128 M100 136 C 80 146, 56 152, 34 150" },
          { cls: "firefly__wing--r", d: "M136 128 C 170 84, 230 70, 234 106 C 238 140, 188 160, 136 140 Z", veins: "M138 132 C 164 112, 196 100, 222 104 M138 134 C 162 132, 190 136, 218 128 M140 136 C 160 146, 184 152, 206 150" },
          { cls: "firefly__wing--l2", d: "M104 146 C 78 152, 44 176, 52 196 C 60 212, 94 192, 108 156 Z", veins: "M104 150 C 88 164, 70 180, 60 194" },
          { cls: "firefly__wing--r2", d: "M136 146 C 162 152, 196 176, 188 196 C 180 212, 146 192, 132 156 Z", veins: "M136 150 C 152 164, 170 180, 180 194" },
        ].map((wing) => (
          <g key={wing.cls} className={`firefly__wing ${wing.cls}`}>
            <path d={wing.d} fill={url("wing")} stroke="#e6ffa8" strokeOpacity="0.8" strokeWidth="1.3" />
            <path d={wing.d} fill={url("wingSheen")} className="firefly__wing-sheen" />
            <path d={wing.veins} fill="none" stroke="#e2ffd0" strokeOpacity="0.45" strokeWidth="0.9" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* Antennae with glowing tips. */}
      <g className="firefly__antenna firefly__antenna--l">
        <path d="M106 56 C 100 36, 86 20, 70 16" fill="none" stroke="#18220f" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="69" cy="15" r="10" fill={url("bloom")} />
        <circle className="firefly__tip" cx="69" cy="15" r="5.5" fill="#e4ff8a" />
        <circle cx="67.5" cy="13.2" r="1.8" fill="#ffffff" opacity="0.9" />
      </g>
      <g className="firefly__antenna firefly__antenna--r">
        <path d="M134 56 C 140 36, 154 20, 170 16" fill="none" stroke="#18220f" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="171" cy="15" r="10" fill={url("bloom")} />
        <circle className="firefly__tip" cx="171" cy="15" r="5.5" fill="#e4ff8a" />
        <circle cx="169.5" cy="13.2" r="1.8" fill="#ffffff" opacity="0.9" />
      </g>

      {/* Abdomen: glowing, breathing, with segment bands and a hot core. */}
      <g className="firefly__belly">
        <ellipse cx="120" cy="184" rx="34" ry="31" fill={url("belly")} />
        <path d="M90 170 Q120 161 150 170" fill="none" stroke="#3c5a1e" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
        <path d="M87 182 Q120 175 153 182" fill="none" stroke="#3c5a1e" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
        <ellipse className="firefly__belly-core" cx="120" cy="192" rx="19" ry="14" fill="#ffffff" opacity="0.6" />
        <ellipse cx="108" cy="176" rx="7" ry="3.5" fill="#ffffff" opacity="0.55" transform="rotate(-18 108 176)" />
      </g>

      {/* Thorax and tiny arms. */}
      <ellipse cx="120" cy="154" rx="22" ry="13" fill={url("thorax")} />
      <g className="firefly__arms">
        <path className="firefly__arm firefly__arm--l" d="M104 156 C 96 162, 92 168, 94 174" fill="none" stroke="#1f2b14" strokeWidth="4" strokeLinecap="round" />
        <path className="firefly__arm firefly__arm--r" d="M136 156 C 144 162, 148 168, 146 174" fill="none" stroke="#1f2b14" strokeWidth="4" strokeLinecap="round" />
        <circle cx="94" cy="175" r="3" fill="#c6ff5e" opacity="0.8" />
        <circle cx="146" cy="175" r="3" fill="#c6ff5e" opacity="0.8" />
      </g>

      {/* Head: idle sway › expression tilt › face. */}
      <g className="firefly__head">
        <g className="firefly__tilt">
          <ellipse cx="120" cy="104" rx="64" ry="60" fill={url("head")} />
          <ellipse cx="120" cy="104" rx="64" ry="60" fill={url("rim")} />
          <ellipse cx="94" cy="62" rx="26" ry="12" fill="#ffffff" opacity="0.13" transform="rotate(-20 94 62)" />
          <ellipse cx="84" cy="58" rx="9" ry="4" fill="#ffffff" opacity="0.22" transform="rotate(-24 84 58)" />

          {EYES.map((eye, i) => (
            <path
              key={`brow-${i}`}
              className={`firefly__brow firefly__brow--${i === 0 ? "l" : "r"}`}
              d={`M${eye.cx - 18} ${eye.cy - 37} Q${eye.cx} ${eye.cy - 45} ${eye.cx + 18} ${eye.cy - 37}`}
              fill="none"
              stroke="#0d150a"
              strokeOpacity="0.55"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ))}

          {EYES.map((eye, i) => (
            <g key={i} className="firefly__eye">
              <ellipse cx={eye.cx} cy={eye.cy} rx="26" ry="29" fill="#060b05" />
              <g className="firefly__gaze">
                <g className="firefly__wander">
                  <ellipse cx={eye.cx} cy={eye.cy + 1.5} rx="22" ry="25" fill={url("iris")} />
                  <ellipse cx={eye.cx} cy={eye.cy + 1.5} rx="22" ry="25" fill="none" stroke="#0e4a22" strokeWidth="2.2" opacity="0.8" />
                  <ellipse cx={eye.cx} cy={eye.cy + 4} rx="12" ry="14" fill="#040a06" />
                  <path d={`M${eye.cx - 14} ${eye.cy + 15} Q${eye.cx} ${eye.cy + 25} ${eye.cx + 14} ${eye.cy + 15}`} fill="none" stroke="#e6ffb0" strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
                  <ellipse className="firefly__sparkle" cx={eye.cx - 8} cy={eye.cy - 9} rx="7.5" ry="6" fill="#ffffff" transform={`rotate(-25 ${eye.cx - 8} ${eye.cy - 9})`} />
                  <circle cx={eye.cx + 8} cy={eye.cy + 9} r="3" fill="#ffffff" opacity="0.95" />
                  <circle cx={eye.cx + 11} cy={eye.cy - 4} r="1.4" fill="#ffffff" opacity="0.8" />
                </g>
              </g>
              <ellipse cx={eye.cx} cy={eye.cy} rx="26" ry="29" fill={url("eyeShade")} />
              <ellipse className="firefly__lid" cx={eye.cx} cy={eye.cy} rx="27.5" ry="30.5" fill="#2b3920" />
            </g>
          ))}

          <ellipse cx="74" cy="134" rx="9" ry="5" fill="#c6ff5e" opacity="0.26" />
          <ellipse cx="166" cy="134" rx="9" ry="5" fill="#c6ff5e" opacity="0.26" />

          <path className="firefly__mouth firefly__mouth--happy" d="M110 138 Q120 147 130 138" fill="none" stroke="#0a1207" strokeWidth="3.2" strokeLinecap="round" />
          <g className="firefly__mouth firefly__mouth--excited">
            <path d="M106 135 Q120 155 134 135 Z" fill="#0a1207" stroke="#0a1207" strokeWidth="2" strokeLinejoin="round" />
            <path d="M113 145 Q120 151 127 145" fill="#7fd23a" opacity="0.8" />
          </g>
          <ellipse className="firefly__mouth firefly__mouth--curious" cx="120" cy="141" rx="4.5" ry="5" fill="#0a1207" />
          <path className="firefly__mouth firefly__mouth--sleepy" d="M112 141 Q120 143 128 141" fill="none" stroke="#0a1207" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
