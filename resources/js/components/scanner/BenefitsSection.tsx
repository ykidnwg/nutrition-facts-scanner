
import { Zap, ChartNoAxesCombined, HeartPulse } from 'lucide-react';

const benefits = [
    {
        icon: Zap,
        title: 'Cepat & Mudah',
        description:
            'Cukup unggah atau foto tabel informasi gizi untuk memulai analisis.',
    },
    {
        icon: ChartNoAxesCombined,
        title: 'Analisis Gizi',
        description:
            'Dapatkan informasi kandungan nutrisi berdasarkan standar gizi.',
    },
    {
        icon: HeartPulse,
        title: 'Saran Sehat',
        description:
            'Pahami kandungan nutrisi makanan untuk membantu pilihan konsumsi yang lebih baik.',
    },
];

export default function BenefitsSection() {
    return (
        <section className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
            {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                    <div
                        key={benefit.title}
                        className="rounded-2xl border border-gray-100 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                            <Icon size={24} />
                        </div>

                        <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">
                            {benefit.title}
                        </h3>

                        <p className="text-sm leading-relaxed text-gray-500 dark:text-zinc-400">
                            {benefit.description}
                        </p>
                    </div>
                );
            })}
        </section>
    );
}
