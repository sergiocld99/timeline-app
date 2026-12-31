"use client";

import type { ErrorInfo } from "next/error";

import { useTranslations } from "next-intl";

import RetryBtn from "@/components/buttons/RetryBtn";
import { Link } from "@/i18n/routing";

// Without the Header on purpose: if it is what failed, this page would fail too.
const ErrorPage = ({ retry }: Pick<ErrorInfo, "retry">) => {
  const t = useTranslations("Errors");

  return (
    <main role="alert" className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-gray-50 dark:bg-gray-900">
      <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{t("page")}</h1>
      <div className="flex items-center gap-4">
        <RetryBtn handleClick={retry} />
        <Link href="/" className="text-sm text-gray-600 dark:text-gray-300 underline">{t("goHome")}</Link>
      </div>
    </main>
  );
};

export default ErrorPage;
