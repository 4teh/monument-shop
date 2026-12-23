interface IconProps {
  className?: string;
  strokeWidth?: number;
}

const Icon = ({ path, className = 'w-5 h-5', strokeWidth = 1.5 }: IconProps & { path: string }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
    <path d={path} />
  </svg>
);

export const PhoneIcon = (props: IconProps) => <Icon {...props} path="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.48-4.18-7.076-7.076l1.293-.97c.362-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />;
export const EmailIcon = (props: IconProps) => <Icon {...props} path="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />;
export const ClockIcon = (props: IconProps) => <Icon {...props} path="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />;
export const MapPinIcon = (props: IconProps) => <Icon {...props} path="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />;
export const MonumentIcon = (props: IconProps) => <Icon {...props} path="M8 21h8M10 21v-2a2 2 0 012-2h0a2 2 0 012 2v2M7 17V8a5 5 0 0110 0v9a1 1 0 01-1 1H8a1 1 0 01-1-1z M12 8v4m-2-2h4" />;
export const CartIcon = (props: IconProps) => <Icon {...props} path="M2.25 3h1.4c.5 0 1 .35 1.1.85l.4 1.4m0 0L7.5 14.25h11.2c1.1-2.3 2.1-4.7 2.9-7.2A60 60 0 005.15 5.25zM7.5 14.25a3 3 0 00-3 3h15.75M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />;
export const UserIcon = (props: IconProps) => <Icon {...props} path="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.1a7.5 7.5 0 0115 0A17.9 17.9 0 0112 21.75c-2.7 0-5.2-.6-7.5-1.65z" />;
export const LockIcon = (props: IconProps) => <Icon {...props} path="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />;
export const MenuIcon = (props: IconProps) => <Icon {...props} path="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />;
export const CloseIcon = (props: IconProps) => <Icon {...props} path="M6 18L18 6M6 6l12 12" />;
export const SearchIcon = (props: IconProps) => <Icon {...props} path="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />;
export const CheckIcon = (props: IconProps) => <Icon {...props} path="M5 13l4 4L19 7" />;
export const WarningIcon = (props: IconProps) => <Icon {...props} path="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />;
export const ImageIcon = (props: IconProps) => <Icon {...props} path="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />;
export const CalendarIcon = (props: IconProps) => <Icon {...props} path="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z" />;
export const ArrowLeftIcon = (props: IconProps) => <Icon {...props} path="M10 19l-7-7m0 0l7-7m-7 7h18" />;
export const ChevronLeftIcon = (props: IconProps) => <Icon {...props} path="M15 19l-7-7 7-7" />;
export const ChevronDownIcon = (props: IconProps) => <Icon {...props} path="M19.5 8.25l-7.5 7.5-7.5-7.5" />;
export const PencilIcon = (props: IconProps) => <Icon {...props} path="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />;
export const TrashIcon = (props: IconProps) => <Icon {...props} path="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />;
