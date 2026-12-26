import {
  ACCENT,
  Command,
  FOG,
  GOOD,
  INK,
  Line,
  NIGHT,
  PANEL,
  PAPER,
  Pill,
  R,
  SOFT,
  SUN,
  Sheet,
  T,
} from '@/components/card-kit';

const stars = 'M0-10 2.9-3.6 9.9-2.9 4.6 1.8 6.2 8.6 0 5 -6.2 8.6 -4.6 1.8 -9.9-2.9 -2.9-3.6Z';

/** A support desk on a Friday. */
export const cards = [
  <Sheet key="email" fill={PAPER}>
    <R x={150} y={14} w={36} h={42} r={2} fill={ACCENT} />
    <circle cx="168" cy="31" r="9" style={{ fill: PAPER }} />
    <path d="M155 50l9-12 7 8 5-5 6 9z" style={{ fill: PAPER }} />
    <Line d="M104 28q8-6 16 0t16 0 16 0M104 36q8-6 16 0t16 0 16 0" color={INK} width={1.4} />
    <T y={34} size={8} fill={SOFT}>
      From
    </T>
    <T y={48} size={13} weight={600}>
      Maya Chen
    </T>
    <T y={90} size={16} weight={600}>
      <tspan x={16}>Invoice shows the</tspan>
      <tspan x={16} dy={18}>
        wrong address
      </tspan>
    </T>
    <T y={134} size={9}>
      <tspan x={16}>Hi, we moved offices in October</tspan>
      <tspan x={16} dy={14}>
        but the latest invoice still has
      </tspan>
      <tspan x={16} dy={14}>
        our old street on it. Could you
      </tspan>
      <tspan x={16} dy={14}>
        send a new one? Thank you!
      </tspan>
    </T>
    <T y={200} size={9}>
      Maya
    </T>
    <Command>freshdesk tickets get 4821</Command>
  </Sheet>,
  <Sheet key="queue">
    <T y={30} size={14} weight={600}>
      Open tickets
    </T>
    {[
      { id: 4821, text: 'Wrong invoice address', tag: 'High', color: '#e4492f' },
      { id: 4819, text: 'Can’t reset password', tag: 'Medium', color: '#b26a00' },
      { id: 4812, text: 'Adding a second user', tag: 'Low', color: GOOD },
    ].map(({ id, text, tag, color }, index) => (
      <g key={id}>
        <R x={10} y={44 + index * 54} w={180} h={48} r={8} fill="#f3f3f5" />
        <R x={10} y={44 + index * 54} w={5} h={48} r={2.5} fill={color} />
        <T x={24} y={61 + index * 54} size={10} weight={600}>
          {text}
        </T>
        <T x={24} y={79 + index * 54} size={8} fill={SOFT}>
          {`#${id}`}
        </T>
        <Pill x={56} y={69 + index * 54} w={tag.length * 4.4 + 14} fill={color}>
          {tag}
        </Pill>
      </g>
    ))}
    <Command>freshdesk tickets list</Command>
  </Sheet>,
  <Sheet key="reply" fill={ACCENT}>
    <R x={14} y={18} w={138} h={52} r={14} fill="#ffffff" />
    <path d="M22 58v20l18-12z" style={{ fill: '#ffffff' }} />
    <T x={28} y={40} size={11} weight={600}>
      <tspan x={28}>Where is my</tspan>
      <tspan x={28} dy={15}>
        new invoice?
      </tspan>
    </T>
    <R x={36} y={88} w={150} h={70} r={14} fill={INK} />
    <path d="M178 146v20l-18-12z" style={{ fill: INK }} />
    <T x={50} y={110} size={11} weight={600} fill="#ffffff">
      <tspan x={50}>It’s on its way. We</tspan>
      <tspan x={50} dy={15}>
        fixed the address and
      </tspan>
      <tspan x={50} dy={15}>
        sent it again.
      </tspan>
    </T>
    <R x={14} y={180} w={88} h={34} r={14} fill="#ffffff" />
    <path d="M22 202v20l18-12z" style={{ fill: '#ffffff' }} />
    <T x={28} y={201} size={11} weight={600}>
      Thank you!
    </T>
    <Command fill={INK}>freshdesk tickets reply 4821</Command>
  </Sheet>,
  <Sheet key="sla" fill={NIGHT}>
    <T y={30} size={14} weight={600} fill="#ffffff">
      First reply due
    </T>
    <circle cx="100" cy="118" r="62" style={{ fill: 'none', stroke: PANEL, strokeWidth: 14 }} />
    <path
      d="M100 56A62 62 0 1 1 41 99"
      strokeWidth="14"
      strokeLinecap="round"
      style={{ fill: 'none', stroke: SUN }}
    />
    <T x={100} y={121} size={32} weight={600} fill="#ffffff" middle>
      1h 24m
    </T>
    <T x={100} y={136} size={8.5} fill={FOG} middle>
      left today
    </T>
    <T y={210} size={9} fill="#ffffff">
      Can’t reset password
    </T>
    <Command fill={FOG}>freshdesk sla-policies list</Command>
  </Sheet>,
  <Sheet key="rating" fill={SUN}>
    <T y={32} size={13} weight={600}>
      How did we do?
    </T>
    {[0, 1, 2, 3, 4].map((index) => (
      <path key={index} transform={`translate(${30 + index * 34} 68) scale(1.45)`} d={stars} style={{ fill: index < 4 ? INK : '#d99f00' }} />
    ))}
    <T y={122} size={17} weight={600}>
      <tspan x={16}>“Fixed in an hour,</tspan>
      <tspan x={16} dy={20}>
        and so friendly.”
      </tspan>
    </T>
    <circle cx="29" cy="178" r="13" style={{ fill: INK }} />
    <T x={29} y={181.5} size={10} weight={600} fill={SUN} middle>
      M
    </T>
    <T x={50} y={176} size={10} weight={600}>
      Maya Okafor
    </T>
    <T x={50} y={188} size={8}>
      Ticket 4807
    </T>
    <Command fill={INK}>freshdesk contacts get</Command>
  </Sheet>,
  <Sheet key="article" fill="#dcebff">
    <R x={0} w={200} h={10} fill="#3a7bd5" />
    <T y={36} size={8} weight={600} fill="#24599f">
      Help centre
    </T>
    <T y={56} size={17} weight={600}>
      <tspan x={16}>Reset your</tspan>
      <tspan x={16} dy={19}>
        password
      </tspan>
    </T>
    {['Open the sign-in page', 'Choose “Forgot password”', 'Follow the link we email'].map((step, index) => (
      <g key={step}>
        <R x={12} y={92 + index * 36} w={176} h={30} r={8} fill="#ffffff" />
        <circle cx="28" cy={107 + index * 36} r="8.5" style={{ fill: '#3a7bd5' }} />
        <T x={28} y={110 + index * 36} size={9} weight={600} fill="#ffffff" middle>
          {index + 1}
        </T>
        <T x={43} y={110 + index * 36} size={9} weight={500}>
          {step}
        </T>
      </g>
    ))}
    <Command>freshdesk solutions articles</Command>
  </Sheet>,
];
