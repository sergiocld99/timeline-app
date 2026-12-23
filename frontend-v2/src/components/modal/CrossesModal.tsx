"use client";

import type { AxiosErrorResponse } from "@/types/commons";
import type { Cross } from "@/types/cross";
import type { Travel } from "@/types/travel";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";

import { AutocompleteCrosses } from "@/components/autocomplete/AutocompleteCrosses";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import useCrosses from "@/hooks/useCrosses";
import { getApiErrorMessage } from "@/utils/apiError";

import CrossSection from "./CrossSection";

type Props = {
  travel: Travel;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Travel>) => Promise<Travel>;
};

// Mount it only while open: the selection is initialized from the travel on mount.
const CrossesModal = ({ travel, onClose, onUpdate }: Props) => {
  const t = useTranslations();
  const tCrosses = useTranslations("Crosses");
  const { crosses: allCrosses } = useCrosses();
  const currentIds = travel.crosses.map(c => c._id);
  const [selectedIds, setSelectedIds] = useState<string[]>(currentIds);
  const [isSaving, setIsSaving] = useState(false);

  // The travel's own crosses come first so none is lost if the catalog has not loaded.
  const selectedCrosses = selectedIds
    .map(id => [...travel.crosses, ...allCrosses].find(c => c._id === id))
    .filter((c): c is Cross => !!c);

  const handleSave = async () => {
    if (selectedIds.length === currentIds.length && selectedIds.every(id => currentIds.includes(id))) {
      onClose();
      return;
    }

    try {
      setIsSaving(true);
      await onUpdate(travel._id, { crosses: selectedCrosses });
      toast.success(tCrosses("messages.crossesUpdateSuccess"));
      onClose();
    } catch (err) {
      const error = err as AxiosErrorResponse;
      toast.error(getApiErrorMessage(err, tCrosses, "messages.crossesUpdateError", { error: error.message || err }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent className="sm:max-w-[500px] bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
        <DialogHeader>
          <DialogTitle>{t("Actions.editCrosses")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-4 text-sm">
          <p className="text-gray-500 dark:text-gray-400">{travel.origin.name} → {travel.destination.name}</p>
          <AutocompleteCrosses
            crosses={allCrosses}
            value={selectedIds}
            onValueChange={setSelectedIds}
            placeholder={t("Creator.selectCrossesPlaceholder")}
          />
          <CrossSection travel={travel} crosses={selectedCrosses} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            {t("Modal.cancel")}
          </Button>
          <Button onClick={() => void handleSave()} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700 text-white">
            {t("Modal.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CrossesModal;
