"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateCompanyDialog } from "@/features/companies/components/create-company-dialog";

export function CreateCompanyButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus />
        Create Company
      </Button>
      <CreateCompanyDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
