import { Link } from 'react-router-dom';
import { PageHero } from '@/components/shared/PageHero';
import { PageMessage } from '@/components/shared/PageMessage';
import { ProductImage } from '@/components/shared/ProductImage';
import { Spinner } from '@/components/shared/Spinner';
import { useMaterials } from '@/services/queries';
import type { Material } from '@/types/models';
import { usePageTitle } from '@/utils/usePageTitle';

const MaterialCard = ({ material: { id, name, description, imageUrl } }: { material: Material }) => (
  <li className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-500 hover:border-gold/30 hover:shadow-xl">
    <div className="aspect-[4/3] overflow-hidden bg-slate-50">
      <ProductImage url={imageUrl} alt="" />
    </div>
    <div className="flex flex-grow flex-col p-5 sm:p-6">
      <h2 className="mb-2 font-serif text-xl font-bold text-slate-900">{name}</h2>
      <p className="mb-6 text-sm leading-relaxed text-slate-600">{description}</p>
      <Link to={`/?material=${id}`} aria-label={`Вироби з цього каменю: ${name}`} className="mt-auto self-start border-t border-gold/40 pt-3 text-sm font-bold text-gold-dark hover:underline">
        Вироби з цього каменю
      </Link>
    </div>
  </li>
);

const MaterialList = () => {
  const { data: materials, isPending } = useMaterials();

  if (isPending) return <Spinner text="Завантажуємо матеріали..." />;
  if (!materials) return <PageMessage title="Матеріали тимчасово недоступні" text="Перевірте з'єднання та оновіть сторінку." />;
  if (materials.length === 0) return <PageMessage title="Матеріалів поки немає" text="Зверніться до менеджера, щоб дізнатися про доступний камінь." />;

  return (
    <ul className="mx-auto grid max-w-[1400px] gap-8 px-4 pb-12 pt-6 animate-fade-in sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8 lg:pb-20 lg:pt-10 xl:grid-cols-4">
      {materials.map(material => <MaterialCard key={material.id} material={material} />)}
    </ul>
  );
};

export const Materials = () => {
  usePageTitle('Матеріали');

  return (
    <>
      <PageHero title="Матеріали">Натуральний камінь, з якого ми виготовляємо пам'ятники.</PageHero>
      <MaterialList />
    </>
  );
};
