import { site } from './site';

/** The words on the home page. */
export const home = {
  lede:
    'Your agent can look up tickets and customers, and show you a reply word for word before it goes out.',
  installNote: 'This gets the latest release and puts it on your machine.',
  structuredDescription: site.description,
  keywords: [
    'coding agent',
    'AI agent CLI',
    'agent harness',
    'MCP-free shell integration',
    'terminal automation',
    'Freshdesk automation',
    'helpdesk CLI',
  ],
  agent: {
    service: 'Freshdesk',
    skillPath: 'freshdesk/SKILL.md',
    skillCommand: 'npx skills add piyush-gambhir/freshdesk-cli@freshdesk',
    loginCommand: 'freshdesk auth login --domain your-team',
    checkCommand: 'freshdesk auth status --verify -o json',
    resolveCommand: 'freshdesk commands resolve -- tickets delete 4821',
    envPrefix: 'FRESHDESK',
    reads: ['tickets list', 'contacts list'],
    writes: ['tickets reply', 'tickets delete'],
  },
  coversIntro: 'Tickets first, and the rest of the account behind them.',
  areas: [
    {
      title: 'Tickets and conversations',
      body: 'List, search and read tickets. Preview updates, notes, replies and attachments before they go out.',
      href: '/docs/commands/tickets',
    },
    {
      title: 'Customers',
      body: 'Read contacts and companies, and the custom fields on your account.',
      href: '/docs/commands/customers',
    },
    {
      title: 'Knowledge base and forums',
      body: 'Browse categories, folders, articles, translations and community forums.',
      href: '/docs/commands/knowledge-base',
    },
    {
      title: 'Administration',
      body: 'Look at agents, groups, ticket fields, automations and SLAs.',
      href: '/docs/commands/administration',
    },
    {
      title: 'Safer changes',
      body: 'Preview a request offline, then approve that exact request and nothing else.',
      href: '/docs/safety',
    },
  ],
  steps: [
    {
      title: 'Sign in',
      body: 'Give your Freshdesk name and paste an API key. It’s checked, then kept in your system keychain.',
      command: 'freshdesk auth login --domain your-team',
    },
    {
      title: 'Try it',
      body: 'Read tickets with changes switched off.',
      command: 'freshdesk --read-only tickets list --per-page 10',
    },
  ],
};
