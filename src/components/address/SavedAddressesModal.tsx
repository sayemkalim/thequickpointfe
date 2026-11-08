"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SavedAddressesSection from "./SavedAddressesSection";
import { MapPin } from "lucide-react";

interface SavedAddressesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SavedAddressesModal({
  isOpen,
  onClose,
}: SavedAddressesModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl p-5 sm:p-7 bg-[#FFFCF5] border border-[#E8DCC8] rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-3 border-b border-[#E8DCC8]">
          <DialogTitle className="font-sans font-bold text-lg sm:text-xl text-black flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e]">
              <MapPin className="w-4 h-4 stroke-[2]" />
            </div>
            <span>My Saved Addresses</span>
          </DialogTitle>
        </DialogHeader>

        <div className="pt-2">
          <SavedAddressesSection title="Manage Delivery Addresses" />
        </div>
      </DialogContent>
    </Dialog>
  );
}

