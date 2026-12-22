import { ButtonLink } from '@/components/shared/Button';
import { PageMessage } from '@/components/shared/PageMessage';
import { usePageTitle } from '@/utils/usePageTitle';

export const NotFound = () => {
  usePageTitle('Сторінку не знайдено');
  return (
    <PageMessage title="Сторінку не знайдено" text="Можливо, посилання застаріло або містить помилку.">
      <ButtonLink to="/" variant="gold">До каталогу</ButtonLink>
    </PageMessage>
  );
};
