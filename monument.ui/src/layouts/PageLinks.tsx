import { Link } from 'react-router-dom';
import { ACCOUNT_LINK, NAV_LINKS } from './navigation';

const LINKS = [...NAV_LINKS, ACCOUNT_LINK];

/** Text written by an administrator, where the name of a page in quotes, such as «Контакти», becomes a link to it. */
export const PageLinks = ({ text }: { text: string }) => text.split(/(«[^»]+»)/).map((part, index) => {
  const link = LINKS.find(({ label }) => part === `«${label}»`);
  return link ? <Link key={index} to={link.to} className="font-medium text-gold-dark underline underline-offset-2">{link.label}</Link> : part;
});
