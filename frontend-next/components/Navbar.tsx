"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/authSlice";
import { fetchCart } from "@/store/cartSlice";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ShoppingCart, Package, ClipboardList, LogOut, Shield, User, Menu } from "lucide-react";

interface NavLinksProps {
  isAuthenticated: boolean;
  user: { email?: string; role?: string } | null;
  cartCount: number;
  variant: "desktop" | "mobile";
  pathname: string;
  onNavigate?: () => void;
}

function navIsActive(pathname: string, href: string): boolean {
  if (href === "/products") {
    return pathname === "/products" || pathname.startsWith("/products/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ isAuthenticated, user, cartCount, variant, pathname, onNavigate }: NavLinksProps) {
  const linkBase =
    variant === "desktop"
      ? "text-sm flex items-center gap-1.5 transition-colors"
      : "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors";

  const linkClass = (href: string) => {
    const active = navIsActive(pathname, href);
    if (variant === "desktop") {
      return `${linkBase} ${
        active
          ? "text-blue-600 font-semibold dark:text-blue-400"
          : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-50"
      }`;
    }
    return `${linkBase} ${
      active
        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
        : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
    }`;
  };

  const cartBadge = (
    <span className="relative">
      <ShoppingCart className="w-4 h-4" />
      {cartCount > 0 && (
        <span className="absolute -top-2 -inset-s-2 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
          {cartCount}
        </span>
      )}
    </span>
  );

  return (
    <>
      <Link href="/products" onClick={onNavigate} className={linkClass("/products")}>
        <Package className="w-4 h-4" />
        Products
      </Link>
      {isAuthenticated && (
        <>
          <Link href="/cart" onClick={onNavigate} className={linkClass("/cart")}>
            {cartBadge}
            Cart
          </Link>
          <Link href="/orders" onClick={onNavigate} className={linkClass("/orders")}>
            <ClipboardList className="w-4 h-4" />
            My Orders
          </Link>
          <Link href="/profile" onClick={onNavigate} className={linkClass("/profile")}>
            <User className="w-4 h-4" />
            Profile
          </Link>
        </>
      )}
      {user?.role === "ADMIN" && (
        <Link href="/admin/products" onClick={onNavigate} className={linkClass("/admin/products")}>
          <Shield className="w-4 h-4" />
          Admin
        </Link>
      )}
    </>
  );
}

export function Navbar() {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { items: cartItems } = useAppSelector((state) => state.cart);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    setTimeout(() => {
      setMenuOpen(false);
    }, 100);
  }, [pathname]);

  const handleLogout = () => {
    dispatch(logout());
    setMenuOpen(false);
    router.push("/login");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:bg-zinc-900/80 dark:border-zinc-800">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between gap-3 max-w-6xl">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            href="/products"
            className="font-bold text-lg shrink-0 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
          >
            E-Shop
          </Link>
          <div className="hidden md:flex items-center gap-5">
            <NavLinks
              isAuthenticated={isAuthenticated}
              user={user}
              cartCount={cartCount}
              variant="desktop"
              pathname={pathname}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-zinc-500 hidden sm:block">{user?.email}</span>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-1" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" className="cursor-pointer">
                  <Link href="/login" className="w-full h-full flex items-center justify-center">Login</Link>
                </Button>
                <Button size="sm" className="cursor-pointer">
                  <Link href="/register" className="w-full h-full flex items-center justify-center">Register</Link>
                </Button>
              </>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent dir="rtl" side="right" className="w-72">
          <SheetHeader>
            <SheetTitle>
              <Link href="/products" onClick={closeMenu} className="font-bold text-lg">
                E-Shop
              </Link>
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-col gap-1">
            <NavLinks
              isAuthenticated={isAuthenticated}
              user={user}
              cartCount={cartCount}
              variant="mobile"
              pathname={pathname}
              onNavigate={closeMenu}
            />
          </div>

          <SheetFooter>
            {isAuthenticated ? (
              <div className="flex flex-col gap-2">
                <span className="text-sm text-zinc-500 break-all">{user?.email}</span>
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-1" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    closeMenu();
                    router.push("/login");
                  }}
                >
                  Login
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    closeMenu();
                    router.push("/register");
                  }}
                >
                  Register
                </Button>
              </div>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
