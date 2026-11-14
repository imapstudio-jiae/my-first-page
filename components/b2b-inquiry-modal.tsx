"use client";

import { useState, useEffect } from "react";
import B2BInquiryForm from "./b2b-inquiry-form";

/**
 * 출강 · 공간 제휴 문의 팝업 모달을 엽니다.
 */
export function openB2BInquiryModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-b2b-inquiry-modal"));
  }
}

export default function B2BInquiryModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("open-b2b-inquiry-modal", handleOpen);
    return () => window.removeEventListener("open-b2b-inquiry-modal", handleOpen);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 backdrop-blur-md animate-fadeIn overflow-y-auto"
      style={{ backgroundColor: "rgba(31, 41, 38, 0.55)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) setIsOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="출강 · 공간 제휴 문의"
    >
      <div className="w-full max-w-2xl my-auto rounded-3xl border border-[var(--border-subtle)] bg-white shadow-2xl overflow-hidden animate-scaleUp max-h-[90vh] overflow-y-auto">
        <B2BInquiryForm isModal onClose={() => setIsOpen(false)} />
      </div>
    </div>
  );
}

