
import { Moon, Sun } from 'lucide-react';

interface ScannerHeaderProps {
    isDarkMode: boolean;
    onToggleTheme: () => void;
}

export default function ScannerHeader({
    isDarkMode,
    onToggleTheme,
}: ScannerHeaderProps) {
    return (
        <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

                {/* Logo */}
                <a href="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white">
                        <span className="text-lg font-bold">N</span>
                    </div>

                    <div>
                        <h1 className="text-base font-bold leading-tight text-gray-900 dark:text-white">
                            Nutrition Facts
                        </h1>
                        <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
                            Scanner
                        </p>
                    </div>
                </a>

                {/* Theme Toggle */}
                <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label={
                        isDarkMode
                            ? 'Aktifkan mode terang'
                            : 'Aktifkan mode gelap'
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                    {isDarkMode ? (
                        <Sun size={19} />
                    ) : (
                        <Moon size={19} />
                    )}
                </button>
            </div>
        </header>
    );
}
