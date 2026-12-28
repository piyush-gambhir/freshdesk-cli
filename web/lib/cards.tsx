import {
  ACCENT,
  BAD,
  type CardData,
  DEEP,
  DEEPER,
  FOG,
  GOOD,
  HIGHLIGHT,
  INK,
  Line,
  R,
  SOFT,
  T,
} from '@/components/card-kit';

const MINT = '#7fe3b4';

const open = [
  ['Wrong invoice address', '#4821, high', BAD],
  ['Password reset', '#4819, medium', HIGHLIGHT],
  ['Adding a second user', '#4812, low', GOOD],
] as const;

const contacts = [
  ['Maya Chen', '48062214907', 'MC'],
  ['Maya Okafor', '48062198350', 'MO'],
] as const;

/** A day at the support desk. Same tickets and people as demo.json. */
export const cards: CardData[] = [
  {
    command: 'freshdesk tickets get 4821 --include requester',
    fill: '#ffffff',
    face: (
      <>
        <T y={32} size={11} fill={SOFT}>
          From
        </T>
        <T y={48} size={14} weight={600}>
          Maya Chen
        </T>
        <R x={146} y={16} w={38} h={44} r={3} fill={ACCENT} />
        <R x={152} y={27} w={26} h={19} r={3} fill={INK} />
        <Line d="M154.5 30l10.5 8 10.5-8" color={ACCENT} width={2} />
        <Line d="M98 30q8-6 16 0t16 0 16 0 16 0M98 38q8-6 16 0t16 0 16 0 16 0M98 46q8-6 16 0t16 0 16 0 16 0" width={1.4} />
        <T y={92} size={20} weight={650}>
          <tspan x={16}>Invoice shows the</tspan>
          <tspan x={16} dy={22}>
            wrong address
          </tspan>
        </T>
        <T y={140} size={11.5}>
          <tspan x={16}>Hi, we moved offices in October</tspan>
          <tspan x={16} dy={16}>
            but the latest invoice still has
          </tspan>
          <tspan x={16} dy={16}>
            our old street on it. Could you
          </tspan>
          <tspan x={16} dy={16}>
            send a new one? Thank you!
          </tspan>
        </T>
      </>
    ),
  },
  {
    command: 'freshdesk tickets reply 4821 --body "A new invoice is on its way." --dry-run',
    fill: ACCENT,
    face: (
      <>
        <T y={36} size={20} weight={650}>
          Not sent yet
        </T>
        <R x={12} y={54} w={176} h={82} r={16} fill="#ffffff" />
        <path d="M160 128h22v26z" style={{ fill: '#ffffff' }} />
        <T y={88} size={21} weight={650}>
          <tspan x={26}>A new invoice</tspan>
          <tspan x={26} dy={24}>
            is on its way.
          </tspan>
        </T>
        <R x={12} y={164} w={176} h={44} r={10} fill={INK} />
        <T x={24} y={181} size={10.5} fill={FOG}>
          Dry run, plan hash
        </T>
        <g style={{ fontFamily: 'var(--font-mono)' }}>
          <T x={24} y={198} size={11} weight={600} fill="#ffffff">
            8540317120c3fcca…
          </T>
        </g>
      </>
    ),
  },
  {
    command: 'freshdesk tickets ratings 4807',
    fill: HIGHLIGHT,
    face: (
      <>
        <T y={32} size={12} weight={600}>
          Ticket 4807
        </T>
        <circle cx="100" cy="92" r="46" style={{ fill: INK }} />
        <Line d="M80 78v9M120 78v9" color={HIGHLIGHT} width={9} />
        <Line d="M73 100q27 31 54 0" color={HIGHLIGHT} width={7} />
        <T y={168} size={20} weight={650}>
          <tspan x={16}>“Fixed in an hour,</tspan>
          <tspan x={16} dy={23}>
            and so friendly.”
          </tspan>
        </T>
      </>
    ),
  },
  {
    command: 'freshdesk contacts autocomplete --term maya',
    fill: MINT,
    face: (
      <>
        <T y={36} size={20} weight={650}>
          Which Maya?
        </T>
        {contacts.map(([name, id, initials], index) => (
          <g key={id}>
            <R x={12} y={52 + index * 80} w={176} h={74} r={12} fill={index ? INK : '#ffffff'} />
            <circle
              cx="47"
              cy={89 + index * 80}
              r="23"
              style={{ fill: index ? ACCENT : HIGHLIGHT }}
            />
            <T x={index ? 36.5 : 36} y={94 + index * 80} size={15} weight={650}>
              {initials}
            </T>
            <T x={80} y={87 + index * 80} size={15} weight={650} fill={index ? '#ffffff' : INK}>
              {name}
            </T>
            <T x={80} y={103 + index * 80} size={11} fill={index ? FOG : SOFT}>
              {id}
            </T>
          </g>
        ))}
      </>
    ),
  },
  {
    command: 'freshdesk tickets search --query "status:2"',
    fill: DEEP,
    dark: true,
    face: (
      <>
        <T y={36} size={20} weight={650} fill="#ffffff">
          3 open tickets
        </T>
        {open.map(([subject, detail, color], index) => (
          <g key={detail}>
            <R x={12} y={52 + index * 53} w={176} h={48} r={9} fill={DEEPER} />
            <circle cx="29" cy={76 + index * 53} r="7" style={{ fill: color }} />
            <T x={46} y={73 + index * 53} size={13} weight={600} fill="#ffffff">
              {subject}
            </T>
            <T x={46} y={88 + index * 53} size={11} fill={FOG}>
              {detail}
            </T>
          </g>
        ))}
      </>
    ),
  },
];
