import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { setLesson, type AppDb } from "@/lib/learn/store";

/*
 * A practice set's address, as Axiom has one, opens its lesson's page: in
 * Bedrock every set, review questions included, belongs to a lesson and is
 * answered there, as Axiom's lesson sets are. An address with no set is not
 * found, as an unknown idea's page is. The page only decides where to go,
 * so it may block until it knows.
 */

export const instant = false;

export const metadata: Metadata = { title: "Practice" };

export default async function PracticePage({ params }: PageProps<"/practice/[setId]">): Promise<never> {
  await connection();
  const { setId } = await params;
  const lessonId = await setLesson(db() as unknown as AppDb, setId);
  if (!lessonId) notFound();
  return redirect(`/lessons/${lessonId}`);
}
