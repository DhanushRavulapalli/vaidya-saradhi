'use client';
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  FileText,
  FlaskConical,
  Info,
  Stethoscope,
  Heart,
} from "lucide-react";

import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const menuItems = [
  { href: "/", label: "AI Assistant", icon: Bot },
  { href: "/diagnostics", label: "Diagnostic Tests", icon: FlaskConical },
  { href: "/consultation", label: "Consult a Doctor", icon: Stethoscope },
  { href: "/records", label: "Health Records", icon: FileText },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/about", label: "About Us", icon: Info },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Heart className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold font-headline">Seva AI</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="mt-auto">
        <Separator className="my-2" />
        <div className="p-2">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src="https://picsum.photos/seed/user/40/40" data-ai-hint="portrait"/>
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <div className="hidden flex-col text-sm group-data-[collapsible=icon]:hidden">
              <span className="font-semibold">User Name</span>
              <span className="text-muted-foreground">user@example.com</span>
            </div>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
}
