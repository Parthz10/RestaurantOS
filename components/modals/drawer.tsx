"use client";

import { ReactNode } from "react";
import { X } from "lucide-react";

interface DrawerProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Drawer({ title, open, onClose, children }: DrawerProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="drawer-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="drawer-panel">
        <div className="section-header">
          <h3 className="section-title" style={{ fontSize: "1.15rem" }}>
            {title}
          </h3>
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            <X size={15} />
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
