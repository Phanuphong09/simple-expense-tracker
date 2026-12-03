
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Simple Expense Tracker",
  description: "ระบบจัดการรายจ่ายส่วนบุคคล",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
