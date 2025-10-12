'use client';
import {
  Activity,
  Bot,
  FileText,
  FlaskConical,
  Info,
  Languages,
  LogOut,
  Moon,
  Settings,
  Stethoscope,
  Sun,
  User,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "react-i18next";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'te', name: 'Telugu' },
];

export function AppHeader() {
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const { t, i18n } = useTranslation();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm lg:px-6">
      <Link href="/home" className="flex items-center gap-2 font-bold">
        <span className="text-xl">Vaidhya Saradhi</span>
      </Link>
      <nav className="ml-auto flex items-center gap-4 sm:gap-6">
        <Link href="/home" className={`text-sm font-medium transition-colors hover:text-primary ${pathname === "/home" ? "" : "text-muted-foreground"}`}>{t('AI Assistant')}</Link>
        <Link href="/diagnostics" className={`text-sm font-medium transition-colors hover:text-primary ${pathname === "/diagnostics" ? "" : "text-muted-foreground"}`}>{t('Diagnostic Tests')}</Link>
        <Link href="/consultation" className={`text-sm font-medium transition-colors hover:text-primary ${pathname === "/consultation" ? "" : "text-muted-foreground"}`}>{t('Consult a Doctor')}</Link>
        <Link href="/records" className={`text-sm font-medium transition-colors hover:text-primary ${pathname === "/records" ? "" : "text-muted-foreground"}`}>{t('Health Records')}</Link>
        <Link href="/activity" className={`text-sm font-medium transition-colors hover:text-primary ${pathname === "/activity" ? "" : "text-muted-foreground"}`}>{t('Activity')}</Link>
        <Link href="/about" className={`text-sm font-medium transition-colors hover:text-primary ${pathname === "/about" ? "" : "text-muted-foreground"}`}>{t('About Us')}</Link>
      </nav>

      <div className="ml-auto flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://picsum.photos/seed/user/40/40" alt="User" data-ai-hint="portrait" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{t('My Account')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2" />
              <span>{t('Profile')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2" />
              <span>{t('Settings')}</span>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="ml-2">{t('Toggle theme')}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => setTheme("light")}>
                    {t('Light')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme("dark")}>
                    {t('Dark')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTheme("system")}>
                    {t('System')}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
             <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Languages className="mr-2" />
                <span>{t('Language')}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup
                    value={i18n.language}
                    onValueChange={(value) => i18n.changeLanguage(value)}
                  >
                    {languages.map((lang) => (
                      <DropdownMenuRadioItem
                        key={lang.code}
                        value={lang.code}
                      >
                        {lang.name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
                <Link href="/login" className="flex items-center w-full">
                    <LogOut className="mr-2" />
                    <span>{t('Log out')}</span>
                </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
