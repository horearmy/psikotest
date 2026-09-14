"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function BackLogoutConfirm({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [backCount, setBackCount] = useState(0);

  useEffect(() => {
    if (!isLoggedIn) return;

    // Track app's own history stack in sessionStorage to detect "back sampai akhir"
    const STORAGE_KEY = "appHistoryStack";
    const getStack = (): string[] => {
      try {
        return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
      } catch {
        return [];
      }
    };
    const setStack = (stack: string[]) => sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stack));

    // Init stack if empty
    let stack = getStack();
    if (stack.length === 0) {
      stack = [window.location.pathname];
      setStack(stack);
    }

    // Push current path on navigation (for SPA navigations, Next.js will trigger popstate, but we also handle push)
    const originalPushState = history.pushState.bind(history);
    const originalReplaceState = history.replaceState.bind(history);
    // Monkey patch to track pushes
    history.pushState = function (data: unknown, unused: string, url?: string | URL | null) {
      const path = url ? new URL(url.toString(), window.location.origin).pathname : window.location.pathname;
      const currentStack = getStack();
      currentStack.push(path);
      setStack(currentStack);
      return originalPushState(data, unused, url);
    } as typeof history.pushState;
    history.replaceState = function (data: unknown, unused: string, url?: string | URL | null) {
      const path = url ? new URL(url.toString(), window.location.origin).pathname : window.location.pathname;
      const currentStack = getStack();
      if (currentStack.length > 0) currentStack[currentStack.length - 1] = path;
      else currentStack.push(path);
      setStack(currentStack);
      return originalReplaceState(data, unused, url);
    } as typeof history.replaceState;

    // Ensure current path is in stack
    stack = getStack();
    if (stack[stack.length - 1] !== window.location.pathname) {
      stack.push(window.location.pathname);
      setStack(stack);
    }

    // Push a dummy state to trap the final back
    const pushTrap = () => history.pushState({ backConfirmTrap: true }, "", window.location.href);
    // Only push trap if not already at trap
    if (!history.state?.backConfirmTrap) pushTrap();

    const onPopState = () => {
      if (!isLoggedIn) return;
      let currentStack = getStack();
      // Pop the stack (user went back)
      if (currentStack.length > 1) {
        currentStack.pop();
        setStack(currentStack);
        // If still have history within app, don't show modal, just update
        // But if the popped state was the trap or stack is now empty, show modal
        // For "sampai dengan akhir", show when stack would become empty or only one left and next back would exit
        if (currentStack.length === 0 || (currentStack.length === 1 && !currentStack[0].startsWith("/"))) {
          setBackCount((c) => c + 1);
          history.pushState({ backConfirmTrap: true }, "", window.location.href);
          currentStack = getStack();
          currentStack.push(window.location.pathname);
          setStack(currentStack);
          setShow(true);
        } else if (currentStack.length === 1) {
          // One left, next back will be the final, show modal now to warn
          // Actually, show modal when trying to go beyond first app page
          const isAtFirstAppPage = currentStack.length === 1;
          if (isAtFirstAppPage) {
            setBackCount((c) => c + 1);
            // Push back the popped entry to keep user in app and show modal
            currentStack.push(window.location.pathname); // re-add
            setStack(currentStack);
            history.pushState({ backConfirmTrap: true }, "", window.location.href);
            setShow(true);
          }
        }
      } else {
        // Stack was 1 or empty, this is the final back that would exit
        setBackCount((c) => c + 1);
        history.pushState({ backConfirmTrap: true }, "", window.location.href);
        setStack([window.location.pathname]);
        setShow(true);
      }
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isLoggedIn) return;
      // Hanya tampilkan di halaman sesi tes, jangan di results/export (sudah selesai)
      const path = window.location.pathname;
      if (!path.includes("/assessment/") || !path.includes("/session")) return;
      // Jangan halangi download PDF (fetch blob tidak trigger beforeunload, tapi jaga-jaga)
      if (path.includes("/results/") || path.includes("/export")) return;
      e.preventDefault();
      e.returnValue = "Progress tes akan hilang jika meninggalkan halaman. Yakin?";
      return e.returnValue;
    };
    // Hanya aktifkan beforeunload di halaman sesi
    if (window.location.pathname.includes("/assessment/") && window.location.pathname.includes("/session")) {
      window.addEventListener("beforeunload", onBeforeUnload);
    }
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("popstate", onPopState);
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }, [isLoggedIn]);

  if (!show) return null;

  const handleLogout = async () => {
    const csrf = document.cookie.split("; ").find((s) => s.trim().startsWith("csrf_token="))?.split("=")[1] ?? "";
    await fetch("/api/auth/logout", { method: "POST", headers: { "x-csrf-token": csrf } });
    setShow(false);
    router.push("/login");
    router.refresh();
  };

  const handleStay = () => {
    setShow(false);
    setBackCount(0);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">⚠️</div>
        <h3 className="mt-3 text-base font-semibold">Keluar dari Aplikasi?</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Anda menekan tombol kembali sampai akhir saat masih login. Apakah ingin <b>meninggalkan halaman</b> atau <b>logout</b>?
        </p>
        <p className="mt-1 text-xs text-slate-400">Tekan back {backCount} kali • Sesi aktif</p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" className="flex-1 rounded-full" onClick={handleStay}>
            Tetap di Halaman
          </Button>
          <Button className="flex-1 rounded-full bg-red-600 hover:bg-red-700" onClick={() => void handleLogout()}>
            Logout
          </Button>
        </div>
        <button onClick={() => { setShow(false); router.push("/"); }} className="mt-3 text-xs text-slate-500 hover:text-slate-700 underline">
          Ke Beranda tanpa logout
        </button>
      </div>
    </div>
  );
}
