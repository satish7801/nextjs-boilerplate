
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { useSession } from "@/components/session-provider"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Skeleton } from "@/components/ui/skeleton"

// Helper to check for ObjectId-like strings without importing mongodb
const isObjectIdString = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);

export function AppBreadcrumb() {
  const pathname = usePathname()
  const { user } = useSession()
  const [breadcrumbs, setBreadcrumbs] = React.useState<{ href: string; label: string }[]>([]);
  const [isLoadingBreadcrumbs, setIsLoadingBreadcrumbs] = React.useState(true);

  const generateBreadcrumbs = React.useCallback(async () => {
    setIsLoadingBreadcrumbs(true);
    let pathParts = pathname.split('/').filter(Boolean);
    const newBreadcrumbs: { href: string; label: string }[] = [];
    const isSuperAdmin = user?.role === 'Super Admin';

    if (isSuperAdmin && pathParts[0] === 'admin') {
      newBreadcrumbs.push({ href: '/admin/dashboard', label: 'Home' });
      pathParts = pathParts.slice(1);
    } else if (pathParts.length > 0 && pathParts[0] !== 'dashboard') {
      newBreadcrumbs.push({ href: '/dashboard', label: 'Dashboard' });
    }

    let currentPath = isSuperAdmin && pathname.startsWith('/admin') ? '/admin' : '';
    for (let i = 0; i < pathParts.length; i++) {
        const part = pathParts[i];
        currentPath += `/${part}`;
        let label = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ');

        const isResourceListPage = i + 1 < pathParts.length && isObjectIdString(pathParts[i + 1]);
        
        if (isResourceListPage) {
             if (!newBreadcrumbs.some(bc => bc.href === currentPath)) {
                newBreadcrumbs.push({ href: currentPath, label });
             }
        } else if (isObjectIdString(part)) {
            const resourceType = pathParts[i - 1];
            try {
                const res = await fetch(`/api/${resourceType}/${part}`);
                if (res.ok) {
                    const data = await res.json();
                    label = data.name || data.email || 'Details'; 
                }
            } catch (e) { console.error(e); }
            
            const lastPartHref = (i === pathParts.length - 1) ? pathname : currentPath;
            
            if (!newBreadcrumbs.some(bc => bc.href === lastPartHref)) {
                 newBreadcrumbs.push({ href: lastPartHref, label });
            }

        } else if (!newBreadcrumbs.some(bc => bc.href === currentPath)) {
            newBreadcrumbs.push({ href: currentPath, label });
        }
    }
    
    setBreadcrumbs(newBreadcrumbs);
    setIsLoadingBreadcrumbs(false);
  }, [pathname, user]);

  React.useEffect(() => {
    generateBreadcrumbs();
  }, [pathname, generateBreadcrumbs]);

  if (isLoadingBreadcrumbs) {
    return <Skeleton className="h-6 w-48" />;
  }
  
  if(breadcrumbs.length === 0) return null;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={breadcrumb.href}>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && (
              <BreadcrumbSeparator />
            )}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
