import { StatusTag } from "@/components/ui/status-tag";
import { STATUS_WORD, type ConceptStatus } from "@/lib/map";

/** Where the learner stands with an idea: an icon and a word, never colour alone. */
export function ConceptState({ status }: { status: ConceptStatus }) {
  return <StatusTag status={status}>{STATUS_WORD[status]}</StatusTag>;
}
