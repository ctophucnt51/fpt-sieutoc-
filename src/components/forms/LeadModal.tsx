"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import CoverageCheckForm from "./CoverageCheckForm";

interface LeadModalProps {
  isOpen: boolean;
  selectedPackage?: string;
  onClose: () => void;
}

export default function LeadModal({ isOpen, selectedPackage, onClose }: LeadModalProps) {
  const path = usePathname();
  const [completed, setCompleted] = useState(0);
  const [opened, setOpened] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      setOpened(true);
      dialog.showModal();
      dialog.querySelector<HTMLButtonElement>('[aria-label="Đóng cửa sổ"]')?.focus({ preventScroll: true });
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const isGeneralModal =
    !selectedPackage ||
    selectedPackage === "GENERAL" ||
    /top bar|header|kiểm tra hạ tầng|yêu cầu tư vấn/i.test(selectedPackage);

  return (
    <dialog
      ref={dialogRef}
      id="site-lead-dialog"
      aria-label="Kiểm tra khu vực lắp đặt"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[22px] bg-transparent p-0 backdrop:bg-slate-950/55 sm:inset-0 sm:m-auto sm:w-[calc(100%_-_2rem)] sm:max-w-lg sm:rounded-[22px]"
    >
      {(isOpen || opened) && (
        <div className="bg-white pb-[env(safe-area-inset-bottom)] sm:pb-0">
          <CoverageCheckForm key={path + ":" + completed}
            id="modal-lead-form"
            layout="compact"
            lockPackage={!isGeneralModal}
            defaultPackage={isGeneralModal ? "Internet" : selectedPackage}
            formLocation="lead-modal-form"
            onSuccess={() => { setCompleted(value => value + 1); onClose(); }}
            onClose={onClose}
          />
        </div>
      )}
    </dialog>
  );
}
