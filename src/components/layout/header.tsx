
'use client';
import {
  Bot,
  FileText,
  FlaskConical,
  Info,
  Languages,
  LogOut,
  Menu,
  Moon,
  Settings,
  Stethoscope,
  Sun,
  User,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { signOut } from "firebase/auth";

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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/firebase";


const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'te', name: 'Telugu' },
];

const navLinks = [
  { href: "/home", label: 'AI Assistant' },
  { href: "/diagnostics", label: 'Diagnostic Tests' },
  { href: "/consultation", label: 'Consult a Doctor' },
  { href: "/records", label: 'Health Records' },
  { href: "/about", label: 'About Us' },
];


export function AppHeader() {
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();
  const router = useRouter();

  const handleNotImplemented = () => {
    toast({
      title: "Feature not implemented",
      description: "This feature will be available in a future update.",
    });
  };

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm lg:px-6">
      <Link href="/home" className="flex items-center gap-2 font-bold mr-6">
        <span className="text-xl">Vaidhya Saradhi</span>
      </Link>
      
      {/* Desktop Navigation */}
      <nav className="hidden md:flex items-center gap-4 lg:gap-6">
        {navLinks.map(link => (
            <Link 
              key={link.href}
              href={link.href} 
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                pathname === link.href ? "" : "text-muted-foreground"
              )}>
                {t(link.label)}
            </Link>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        {/* Mobile Navigation */}
        <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu />
                        <span className="sr-only">Open Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left">
                    <SheetHeader>
                        <SheetTitle className="sr-only">{t('Main Menu')}</SheetTitle>
                        <SheetDescription className="sr-only">{t('Main navigation links for the application.')}</SheetDescription>
                    </SheetHeader>
                    <div className="flex flex-col gap-6 p-6 pt-0">
                        <Link href="/home" className="flex items-center gap-2 font-bold" onClick={() => setIsMobileMenuOpen(false)}>
                            <span className="text-xl">Vaidhya Saradhi</span>
                        </Link>
                        <nav className="grid gap-4">
                        {navLinks.map(link => (
                            <Link 
                              key={link.href}
                              href={link.href} 
                              onClick={() => setIsMobileMenuOpen(false)}
                              className={cn(
                                "text-lg font-medium transition-colors hover:text-primary",
                                pathname === link.href ? "" : "text-muted-foreground"
                              )}>
                                {t(link.label)}
                            </Link>
                        ))}
                        </nav>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
        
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
            <DropdownMenuItem onClick={handleNotImplemented}>
              <User className="mr-2" />
              <span>{t('Profile')}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleNotImplemented}>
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
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2" />
              <span>{t('Log out')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
