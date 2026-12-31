"use client";

import type { ErrorInfo } from "next/error";

import { catchError } from "next/error";
import { useTranslations } from "next-intl";

import RetryBtn from "@/components/buttons/RetryBtn";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  title: string;
};

const SectionError = ({ title }: Props, { retry }: ErrorInfo) => {
  const t = useTranslations("Errors");

  return (
    <Card role="alert" className="bg-white dark:bg-gray-800 border-red-300 dark:border-red-900">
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
