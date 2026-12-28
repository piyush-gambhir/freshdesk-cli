const inbox = [
  { id: 4821, subject: 'Invoice shows the wrong address' },
  { id: 4819, subject: 'Cannot reset my password' },
  { id: 4812, subject: 'How do I add a second user?' },
];

const contacts = [
  { id: 48062214907, name: 'Maya Chen', initials: 'MC' },
  { id: 48062198350, name: 'Maya Okafor', initials: 'MO' },
];

/** What each request found: a reply that waits for a yes, the open tickets, and two contacts. */
export function Scene({ session }: { session: number }) {
  return (
    <div className="@container h-full">
      {[<Draft key="draft" />, <Inbox key="inbox" />, <Contacts key="contacts" />][session]}
    </div>
  );
}

function Title({ children, note }: { children: string; note: string }) {
  return (
    <p className="mb-3 flex justify-between px-1 text-sm text-soft">
      <span>{children}</span>
      <span>{note}</span>
    </p>
  );
}

function Draft() {
  return (
    <div className="flex h-full flex-col">
      <Title note="Preview only">Ticket 4821</Title>
      <div className="flex flex-1 flex-col justify-between gap-4 rounded-lg bg-page p-4">
        <p className="mr-8 self-start rounded-2xl rounded-bl-sm bg-lift px-4 py-3 leading-snug @sm:mr-20">
          Invoice shows the wrong address
        </p>
        <div className="ml-8 self-end @sm:ml-20">
          <p className="rounded-2xl rounded-br-sm bg-accent px-4 py-3 text-lg font-medium leading-snug text-on-accent">
            A new invoice is on its way.
          </p>
          <p className="mt-2 text-right text-sm text-soft">Not sent</p>
        </div>
        <dl className="rounded-lg bg-raised px-4 py-3 text-sm">
          <dt className="text-soft">Plan hash</dt>
          <dd className="font-mono [overflow-wrap:anywhere]">
            8540317120c3fcca394aa88faef9d84eee67b77d44b056668a613761052ecd51
          </dd>
        </dl>
      </div>
    </div>
  );
}

function Inbox() {
  return (
    <div className="flex h-full flex-col">
      <Title note="3 open">Inbox</Title>
      <ul className="grid flex-1 gap-2">
        {inbox.map(({ id, subject }) => (
          <li key={id} className="flex items-center gap-4 rounded-lg bg-page px-4 py-4">
            <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-accent" />
            <span>
              <span className="block text-sm font-semibold text-accent-ink">#{id}</span>
              <span className="block text-lg font-medium leading-snug">{subject}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Contacts() {
  return (
    <div className="flex h-full flex-col">
      <Title note="2 matches">maya</Title>
      <ul className="grid flex-1 gap-2 @sm:grid-cols-2">
        {contacts.map(({ id, name, initials }) => (
          <li
            key={id}
            className="flex items-center gap-4 rounded-lg bg-page p-4 @sm:flex-col @sm:justify-center @sm:text-center"
          >
            <span
              aria-hidden="true"
              className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-lg font-semibold text-on-accent @sm:size-20 @sm:text-2xl"
            >
              {initials}
            </span>
            <span>
              <span className="block text-xl font-semibold tracking-[-0.02em]">{name}</span>
              <span className="font-mono text-sm text-soft">{id}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
