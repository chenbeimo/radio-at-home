"use client";

import { ReactNode } from "react";

interface SketchyCardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "section";
}

export default function SketchyCard({
  children,
  className = "",
  as: Tag = "div",
}: SketchyCardProps) {
  return (
    <Tag className={`sketchy-box p-4 sm:p-6 ${className}`}>
      {children}
    </Tag>
  );
}
