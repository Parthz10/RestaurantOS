"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

interface TableQrCardProps {
  branchId: string;
  branchName: string;
  tableNumber: string;
}

export function TableQrCard({ branchId, branchName, tableNumber }: TableQrCardProps) {
  const [dataUrl, setDataUrl] = useState("");

  const orderingUrl = useMemo(() => {
    const params = new URLSearchParams({
      branch: branchId,
      table: tableNumber,
    });
    return `https://order.restaurantosnepal.com/menu?${params.toString()}`;
  }, [branchId, tableNumber]);

  useEffect(() => {
    QRCode.toDataURL(orderingUrl, {
      width: 190,
      margin: 1,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    }).then(setDataUrl);
  }, [orderingUrl]);

  return (
    <div className="qr-box">
      <div style={{ fontWeight: 700 }}>{tableNumber}</div>
      {dataUrl ? <img src={dataUrl} alt={`QR for ${tableNumber}`} width={170} height={170} /> : null}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "0.82rem", color: "#334155" }}>{branchName}</div>
        <div style={{ fontSize: "0.73rem", color: "#64748b" }}>{orderingUrl}</div>
      </div>
      <button className="btn btn-secondary no-print" type="button" onClick={() => window.print()}>
        Print QR
      </button>
    </div>
  );
}
