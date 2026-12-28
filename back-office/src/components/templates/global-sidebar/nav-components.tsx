"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui";
import { Icon } from "@/components/common/icon";
import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";
import { bulkSupervisionService, type SupervisionModule } from "@/services/bulk-supervision-service";
import { cn } from "@/lib/utils";

const ROUTE_TO_MODULE: Record<string, SupervisionModule> = {
  "/vonalp/entries": "entries",
  "/vonalp/toponyms": "toponyms",
  "/vonalp/anthroponyms": "anthroponyms",
  "/vonalp/foreignisms": "foreignisms",
  "/vonalp/neologisms": "neologisms",
  "/volna": "volna",
};

export type MenuItem = {
  name: string;
  url: string;
  icon?: React.ReactNode;
  items?: MenuItem[];
  showMoreIcon?: boolean;
};

export function NavMenu({ items }: { items: MenuItem[] }) {
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const queryClient = useQueryClient();

  const prefetchRouteData = useCallback(
    (url: string) => {
      const mod = ROUTE_TO_MODULE[url];
      if (mod) {
        void queryClient.prefetchQuery({
          queryKey: ["status-counts", mod],
          queryFn: () => bulkSupervisionService.getStatusCounts(mod),
          staleTime: 60_000,
        });
        return;
      }
      if (url === "/dashboard") {
        void queryClient.prefetchQuery({
          queryKey: ["stats", "dashboard", "me"],
          queryFn: async () => (await api.get("/stats/dashboard/me")).data,
          staleTime: 60_000,
        });
      }
    },
    [queryClient]
  );

  const toggleSubmenu = (id: string) =>
    setOpenSubmenu((prev) => (prev === id ? null : id));

  const isActive = (url: string) => pathname.startsWith(url);

  const handleMobileClick = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <>
      <SidebarGroup>
        <SidebarMenu className="group-data-[collapsible=icon]:items-center">
          {items.map((item) => {
            const id = item.name || item.url;
            const hasSubmenu = !!item.items?.length;
            const isOpen = openSubmenu === id;
            const activeMain =
              isActive(item.url) ||
              item.items?.some((sub) => isActive(sub.url));

            return (
              <SidebarMenuItem key={id}>
                {hasSubmenu ? (
                  <>
                    <SidebarMenuButton
                      onClick={() => toggleSubmenu(id)}
                      tooltip={item.name}
                      className={cn(
                        activeMain
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-sidebar-accent"
                      )}
                    >
                      {item.icon}
                      <span>{item.name}</span>
                      <Icon
                        name="ChevronRight"
                        className={cn(
                          "ml-auto transition-transform duration-200",
                          isOpen && "rotate-90"
                        )}
                      />
                    </SidebarMenuButton>

                    {isOpen && (
                      <SidebarMenuSub>
                        {item.items!.map((sub) => {
                          const activeSub = isActive(sub.url);
                          return (
                            <SidebarMenuSubItem key={sub.name}>
                              <SidebarMenuSubButton
                                asChild
                                className={cn(
                                  activeSub
                                    ? "bg-primary/10 text-primary"
                                    : "hover:bg-sidebar-accent"
                                )}
                              >
                                <Link
                                  href={sub.url}
                                  onClick={handleMobileClick}
                                  onMouseEnter={() => prefetchRouteData(sub.url)}
                                >
                                  <span>{sub.name}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    )}
                  </>
                ) : (
                  <>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.name}
                      onClick={handleMobileClick}
                      className={cn(
                        activeMain
                          ? "bg-primary/10 text-primary"
                          : "hover:bg-sidebar-accent"
                      )}
                    >
                      <Link
                        href={item.url}
                        onMouseEnter={() => prefetchRouteData(item.url)}
                      >
                        {item.icon}
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.showMoreIcon && (
                      <SidebarMenuAction>
                        <Icon name="Loader" className="text-primary" />
                      </SidebarMenuAction>
                    )}
                  </>
                )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}
