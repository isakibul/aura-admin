"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

const STORE_URL = process.env.NEXT_PUBLIC_STORE_URL;

export function AdminNavbar() {
  const { data: session } = useSession();
  const user = !session?.error ? (session?.user ?? null) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090b13]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/logo.jpg"
            alt="Aura Admin"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/15"
          />
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-wide text-white">
              AURA ADMIN
            </div>
            <div className="font-mono text-[10px] text-amber-400/90">
              CONTROL CONSOLE
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {STORE_URL && (
            <a
              href={STORE_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-300 hover:border-amber-400/40 hover:text-amber-200 transition-colors"
            >
              VIEW STORE ↗
            </a>
          )}

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden md:block text-right leading-tight">
                <div className="text-xs font-medium text-white">{user.name}</div>
                <div className="font-mono text-[10px] text-slate-400">
                  {user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOut({ callbackUrl: "/login" })}
                className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 font-mono text-[11px] font-medium text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                SIGN OUT
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
