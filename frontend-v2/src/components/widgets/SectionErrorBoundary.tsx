"use client";

import type { ErrorInfo } from "next/error";

import { catchError } from "next/error";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import RetryBtn from "@/components/buttons/RetryBtn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  /** Shown on a card. Leave it out inside a section that already has its own title. */
  title?: string;
  /** Data drawn by the children: they are rendered again as soon as it changes. */
  resetKey?: unknown;
  className?: string;
};

const SectionError = ({ title, resetKey, className }: Props, { retry, reset }: ErrorInfo) => {
  const t = useTranslations("Errors");
  const [failedKey] = useState(() => resetKey);

  useEffect(() => {
    if (!Object.is(failedKey, resetKey)) reset();
  }, [failedKey, resetKey, reset]);

  if (!title) {
    return (
      <div role="alert" className={cn("flex flex-col items-center gap-3 py-8 text-center text-gray-600 dark:text-gray-300", className)}>
        <p>{t("section")}</p>
        <RetryBtn handleClick={retry} />
      </div>
    );
  }

  return (
    <Card role="alert" className={cn("bg-white dark:bg-gray-800 border-red-300 dark:border-red-900", className)}>
      <CardHeader>
        <CardTitle className="text-gray-900 dark:text-white">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("section")}</p>
        <RetryBtn handleClick={retry} />
      </CardContent>
    </Card>
  );
};

/** Contains a render error to its children, so the rest of the page keeps its state. */
export default catchError(SectionError);
