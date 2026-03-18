// src/components/features/WhyUs.tsx
import React from 'react';

interface BenefitCard {
  emoji: string;
  title: string;
  description: string;
}

const BENEFITS: BenefitCard[] = [
  {
    emoji: '🏆',
    title: 'Висока якість',
    description:
      'Ми використовуємо лише найкращий граніт та мармур від провідних постачальників з довговічними результатами.',
  },
  {
    emoji: '✅',
    title: 'Гарантія 10 років',
    description:
      'Гарантуємо якість та довіру — усі наші вироби супроводжуються гарантією на роботи та матеріали.',
  },
  {
    emoji: '💬',
    title: 'Індивідуальний підхід',
    description:
      'Кожен замовлення унікальний — ми враховуємо побажання та бюджет кожного клієнта з повагою.',
  },
];

export const WhyUs: React.FC = () => (
  <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
    <div className="mx-auto max-w-container px-4 sm:px-6 lg:px-8">
      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center mb-8 sm:mb-12 lg:mb-16 text-gray-900">
        Чому обирають нас?
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {BENEFITS.map((benefit, index) => (
          <div
            key={index}
            className="p-6 sm:p-8 bg-white rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl border-l-4 border-teal-500 transition"
          >
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">{benefit.emoji}</div>
            <h3 className="text-lg sm:text-2xl font-semibold mb-2 sm:mb-3 text-gray-900">
              {benefit.title}
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              {benefit.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
