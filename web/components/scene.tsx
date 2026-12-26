import { Box, Canvas, Move, type SceneProps, Text, View } from '@/components/scene-kit';

const inbox = [
  { id: 4821, subject: 'Invoice shows the wrong address', open: 0 },
  { id: 0, subject: '', open: -1 },
  { id: 4819, subject: 'Cannot reset my password', open: 1 },
  { id: 0, subject: '', open: -1 },
  { id: 0, subject: '', open: -1 },
  { id: 4812, subject: 'How do I add a second user?', open: 2 },
];

/** A reply waits for a yes, open tickets rise out of the inbox, two Mayas step forward. */
export function Scene({ session, step, done }: SceneProps) {
  const drafted = session === 0 && step >= 1;
  return (
    <Canvas>
      <View on={session === 0}>
        <Text x={20} y={34} size={18} bold>
          Ticket 4821
        </Text>
        <g transform="translate(20 62)">
          <Box w={300} h={64} r={16} />
          <Text x={20} y={38} size={15}>
            Invoice shows the wrong address
          </Text>
        </g>
        <Move x={148} y={drafted ? 156 : 190} show={drafted}>
          <Box w={312} h={64} r={16} fill="none" stroke="brand" dashed />
          <Text x={20} y={38} size={15}>
            A new invoice is on its way.
          </Text>
        </Move>
        <Move show={drafted} delay={350}>
          <Text x={460} y={246} anchor="end" color="soft">
            Draft, not sent
          </Text>
        </Move>
        <Move x={300} y={done ? 276 : 296} show={session === 0 && done} delay={300}>
          <rect width="160" height="50" rx="12" fill="var(--site-accent)" className="scene-pulse" />
          <text x="80" y="31" fontSize="16" fontWeight="600" textAnchor="middle" fill="#17191c">
            Shall I send it?
          </text>
        </Move>
      </View>

      <View on={session === 1}>
        {inbox.map(({ id, subject, open }, index) => {
          const sorted = session === 1 && step >= 1;
          const y = sorted && open >= 0 ? 40 + open * 100 : 14 + index * 56;
          return (
            <Move
              key={index}
              x={sorted && open >= 0 ? 40 : 60}
              y={y}
              show={!sorted || open >= 0}
              delay={sorted ? Math.max(0, open) * 120 : 0}
            >
              <Box w={sorted && open >= 0 ? 400 : 360} h={sorted && open >= 0 ? 80 : 46} r={12} stroke={sorted ? 'accent' : undefined} />
              {open >= 0 ? (
                <Move show={sorted} delay={300}>
                  <Text x={22} y={34} size={13} color="soft">
                    {`Ticket ${id}`}
                  </Text>
                  <Text x={22} y={58} size={16} bold>
                    {subject}
                  </Text>
                </Move>
              ) : null}
              <Move show={!sorted}>
                <rect x="20" y="18" width={130 + ((index * 53) % 110)} height="10" rx="5" fill="var(--line)" />
              </Move>
            </Move>
          );
        })}
      </View>

      <View on={session === 2}>
        <g transform="translate(120 26)">
          <Box w={240} h={48} r={24} />
          <circle cx="28" cy="23" r="7" fill="none" stroke="var(--soft)" strokeWidth="2" />
          <path d="m33 28 6 6" stroke="var(--soft)" strokeWidth="2" strokeLinecap="round" />
          <Text x={52} y={30} size={16}>
            maya
          </Text>
        </g>
        {['Maya Chen', 'Maya Okafor'].map((name, index) => {
          const on = session === 2 && step >= 1;
          return (
            <Move key={name} x={on ? 34 + index * 212 : 140} y={112} scale={on ? 1 : 0.9} show={on}>
              <Box w={200} h={186} r={16} />
              <circle cx="100" cy="68" r="34" fill={index ? 'var(--brand)' : 'var(--site-accent)'} />
              <text x="100" y="76" fontSize="22" fontWeight="600" textAnchor="middle" fill={index ? 'var(--page)' : '#17191c'}>
                {name.split(' ').map((word) => word[0]).join('')}
              </text>
              <Text x={100} y={136} size={17} anchor="middle" bold>
                {name}
              </Text>
              <Move show={session === 2 && done}>
                <Text x={100} y={162} anchor="middle" color="soft">
                  This one?
                </Text>
              </Move>
            </Move>
          );
        })}
      </View>
    </Canvas>
  );
}
