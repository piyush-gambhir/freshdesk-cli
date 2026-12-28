import { Inbox, Reply, Users } from 'lucide-react';
import { site } from './site';

/** The words on the home page. */
export const home = {
  heading: 'Take your inbox to the terminal',
  intro:
    'Find open tickets, look up customers and preview replies yourself, or hand the work to your coding agent.',
  /** Tabs of the demo, in the order of the sessions in demo.json. */
  examples: [
    { title: 'Reply', icon: Reply },
    { title: 'Inbox', icon: Inbox },
    { title: 'Contacts', icon: Users },
  ],
  /** The social card's description. */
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
  cards: {
    title: 'Every card is one command',
    body: 'Pick one to copy the command behind it.',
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
  signIn: {
    title: 'Sign in',
    body: 'Give your Freshdesk name and paste an API key. It’s checked, then kept in your system keychain.',
    command: 'freshdesk auth login --domain your-team',
  },
};
